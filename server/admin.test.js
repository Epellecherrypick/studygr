import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import cookieParser from "cookie-parser";
import { User } from "./models.js";
import { createAdminRouter, isAdminEmail } from "./admin.js";
import { getConfig } from "./config.js";

test("admin configuration requires both email and a strong access key", () => {
  const base = { MONGODB_URI: "mongodb://127.0.0.1:27017/studgr", JWT_SECRET: "j".repeat(32) };
  assert.equal(getConfig(base).adminEmail, "");
  const incomplete = getConfig({ ...base, ADMIN_EMAIL: "admin@example.com" });
  assert.equal(incomplete.adminConfigIncomplete, true);
  assert.equal(incomplete.adminEmail, "");
  assert.equal(incomplete.adminSecret, "");
  assert.equal(getConfig({ ...base, ADMIN_EMAIL: "invalid", ADMIN_ACCESS_SECRET: "s".repeat(32) }).adminSecret, "");
  assert.equal(getConfig({ ...base, ADMIN_EMAIL: " Admin@Example.com ", ADMIN_ACCESS_SECRET: "s".repeat(32) }).adminEmail, "admin@example.com");
  assert.equal(isAdminEmail(" ADMIN@example.com ", "admin@example.com"), true);
  assert.equal(isAdminEmail("other@example.com", "admin@example.com"), false);
  assert.equal(isAdminEmail("", ""), false);
});

test("dashboard requires the configured account and a separate unlock key", async t => {
  t.mock.method(User, "findById", id => ({
    select: async () => ({ email: id === "admin" ? "admin@example.com" : "other@example.com" })
  }));
  const app = express();
  app.use(express.json(), cookieParser());
  app.use("/api/admin", createAdminRouter({
    requireAuth: (req, res, next) => {
      if (!req.get("x-test-user")) return res.sendStatus(401);
      req.userId = req.get("x-test-user");
      next();
    },
    adminEmail: "admin@example.com", adminSecret: "s".repeat(32), jwtSecret: "j".repeat(32)
  }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/admin`;
  const unlock = (user, secret) => fetch(`${base}/unlock`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-test-user": user }, body: JSON.stringify({ secret })
  });
  assert.equal((await fetch(`${base}/dashboard`)).status, 401);
  assert.equal((await unlock("member", "s".repeat(32))).status, 403);
  assert.equal((await unlock("admin", "wrong")).status, 403);
  assert.equal((await fetch(`${base}/dashboard`, { headers: { "x-test-user": "admin" } })).status, 403);
  const response = await unlock("admin", "s".repeat(32));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie"), /HttpOnly/);
  assert.match(response.headers.get("set-cookie"), /SameSite=Strict/);
});
