import { CODES } from "../../../shared/errors/error-codes.js";
import { ok } from "./_helpers.js";

export const registerOperationRoutes = async (fastify, { services }) => {
  fastify.post(
    "/operations/:operation",
    {
      schema: {
        tags: ["operations"],
        summary: "Execute provider operation",
        params: {
          type: "object",
          required: ["operation"],
          properties: { operation: { type: "string" } }
        },
        body: {
          type: "object",
          properties: {
            pathParams: { type: "object" },
            query: { type: "object" },
            body: { type: "object" },
            authMode: { type: "string" }
          }
        },
        response: {
          200: {
            type: "object",
            required: ["reqId", "code", "data", "error"],
            properties: {
              reqId: { type: "string" },
              code: { type: "string" },
              data: { type: "object" },
              error: { type: "null" }
            }
          }
        }
      }
    },
    async (request) => {
      const data = await services.callProviderEndpoint({
        operation: request.params.operation,
        payload: request.body ?? {}
      });
      return ok(CODES.OK_000, data, request.id);
    }
  );
};
