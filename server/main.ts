import "dotenv/config";

import Fastify from "fastify";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createDevMiddleware, renderPage } from "vike";
import { tsRestHandler } from "./ts-rest-handler";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const root = dirname(__dirname);
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const hmrPort = process.env.HMR_PORT ? parseInt(process.env.HMR_PORT, 10) : 24678;

async function startServer() {
  const app = Fastify();

  // Avoid pre-parsing body, otherwise it will cause issue with universal handlers
  // This will probably change in the future though, you can follow https://github.com/magne4000/universal-middleware for updates
  app.removeAllContentTypeParsers();
  app.addContentTypeParser("*", (_request, _payload, done) => {
    done(null, "");
  });

  await app.register(await import("@fastify/middie"));

  if (process.env.NODE_ENV === "production") {
    await app.register(await import("@fastify/static"), {
      root: `${root}/dist/client`,
      wildcard: false,
    });
  } else {
    // Instantiate Vite's development server and integrate its middleware to our server.
    // ⚠️ We should instantiate it *only* in development. (It isn't needed in production
    // and would unnecessarily bloat our server in production.)
    const viteDevMiddleware = (
      await createDevMiddleware({
        root,
        viteConfig: {
          server: { hmr: { port: hmrPort } },
        },
      })
    ).devMiddleware;
    app.use(viteDevMiddleware);
  }

  app.register(tsRestHandler);

  /**
   * Vike route
   *
   * @link {@see https://vike.dev}
   **/
  app.all("/*", async (request, reply) => {
    const {
      httpResponse: { statusCode, headers, getReadableNodeStream },
    } = await renderPage({ urlOriginal: request.url, headersOriginal: request.headers });

    for (const [name, value] of headers) {
      reply.header(name, value);
    }

    reply.status(statusCode).send(await getReadableNodeStream());
    return reply;
  });

  return app;
}

const app = await startServer();

app.listen(
  {
    port: port,
  },
  () => {
    console.log(`Server listening on http://localhost:${port}`);
  },
);
