CREATE TABLE "page_links" (
	"from" integer NOT NULL,
	"to" integer NOT NULL,
	CONSTRAINT "page_links_from_to_pk" PRIMARY KEY("from","to")
);
--> statement-breakpoint
ALTER TABLE "page_links" ADD CONSTRAINT "page_links_from_pages_id_fk" FOREIGN KEY ("from") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "page_links" ADD CONSTRAINT "page_links_to_pages_id_fk" FOREIGN KEY ("to") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE cascade;