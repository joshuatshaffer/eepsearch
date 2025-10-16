CREATE TABLE "pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"title" text,
	"body" text,
	"lastCrawledAt" timestamp with time zone,
	"tsVector" "tsvector" GENERATED ALWAYS AS ((
          setweight(to_tsvector('english', coalesce("pages"."title", '')), 'A') ||
          setweight(to_tsvector('english', coalesce("pages"."body", '')), 'B')
        )) STORED NOT NULL,
	CONSTRAINT "pages_url_unique" UNIQUE("url")
);
--> statement-breakpoint
CREATE INDEX "pages_tsVector_index" ON "pages" USING gin ("tsVector");