import "dotenv/config";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { Group, Resource, User } from "./models.js";
import { getConfig } from "./config.js";
import { canManageMaterials } from "../shared/materialPermissions.js";
import { clearAdminCookie, createAdminRouter, isAdminEmail } from "./admin.js";
import { describeMongoError } from "./mongoDiagnostics.js";

const app = express();
const { port, jwtSecret, mongoUri, mongoDbName, adminEmail, adminSecret, adminConfigIncomplete, cloudinary: cloudinaryConfig, hasCloudinary: hasCloudinaryCredentials } = getConfig();
if (adminConfigIncomplete) {
  console.warn("Platform admin disabled. Set a valid ADMIN_EMAIL and a random ADMIN_ACCESS_SECRET of at least 32 characters to enable it.");
}
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(currentDir, "uploads");

fs.mkdirSync(uploadDir, { recursive: true });
if (hasCloudinaryCredentials) {
  cloudinary.config(cloudinaryConfig);
}

if (process.env.RENDER) app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || (process.env.NODE_ENV === "production" ? false : "http://localhost:5173"),
  credentials: true
}));
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait a few minutes and try again." }
});

function createToken(userId) {
  return jwt.sign({ sub: userId }, jwtSecret, { expiresIn: "7d" });
}

function setSessionCookie(res, userId) {
  res.cookie("studgr_session", createToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
  });
}

function requireAuth(req, res, next) {
  const authorization = req.get("authorization") || "";
  const token = req.cookies.studgr_session || (authorization.startsWith("Bearer ") ? authorization.slice(7) : "");
  if (!token) return res.status(401).json({ error: "Sign in to continue." });
  try {
    req.userId = jwt.verify(token, jwtSecret).sub;
    return next();
  } catch {
    return res.status(401).json({ error: "Your session has expired. Please sign in again." });
  }
}

async function loadGroup(req, res, next) {
  try {
    const group = await Group.findById(req.params.groupId).select("+inviteCode");
    if (!group) return res.status(404).json({ error: "Study group not found." });
    if (!group.members.some(member => member.equals(req.userId))) {
      return res.status(403).json({ error: "You must be a group member to access this group." });
    }
    req.group = group;
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireOwner(req, res, next) {
  if (!req.group.owner.equals(req.userId)) return res.status(403).json({ error: "Only the group creator can change group settings." });
  return next();
}

app.post("/api/groups/:groupId/invite/rotate", requireAuth, loadGroup, requireOwner, async (req, res, next) => {
  try {
    req.group.inviteCode = crypto.randomBytes(12).toString("base64url");
    await req.group.save();
    return res.json({ inviteCode: req.group.inviteCode });
  } catch (error) {
    return next(error);
  }
});

app.delete("/api/groups/:groupId/members/:memberId", requireAuth, loadGroup, requireOwner, async (req, res, next) => {
  try {
    const { memberId } = req.params;
    if (!mongoose.isObjectIdOrHexString(memberId)) return res.status(400).json({ error: "Invalid member ID." });
    if (req.group.owner.equals(memberId)) return res.status(400).json({ error: "The group owner cannot be removed." });
    if (!req.group.members.some(member => member.equals(memberId))) {
      return res.status(404).json({ error: "Group member not found." });
    }
    req.group.members = req.group.members.filter(member => !member.equals(memberId));
    for (const subject of req.group.subjects) {
      if (subject.lead?.equals(memberId)) subject.lead = null;
    }
    for (const session of req.group.timetable) {
      if (session.lead?.equals(memberId)) session.lead = null;
    }
    await req.group.save();
    return res.json({ status: "ok" });
  } catch (error) {
    return next(error);
  }
});

const storage = multer.memoryStorage();
const docxMime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const avatarUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const isImage = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    callback(isImage ? null : new Error("Profile photos must be JPEG, PNG, or WebP."), isImage);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, callback) => {
    const isDocx = path.extname(file.originalname).toLowerCase() === ".docx" && [docxMime, "application/octet-stream"].includes(file.mimetype);
    if (isDocx) file.mimetype = docxMime;
    const isAllowed = isDocx || file.mimetype === "application/pdf" || ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    callback(isAllowed ? null : new Error("Only PDF, DOCX, JPEG, PNG, and WebP files are supported."), isAllowed);
  }
});

async function storeUpload(file, folder) {
  const resourceType = ["application/pdf", docxMime].includes(file.mimetype) ? "raw" : "image";
  const extension = file.mimetype === "application/pdf" ? ".pdf" : file.mimetype === docxMime ? ".docx" : "";
  if (hasCloudinaryCredentials) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        folder: `studgr/${folder}`,
        public_id: crypto.randomUUID() + extension,
        resource_type: resourceType,
        type: "authenticated",
        headers: "X-Robots-Tag: noindex"
      }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
      stream.end(file.buffer);
    });
    return { storedName: "", cloudinaryPublicId: result.public_id, cloudinaryResourceType: resourceType };
  }
  const storedName = `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`;
  await fs.promises.mkdir(uploadDir, { recursive: true });
  await fs.promises.writeFile(path.join(uploadDir, storedName), file.buffer);
  return { storedName, cloudinaryPublicId: "", cloudinaryResourceType: resourceType };
}

