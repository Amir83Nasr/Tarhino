import { getPrismaClient, type PrismaClient } from "@tarhino/db";

/** Returns the shared Prisma client, or null when DATABASE_URL is not configured. */
export function getDb(): PrismaClient | null {
  if (!process.env.DATABASE_URL) return null;
  try {
    return getPrismaClient();
  } catch (error) {
    console.error("Failed to initialize Prisma client:", error);
    return null;
  }
}
