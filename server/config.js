export function getConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  const mongoUri = env.MONGODB_URI?.trim() || "";
  const jwtSecret = env.JWT_SECRET;
  const cloudinary = {
    cloud_name: env.CLOUDINARY_CLOUD_NAME?.trim() || "",
    api_key: env.CLOUDINARY_API_KEY?.trim() || "",
    api_secret: env.CLOUDINARY_API_SECRET?.trim() || "",
    secure: true
  };
  const cloudinaryFields = [cloudinary.cloud_name, cloudinary.api_key, cloudinary.api_secret];
  const hasCloudinary = cloudinaryFields.every(Boolean);
  if (!mongoUri || !/^mongodb(?:\+srv)?:\/\//.test(mongoUri)) {
    throw new Error("Set MONGODB_URI to a valid MongoDB connection string.");
  }
  if (!jwtSecret || jwtSecret.length < 32 || jwtSecret === "replace-with-a-long-random-secret") {
    throw new Error("Set JWT_SECRET to a random value of at least 32 characters.");
  }
  if ((production || cloudinaryFields.some(Boolean)) && !hasCloudinary) {
    throw new Error("Set all three CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET variables.");
  }
  const port = Number(env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port.");
  const adminEmail = env.ADMIN_EMAIL?.trim().toLowerCase() || "";
  const adminSecret = env.ADMIN_ACCESS_SECRET || "";
  if ((adminEmail || adminSecret) && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail) || adminSecret.length < 32)) {
    throw new Error("Set ADMIN_EMAIL and a random ADMIN_ACCESS_SECRET of at least 32 characters together.");
  }
  return {
    production, mongoUri, jwtSecret, cloudinary, hasCloudinary, port,
    adminEmail, adminSecret,
    mongoDbName: env.MONGODB_DB_NAME?.trim() || undefined
  };
}
