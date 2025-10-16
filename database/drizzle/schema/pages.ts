import { SQL, sql } from "drizzle-orm";
import { customType, index, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

const tsvector = customType<{ data: string }>({
  dataType() {
    return `tsvector`;
  },
});

export const Pages = pgTable(
  "pages",
  {
    id: serial().primaryKey(),
    url: text().notNull().unique(),

    title: text("title"),
    body: text("body"),

    lastCrawledAt: timestamp({ withTimezone: true }),

    tsVector: tsvector()
      .notNull()
      .generatedAlwaysAs(
        (): SQL => sql`(
          setweight(to_tsvector('english', coalesce(${Pages.title}, '')), 'A') ||
          setweight(to_tsvector('english', coalesce(${Pages.body}, '')), 'B')
        )`,
      ),
  },
  (table) => [index().using("gin", table.tsVector)],
);