async function deleteStoredUpload(file) {
  if (file.cloudinaryPublicId) {
    await cloudinary.uploader.destroy(file.cloudinaryPublicId, {
      resource_type: file.cloudinaryResourceType,
      type: "authenticated",
      invalidate: true
    });
    return;
  }
  if (file.storedName) {
    await fs.promises.unlink(path.join(uploadDir, file.storedName)).catch(error => {
      if (error.code !== "ENOENT") throw error;
    });
  }
}

async function streamStoredUpload(res, file, mimeType, originalName) {
  res.set("Content-Type", mimeType);
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Cache-Control", "private, no-store");
  if (!file.cloudinaryPublicId) {
    return res.sendFile(path.join(uploadDir, file.storedName));
  }
  const options = {
    resource_type: file.cloudinaryResourceType,
    type: "authenticated",
    secure: true,
    sign_url: true
  };
  if (file.cloudinaryResourceType === "raw" && !path.extname(file.cloudinaryPublicId)) {
    options.format = path.extname(originalName).slice(1);
  }
  const url = cloudinary.url(file.cloudinaryPublicId, options);
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error("Cloudinary could not deliver the stored file.");
  return pipeline(Readable.fromWeb(response.body), res);
}

function userResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isPlatformAdmin: Boolean(adminSecret && isAdminEmail(user.email, adminEmail)),
    avatarUrl: user.avatarFileName || user.avatarCloudinaryPublicId ? `/api/auth/avatar?v=${user.updatedAt.getTime()}` : ""
  };
}

app.use("/api/admin", createAdminRouter({ requireAuth, adminEmail, adminSecret, jwtSecret }));

app.get("/api/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  return res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "unavailable" });
});

app.post("/api/auth/register", authLimiter, async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Name must be between 2 and 80 characters." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
    if (password.length < 10 || password.length > 128) return res.status(400).json({ error: "Password must be between 10 and 128 characters." });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });
    setSessionCookie(res, user.id);
    return res.status(201).json({ user: userResponse(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "An account with that email already exists." });
    return next(error);
  }
});

app.post("/api/auth/login", authLimiter, async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }
    setSessionCookie(res, user.id);
    return res.json({ user: userResponse(user) });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/auth/logout", (_req, res) => {
  clearAdminCookie(res);
  res.clearCookie("studgr_session", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });
  return res.json({ status: "ok" });
});

app.get("/api/auth/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("name email avatarFileName avatarCloudinaryPublicId updatedAt");
    if (!user) return res.status(401).json({ error: "Account not found. Please sign in again." });
    return res.json({ user: userResponse(user) });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/auth/avatar", requireAuth, avatarUpload.single("avatar"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose a JPEG, PNG, or WebP profile photo." });
    const stored = await storeUpload(req.file, "avatars");
    const user = await User.findById(req.userId);
    if (!user) {
      await deleteStoredUpload(stored);
      return res.status(401).json({ error: "Account not found. Please sign in again." });
    }
    const oldStored = {
      storedName: user.avatarFileName,
      cloudinaryPublicId: user.avatarCloudinaryPublicId,
      cloudinaryResourceType: "image"
    };
    user.avatarFileName = stored.storedName;
    user.avatarCloudinaryPublicId = stored.cloudinaryPublicId;
    user.avatarMimeType = req.file.mimetype;
    try {
      await user.save();
    } catch (error) {
      await deleteStoredUpload(stored).catch(cleanupError => console.error("Could not remove an unclaimed profile upload:", cleanupError));
      throw error;
    }
    await deleteStoredUpload(oldStored).catch(error => console.error("Could not remove the previous profile photo:", error));
    return res.json({ user: userResponse(user) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/auth/avatar", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("avatarFileName avatarCloudinaryPublicId avatarMimeType");
    if (!user?.avatarFileName && !user?.avatarCloudinaryPublicId) return res.status(404).json({ error: "Profile photo not found." });
    res.set("Cache-Control", "private, no-store");
    return await streamStoredUpload(res, {
      storedName: user.avatarFileName,
      cloudinaryPublicId: user.avatarCloudinaryPublicId,
      cloudinaryResourceType: "image"
    }, user.avatarMimeType, "avatar");
  } catch (error) {
    return next(error);
  }
});

