import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

/**
 * Neon POOLED connection string (docs 11 §3): Vercel functions open many
 * short-lived connections; the pooler is the difference between a smooth
 * deploy and connection storms.
 */
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set — copy .env.example to .env.local");
}

const client = postgres(connectionString, { max: 1, prepare: false });

export const db = drizzle(client, { schema });
export { schema };
