import { sql } from "drizzle-orm";
import { useConfig } from "vike-react/useConfig";
import type { PageContextServer } from "vike/types";
import { getDb } from "../../database/drizzle/db";
import { Pages } from "../../database/drizzle/schema/pages";
import { catchAndSerializeErrors } from "../../lib/SerializedError";

export type Data = Awaited<ReturnType<typeof data>>;

export default async function data(pageContext: PageContextServer) {
  const config = useConfig();

  const search = (pageContext.urlParsed.search.q || "").trim();

  config({
    title: search ? `${search} at EepSearch` : "EepSearch",
  });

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
