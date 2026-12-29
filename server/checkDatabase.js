import "dotenv/config";
import mongoose from "mongoose";
import { describeMongoError } from "./mongoDiagnostics.js";

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing.");
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      ...(process.env.MONGODB_DB_NAME ? { dbName: process.env.MONGODB_DB_NAME } : {}),
      serverSelectionTimeoutMS: 10000, autoIndex: false, autoCreate: false
    });
    await mongoose.connection.db.command({ ping: 1 });
    console.log("MongoDB connection successful.");
  } catch (error) {
    console.error(`MongoDB connection failed. ${describeMongoError(error)} (${error.name})`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
