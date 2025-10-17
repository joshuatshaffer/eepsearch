import "dotenv/config";

import { defineConfig } from "drizzle-kit";
import { getDatabaseUrl } from "./database/drizzle/databaseUrl";

export default defineConfig({
  dialect: "postgresql",
  schema: "./database/drizzle/schema/*",
  out: "./database/migrations",

  dbCredentials: {
    url: getDatabaseUrl().toString(),
  },
});