app.patch("/api/auth/profile", requireAuth, async (req, res, next) => {
  try {
    const update = {};
    if (typeof req.body.name === "string") {
      const name = req.body.name.trim();
      if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Name must be between 2 and 80 characters." });
      update.name = name;
    }
    const user = await User.findByIdAndUpdate(req.userId, update, { new: true, runValidators: true }).select("name email avatarFileName avatarCloudinaryPublicId updatedAt");
    return res.json({ user: userResponse(user) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/groups", requireAuth, async (req, res, next) => {
  try {
    const groups = await Group.find({ members: req.userId }).select("name description owner members subjects timetable paymentStatus createdAt +inviteCode");
    return res.json({ groups });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/groups", requireAuth, async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Group name must be between 2 and 80 characters." });
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    if (description.length > 500) return res.status(400).json({ error: "Group description must be 500 characters or fewer." });
    const group = await Group.create({
      name,
      description,
      owner: req.userId,
      members: [req.userId],
      inviteCode: crypto.randomBytes(12).toString("base64url"),
      paymentStatus: "free"
    });
    return res.status(201).json({ group });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/groups/invite/:inviteCode", requireAuth, async (req, res, next) => {
  try {
    const group = await Group.findOne({ inviteCode: req.params.inviteCode }).select("name description owner members");
    if (!group) return res.status(404).json({ error: "This invite link is invalid or has expired." });
    return res.json({ group: { id: group.id, name: group.name, description: group.description, memberCount: group.members.length } });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/groups/invite/:inviteCode/join", requireAuth, async (req, res, next) => {
  try {
    const group = await Group.findOneAndUpdate(
      { inviteCode: req.params.inviteCode },
      { $addToSet: { members: req.userId } },
      { new: true }
    ).select("name description owner members subjects timetable");
    if (!group) return res.status(404).json({ error: "This invite link is invalid or has expired." });
    return res.json({ group });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/groups/:groupId", requireAuth, loadGroup, async (req, res, next) => {
  try {
    await req.group.populate("owner members subjects.lead timetable.lead", "name email avatarFileName");
    return res.json({ group: req.group });
  } catch (error) {
    return next(error);
  }
});

app.patch("/api/groups/:groupId", requireAuth, loadGroup, requireOwner, async (req, res, next) => {
  try {
    if (typeof req.body.name === "string") {
      const name = req.body.name.trim();
      if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Group name must be between 2 and 80 characters." });
      req.group.name = name;
    }
    if (typeof req.body.description === "string") req.group.description = req.body.description.slice(0, 500);
    if (Array.isArray(req.body.subjects)) {
      const names = req.body.subjects.map(subject => typeof subject.name === "string" ? subject.name.trim().toLowerCase() : "");
      if (names.some(name => !name || name.length > 80) || new Set(names).size !== names.length) {
        return res.status(400).json({ error: "Subject names must be unique and between 1 and 80 characters." });
      }
      if (req.body.subjects.some(subject => {
        const leadId = subject.lead?._id || subject.lead;
        return leadId && !req.group.members.some(member => member.equals(leadId));
      })) {
        return res.status(400).json({ error: "Subject leads must be members of this study group." });
      }
      req.group.subjects = req.body.subjects;
    }
    if (Array.isArray(req.body.timetable)) {
      if (req.body.timetable.some(session => {
        const leadId = session.lead?._id || session.lead;
        return session.startTime >= session.endTime ||
          (leadId && !req.group.members.some(member => member.equals(leadId)));
      })) {
        return res.status(400).json({ error: "Sessions need valid times and a group member as the lead." });
      }
      req.group.timetable = req.body.timetable;
    }
    await req.group.save();
    return res.json({ group: req.group });
  } catch (error) {
    return next(error);
  }
});

app.patch("/api/groups/:groupId/subjects/:subjectId/curriculum", requireAuth, loadGroup, async (req, res, next) => {
  try {
    const subject = req.group.subjects.find(item => String(item._id) === req.params.subjectId);
    if (!subject) return res.status(404).json({ error: "Subject not found." });
    if (!req.group.owner.equals(req.userId) && !subject.lead?.equals(req.userId)) {
      return res.status(403).json({ error: "Only the group owner or this subject's lead can edit its curriculum." });
    }
    const topics = req.body.curriculum;
    if (!Array.isArray(topics) || topics.length > 200 || topics.some(topic =>
      !topic || typeof topic.title !== "string" || !topic.title.trim() || topic.title.trim().length > 160 ||
      (topic._id && !subject.curriculum.some(existing => String(existing._id) === String(topic._id)))
    )) return res.status(400).json({ error: "Provide valid curriculum topics." });
    subject.curriculum = topics.map(topic => ({
      ...(topic._id ? { _id: topic._id } : {}),
      title: topic.title.trim(),
      done: Boolean(topic.done)
    }));
    await req.group.save();
    return res.json({ status: "ok" });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/groups/:groupId/resources", requireAuth, loadGroup, upload.array("files", 5), async (req, res, next) => {
  try {
    if (!req.files?.length) return res.status(400).json({ error: "Choose at least one PDF, DOCX, or image to upload." });
    if (req.files.some(file => file.mimetype === docxMime && !file.buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])))) {
      return res.status(400).json({ error: "The Word document is not a valid DOCX file." });
    }
    const subject = typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const topic = typeof req.body.topic === "string" ? req.body.topic.trim() : "General resources";
    if (!subject || subject.length > 80 || topic.length > 160) return res.status(400).json({ error: "A valid subject and topic are required." });
    if (!req.group.subjects.some(item => item.name === subject)) {
      return res.status(400).json({ error: "Choose a subject from this study group before uploading." });
    }
    if (!canManageMaterials(req.group, subject, req.userId)) {
      return res.status(403).json({ error: "Only the group owner or the assigned subject lead can add materials here." });
    }
    const storedFiles = [];
    let resources;
    try {
      for (const file of req.files) {
        storedFiles.push(await storeUpload(file, "resources"));
      }
      resources = await Resource.insertMany(req.files.map((file, index) => ({
        group: req.group.id,
        subject,
        topic: topic || "General resources",
        originalName: file.originalname.slice(0, 255),
        ...storedFiles[index],
        mimeType: file.mimetype,
        size: file.size,
        uploadedBy: req.userId
      })));
    } catch (error) {
      const cleanup = await Promise.allSettled(storedFiles.map(deleteStoredUpload));
      cleanup.filter(result => result.status === "rejected").forEach(result => console.error("Could not remove an unclaimed study-material upload:", result.reason));
      throw error;
    }
    return res.status(201).json({ resources: resources.map(resource => ({
      id: resource.id, subject: resource.subject, topic: resource.topic, name: resource.originalName,
      mimeType: resource.mimeType, size: resource.size, uploadedBy: resource.uploadedBy
    })) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/groups/:groupId/resources", requireAuth, loadGroup, async (req, res, next) => {
  try {
    const filter = { group: req.group.id };
    if (req.query.subject) filter.subject = String(req.query.subject).slice(0, 80);
    const resources = await Resource.find(filter).select("subject topic originalName mimeType size uploadedBy createdAt");
    return res.json({ resources: resources.map(resource => ({
      id: resource.id, subject: resource.subject, topic: resource.topic, name: resource.originalName,
      mimeType: resource.mimeType, size: resource.size, uploadedBy: resource.uploadedBy,
      createdAt: resource.createdAt
    })) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/groups/:groupId/resources/:resourceId/file", requireAuth, loadGroup, async (req, res, next) => {
  try {
    const resource = await Resource.findOne({ _id: req.params.resourceId, group: req.group.id });
    if (!resource) return res.status(404).json({ error: "Study material not found." });
    res.set("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(resource.originalName)}`);
    res.set("Cache-Control", "private, no-store");
    return await streamStoredUpload(res, resource, resource.mimeType, resource.originalName);
  } catch (error) {
    return next(error);
  }
});

app.delete("/api/groups/:groupId/resources/:resourceId", requireAuth, loadGroup, async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.resourceId)) return res.status(400).json({ error: "Invalid material ID." });
    const resource = await Resource.findOne({ _id: req.params.resourceId, group: req.group.id });
    if (!resource) return res.status(404).json({ error: "Study material not found." });
    if (!canManageMaterials(req.group, resource.subject, req.userId)) {
      return res.status(403).json({ error: "Only the group owner or the assigned subject lead can remove materials here." });
    }
    await deleteStoredUpload(resource);
    await resource.deleteOne();
    return res.json({ status: "ok" });
  } catch (error) {
    return next(error);
  }
});

const clientBuildDir = path.resolve(currentDir, "..", "dist");
if (fs.existsSync(clientBuildDir)) {
  app.use(express.static(clientBuildDir, { index: false }));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    return res.sendFile(path.join(clientBuildDir, "index.html"), error => {
      if (error) next(error);
    });
  });
}

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE" ? "Each uploaded file exceeds the allowed size." : error.message;
    return res.status(400).json({ error: message });
  }
  if (error.message?.startsWith("Only PDF") || error.message?.startsWith("Profile photos")) return res.status(400).json({ error: error.message });
  if (error.name === "ValidationError") return res.status(400).json({ error: "Some submitted group details are invalid." });
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
});

try {
  await mongoose.connect(mongoUri, { ...(mongoDbName ? { dbName: mongoDbName } : {}), serverSelectionTimeoutMS: 10000 });
  app.listen(port, () => console.log(`studgr API listening on http://localhost:${port}`));
} catch (error) {
  console.error(`MongoDB connection failed. ${describeMongoError(error)} (${error.name})`);
  process.exitCode = 1;
}
