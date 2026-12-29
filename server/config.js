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
  const requestedAdminEmail = env.ADMIN_EMAIL?.trim().toLowerCase() || "";
  const requestedAdminSecret = env.ADMIN_ACCESS_SECRET?.trim() || "";
  const adminEnabled = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requestedAdminEmail) && requestedAdminSecret.length >= 32;
  const adminConfigIncomplete = Boolean(requestedAdminEmail || requestedAdminSecret) && !adminEnabled;
  const adminEmail = adminEnabled ? requestedAdminEmail : "";
  const adminSecret = adminEnabled ? requestedAdminSecret : "";
  return {
    production, mongoUri, jwtSecret, cloudinary, hasCloudinary, port,
    adminEmail, adminSecret, adminConfigIncomplete,
    mongoDbName: env.MONGODB_DB_NAME?.trim() || undefined
  };
}
