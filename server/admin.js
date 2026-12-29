import crypto from "node:crypto";
import express from "express";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
import { Group, User } from "./models.js";

export function isAdminEmail(email, configuredEmail) {
  return Boolean(configuredEmail && typeof email === "string" && email.trim().toLowerCase() === configuredEmail);
}

function matchesSecret(input, expected) {
  if (typeof input !== "string" || !expected) return false;
  const hash = value => crypto.createHash("sha256").update(value).digest();
  return crypto.timingSafeEqual(hash(input), hash(expected));
}

function searchPattern(value) {
  return new RegExp(String(value || "").trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

export function clearAdminCookie(res) {
  res.clearCookie("studgr_admin", { path: "/api/admin", httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production" });
}

export function createAdminRouter({ requireAuth, adminEmail, adminSecret, jwtSecret }) {
  const router = express.Router();
  const key = crypto.createHmac("sha256", jwtSecret).update(adminSecret).digest();
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false });
  router.use((_req, res, next) => { res.set("Cache-Control", "private, no-store"); next(); });
  router.use(requireAuth, async (req, res, next) => {
    try {
      const user = await User.findById(req.userId).select("email");
      if (!adminSecret || !isAdminEmail(user?.email, adminEmail)) return res.status(403).json({ error: "Admin access denied." });
      next();
    } catch (error) { next(error); }
  });
  router.post("/unlock", limiter, (req, res) => {
    if (!matchesSecret(req.body?.secret, adminSecret)) return res.status(403).json({ error: "Incorrect admin access key." });
    const token = jwt.sign({ sub: req.userId }, key, { audience: "studgr-admin", expiresIn: "15m" });
    res.cookie("studgr_admin", token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/admin", maxAge: 15 * 60 * 1000
    });
    return res.json({ status: "ok" });
  });
  router.post("/lock", (req, res) => { clearAdminCookie(res); return res.json({ status: "ok" }); });
  router.get("/dashboard", (req, res, next) => {
    try {
      const token = jwt.verify(req.cookies.studgr_admin || "", key, { audience: "studgr-admin" });
      if (token.sub !== req.userId) throw new Error("Invalid admin session");
      next();
    } catch { return res.status(403).json({ error: "Unlock the admin dashboard to continue." }); }
  }, async (req, res, next) => {
    try {
      const page = value => Math.min(100000, Math.max(1, Number.parseInt(value, 10) || 1));
      const userPage = page(req.query.userPage);
      const groupPage = page(req.query.groupPage);
      const size = 20;
      const pattern = searchPattern(req.query.search);
      const userFilter = req.query.search ? { $or: [{ name: pattern }, { email: pattern }] } : {};
      const groupFilter = req.query.search ? { name: pattern } : {};
      const [usersTotal, groupsTotal, userMatches, groupMatches, users, groups] = await Promise.all([
        User.countDocuments(), Group.countDocuments(),
        User.countDocuments(userFilter), Group.countDocuments(groupFilter),
        User.find(userFilter).select("name email createdAt").sort({ createdAt: -1, _id: -1 }).skip((userPage - 1) * size).limit(size).lean(),
        Group.find(groupFilter).select("name owner members subjects.name createdAt").populate("owner", "name email")
          .sort({ createdAt: -1, _id: -1 }).skip((groupPage - 1) * size).limit(size).lean()
      ]);
      return res.json({
        usersTotal, groupsTotal, userMatches, groupMatches, userPage, groupPage, size,
        users: users.map(({ _id, name, email, createdAt }) => ({ id: _id, name, email, createdAt })),
        groups: groups.map(({ _id, name, owner, members, subjects, createdAt }) => ({
          id: _id, name, owner: owner ? { name: owner.name, email: owner.email } : null,
          memberCount: members?.length || 0, subjects: subjects?.map(subject => subject.name) || [], createdAt
        }))
      });
    } catch (error) { next(error); }
  });
  return router;
}
