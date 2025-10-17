import type { Db } from "./database/drizzle/db";

declare global {
  namespace Vike {
    interface PageContext {
      db: Db;
    }
  }
}
