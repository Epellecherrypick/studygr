import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  avatarFileName: { type: String, default: "" },
  avatarCloudinaryPublicId: { type: String, default: "" },
  avatarMimeType: { type: String, default: "" }
}, { timestamps: true });

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  done: { type: Boolean, default: false }
}, { timestamps: true });

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  lead: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  curriculum: { type: [topicSchema], default: [] }
});

const sessionSchema = new mongoose.Schema({
  subject: { type: String, required: true, trim: true, maxlength: 80 },
  day: { type: Number, required: true, min: 0, max: 6 },
  startTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  endTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  lead: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
});

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 500, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  inviteCode: { type: String, required: true, unique: true, select: false },
  subjects: { type: [subjectSchema], default: [] },
  timetable: { type: [sessionSchema], default: [] },
  paymentStatus: { type: String, enum: ["free", "pending", "paid"], default: "free" }
}, { timestamps: true });

const resourceSchema = new mongoose.Schema({
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true, index: true },
  subject: { type: String, required: true, trim: true, maxlength: 80 },
  topic: { type: String, trim: true, maxlength: 160, default: "General resources" },
  originalName: { type: String, required: true, maxlength: 255 },
  storedName: { type: String, default: "" },
  cloudinaryPublicId: { type: String, default: "" },
  cloudinaryResourceType: { type: String, enum: ["image", "raw"], default: "raw" },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export const User = mongoose.model("User", userSchema);
export const Group = mongoose.model("Group", groupSchema);
export const Resource = mongoose.model("Resource", resourceSchema);
