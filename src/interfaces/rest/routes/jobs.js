import { CODES } from "../../../shared/errors/error-codes.js";
import { ok } from "./_helpers.js";

export const registerJobRoutes = async (fastify, { services }) => {
  fastify.post(
    "/jobs/reconcile",
    {
      schema: {
        tags: ["jobs"],
        summary: "Run reconciliation (admin)",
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
      const data = await services.runReconciliation();
      return ok(CODES.OK_000, data, request.id);
    }
  );
};
