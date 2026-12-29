import test from "node:test";
import assert from "node:assert/strict";
import { getConfig } from "./config.js";

const base = { JWT_SECRET: "a".repeat(32) };
const cloud = { CLOUDINARY_CLOUD_NAME: "cloud", CLOUDINARY_API_KEY: "key", CLOUDINARY_API_SECRET: "secret" };

test("local configuration accepts local MongoDB and defaults to disk uploads", () => {
  const config = getConfig({ ...base, MONGODB_URI: "mongodb://127.0.0.1:27017/studgr" });
  assert.match(config.mongoUri, /^mongodb:\/\/127\.0\.0\.1/);
  assert.equal(config.hasCloudinary, false);
  assert.equal(config.port, 5000);
});

test("production requires MongoDB and complete Cloudinary credentials", () => {
  assert.throws(() => getConfig({ ...base, NODE_ENV: "production" }), /MONGODB_URI/);
  const env = { ...base, NODE_ENV: "production", MONGODB_URI: "mongodb+srv://user:pass@example.mongodb.net" };
  assert.throws(() => getConfig(env), /CLOUDINARY/);
  assert.throws(() => getConfig({ ...env, CLOUDINARY_CLOUD_NAME: "cloud" }), /CLOUDINARY/);
  assert.equal(getConfig({ ...env, ...cloud, MONGODB_DB_NAME: "studgr" }).mongoDbName, "studgr");
});

test("rejects weak secrets and invalid ports", () => {
  const env = { ...base, MONGODB_URI: "mongodb://127.0.0.1:27017/studgr" };
  assert.throws(() => getConfig({ ...env, JWT_SECRET: "short" }), /JWT_SECRET/);
  assert.throws(() => getConfig({ ...env, PORT: "invalid" }), /PORT/);
});
