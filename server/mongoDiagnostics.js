export function describeMongoError(error) {
  if (error?.code === 18 || /authentication failed|bad auth|unable to authenticate/i.test(error?.message || "")) {
    return "Authentication failed. Check the MongoDB database user's credentials in MONGODB_URI, percent-encode special characters in the password, and verify authSource.";
  }
  if (error?.code === 13) return "The database user lacks permission. Check its Atlas database roles.";
  if (/querySrv|ENOTFOUND|ECONNREFUSED.*_mongodb/i.test(error?.message || "")) {
    return "Atlas DNS lookup failed. Check the cluster hostname and DNS resolver.";
  }
  return "Check MONGODB_URI, Atlas network access and database availability.";
}
