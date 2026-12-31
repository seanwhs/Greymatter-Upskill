/**
 * Forward-only SQL migration runner — applies every .sql file in db/migrations
 * in name order, tracking applied files in a _gm_migrations table. Idempotent.
 * (Deliberately simpler than drizzle-kit's journal for a solo-maintainer v1.)
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import postgres from "postgres";

const MIGRATIONS_DIR = join(process.cwd(), "db", "migrations");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set — copy .env.example to .env.local");
  process.exit(1);
}

const sql = postgres(url, { max: 1, prepare: false });

async function main() {
  await sql`CREATE TABLE IF NOT EXISTS _gm_migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`;

  const applied = new Set(
    (await sql`SELECT name FROM _gm_migrations`).map((r) => r.name as string),
  );
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  let ran = 0;
  for (const file of files) {
    if (applied.has(file)) continue;
    const text = readFileSync(join(MIGRATIONS_DIR, file), "utf-8");
    console.log("applying", file);
    await sql.unsafe(text);
    await sql`INSERT INTO _gm_migrations (name) VALUES (${file})`;
    ran += 1;
  }
  console.log(ran === 0 ? "migrations up to date" : `applied ${ran} migration(s)`);
  await sql.end();
}

main().catch((e) => {
  console.error("migration failed:", e);
  process.exit(1);
});
