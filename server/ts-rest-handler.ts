import { initServer } from "@ts-rest/fastify";
import { contract } from "../ts-rest/contract";

const s = initServer();

const router = s.router(contract, {
  demo: async () => {
    return {
      status: 200,
      body: {
        demo: true,
      },
    };
  },
});

export const tsRestHandler = s.plugin(router);
