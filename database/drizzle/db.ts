import { drizzle } from "drizzle-orm/node-postgres";
import { getDatabaseUrl } from "./databaseUrl";

export type Db = ReturnType<typeof initDb>;

let db: Db | null = null;

function initDb() {
  const databaseUrl = getDatabaseUrl();
  console.log("Connecting to database at", redactUrlPassword(databaseUrl).toString());
  return drizzle(databaseUrl.toString());
}

export function getDb(): Db {
  db ??= initDb();
  return db;
}

function redactUrlPassword(originalUrl: URL) {
  const url = new URL(originalUrl);
  if (url.password) {
    url.password = "REDACTED";
  }
  return url;
}
