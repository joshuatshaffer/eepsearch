import type { Get, UniversalMiddleware } from "@universal-middleware/core";
import { Db, getDb } from "../database/drizzle/db";

declare global {
  namespace Universal {
    interface Context {
      db: Db;
    }
  }
}

// Add `db` to the Context
export const dbMiddleware: Get<[], UniversalMiddleware> = () => async (_request, context, _runtime) => {
  const db = getDb();

  return {
    ...context,
    db: db,
  };
};
