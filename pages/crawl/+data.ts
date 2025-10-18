import type { PageContextServer } from "vike/types";

import { Writable } from "node:stream";
import { SAXParser } from "parse5-sax-parser";
import { useConfig } from "vike-react/useConfig";
import MIMEType from "whatwg-mimetype";
import { getDb } from "../../database/drizzle/db";
import { Pages } from "../../database/drizzle/schema/pages";
import { catchAndSerializeErrors } from "../../lib/SerializedError";

export type Data = Awaited<ReturnType<typeof data>>;

export default async function data(pageContext: PageContextServer) {
  const config = useConfig();

  const url = (pageContext.urlParsed.search.url || "").trim();

  config({
    title: url ? `Crawl results | EepSearch` : "Crawl | EepSearch",
  });

  return {
    url,
    result: url ? await catchAndSerializeErrors(() => crawl(url)) : null,
  };
}

async function crawl(url: string) {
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

  links.delete(res.url);

  await getDb()
    .insert(Pages)
    .values({
      url: res.url,
      body: bodyPlainText,
      lastCrawledAt: new Date(),
    })
    .onConflictDoUpdate({
      target: Pages.url,
      set: {
        body: bodyPlainText,
        lastCrawledAt: new Date(),
      },
    });

  return { url: res.url, bodyPlainText, links: [...links] };
}
