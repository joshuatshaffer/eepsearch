import type { PageContextServer } from "vike/types";

import { useConfig } from "vike-react/useConfig";
import { crawl } from "../../crawler/crawl";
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
    result: url
      ? await catchAndSerializeErrors(() => crawl(url).then((x) => ({ body: x.body, links: [...x.links] })))
      : null,
  };
}
