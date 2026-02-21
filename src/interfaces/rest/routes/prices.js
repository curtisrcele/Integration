import { CODES } from "../../../shared/errors/error-codes.js";
import { ok } from "./_helpers.js";

export const registerPriceRoutes = async (fastify, { services }) => {
  fastify.get(
    "/prices/:symbol",
    {
      schema: {
        tags: ["prices"],
        summary: "Get latest price",
        params: {
          type: "object",
          required: ["symbol"],
          properties: { symbol: { type: "string" } }
        },
        response: {
          200: {
            type: "object",
            required: ["reqId", "code", "data", "error"],
            properties: {
              reqId: { type: "string" },
              code: { type: "string" },
              data: { type: "object", additionalProperties: true },
              error: { type: "null" }
            }
          }
        }
      }
    },
    async (request) => {
      const data = await services.getLatestPrice({ symbol: request.params.symbol });
      return ok(CODES.OK_000, data, request.id);
    }
  );
};
