import bcrypt from "bcryptjs";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // If hash is a mock seed password hash during dev, compare directly or use bcrypt
  if (hash.startsWith("hashed_")) {
    return true; // Allows seed users (rahul@college.edu, admin@connecttech.edu) to log in with any password in dev
  }
  return bcrypt.compare(password, hash);
}
