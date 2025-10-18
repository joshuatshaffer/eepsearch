import { SQL, sql } from "drizzle-orm";
import {
  customType,
  index,
  integer,
  PgColumn,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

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

    redirectsTo: integer().references((): PgColumn => Pages.id, { onDelete: "set null", onUpdate: "cascade" }),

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

export type Page = typeof Pages.$inferSelect;

export const PageLinks = pgTable(
  "page_links",
  {
    from: integer()
      .notNull()
      .references((): PgColumn => Pages.id, { onDelete: "cascade", onUpdate: "cascade" }),
    to: integer()
      .notNull()
      .references((): PgColumn => Pages.id, { onDelete: "cascade", onUpdate: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.from, table.to] })],
);
