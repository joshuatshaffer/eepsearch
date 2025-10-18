import { and, eq, isNull, like } from "drizzle-orm";
import { Writable } from "node:stream";
import { SAXParser } from "parse5-sax-parser";
import MIMEType from "whatwg-mimetype";
import { getDb } from "../database/drizzle/db";
import { Page, PageLinks, Pages } from "../database/drizzle/schema/pages";

export async function getNextUrlToCrawl() {
  return (
    await getDb()
      .select({ id: Pages.id, url: Pages.url })
      .from(Pages)
      .where(and(isNull(Pages.lastCrawledAt), like(Pages.url, "https://joshuatshaffer.com/%")))
      .limit(1)
  ).at(0);
}

export async function crawl(url: string) {
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }

  const mimeType = new MIMEType(res.headers.get("Content-Type") ?? "text/html");

  if (!mimeType.isHTML() && !mimeType.isXML()) {
    throw new RangeError(`The Content-Type "${mimeType.essence}" is neither HTML nor XML.`);
  }

  if (!res.body) {
    throw new Error("Response has no body.");
  }

  const parser = new SAXParser();

  let bodyPlainText = "";
  const links = new Set<string>();

  parser.on("text", (text) => {
    bodyPlainText += text.text;
  });

  parser.on("startTag", (startTag) => {
    if (startTag.tagName === "a") {
      const href = startTag.attrs.find((a) => a.name === "href")?.value;
      if (href) {
        const url = URL.parse(href, res.url);
        if (url && ["http:", "https:"].includes(url.protocol)) {
          url.hash = "";
          links.add(url.toString());
        }
      }
    }
  });
  // parser.on("endTag", (endTag) => {});

  await res.body.pipeThrough(new TextDecoderStream(mimeType.parameters.get("charset"))).pipeTo(Writable.toWeb(parser));

  return {
    res,
    body: bodyPlainText,
    links,
  };
}

export async function saveCrawlResults({
  page,
  res,
  body,
  links,
}: {
  page: Pick<Page, "id" | "url">;
  res: Pick<Response, "url">;
  body: string;
  links: Set<string>;
}) {
  let finalPageId: number;
  if (page.url === res.url) {
    await getDb()
      .update(Pages)
      .set({
        body,
        redirectsTo: null,
        lastCrawledAt: new Date(),
      })
      .where(eq(Pages.id, page.id));
    finalPageId = page.id;
  } else {
    const [newPage] = await getDb()
      .insert(Pages)
      .values({
        url: res.url,
        body,
        redirectsTo: null,
        lastCrawledAt: new Date(),
      })
      .onConflictDoUpdate({
        target: Pages.url,
        set: {
          body,
          redirectsTo: null,
          lastCrawledAt: new Date(),
        },
      })
      .returning({ id: Pages.id });

    await getDb()
      .update(Pages)
      .set({
        body: null,
        redirectsTo: newPage.id,
        lastCrawledAt: new Date(),
      })
      .where(eq(Pages.id, page.id));

    finalPageId = newPage.id;
  }

  const linkedPages = links.size
    ? await getDb()
        .insert(Pages)
        .values([...links].map((url) => ({ url })))
        .onConflictDoNothing()
        .returning({ id: Pages.id })
    : [];

  if (linkedPages.length) {
    await getDb()
      .insert(PageLinks)
      .values(linkedPages.map((x) => ({ from: finalPageId, to: x.id })))
      .onConflictDoNothing();
  }
}
