import { sql } from "drizzle-orm";
import type { PageContextServer } from "vike/types";
import { getDb } from "../../database/drizzle/db";
import { Pages } from "../../database/drizzle/schema/pages";
import { catchAndSerializeErrors } from "../../lib/SerializedError";

export type Data = Awaited<ReturnType<typeof data>>;

export default async function data(pageContext: PageContextServer) {
  const search = (pageContext.urlParsed.search.q || "").trim();

  return {
    search,
    pages: await catchAndSerializeErrors(() =>
      getDb()
        .select()
        .from(Pages)
        .where(sql`${Pages.tsVector} @@ websearch_to_tsquery('english', ${search})`),
    ),
  };
}
