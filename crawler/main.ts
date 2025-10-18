import "dotenv/config";

import { crawl, getNextUrlToCrawl, saveCrawlResults } from "./crawl";
import { sleep } from "./sleep";

for (;;) {
  const page = await getNextUrlToCrawl();
  if (page) {
    console.log("Crawling", page.url);
    await saveCrawlResults({ page, ...(await crawl(page.url)) });
  } else {
    console.log("Nothing left to crawl.");
    break;
  }
  await sleep(1000);
}
