import { CODES } from "../../../shared/errors/error-codes.js";
import { ok } from "./_helpers.js";

export const registerProviderRoutes = async (fastify, { services }) => {
  fastify.post(
    "/admin/providers",
    {
      schema: {
        tags: ["providers"],
        summary: "Create or update provider",
        body: {
          type: "object",
          required: ["code", "name"],
          properties: {
            code: { type: "string" },
            name: { type: "string" },
            status: { type: "string" },
            weight: { type: "number" },
            priority: { type: "number" },
            maxRetry: { type: "number" },
            timeoutMs: { type: "number" }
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
      const data = await services.upsertProvider(request.body);
      return ok(CODES.OK_000, data, request.id);
    }
  );

  fastify.get(
    "/admin/providers",
    {
      schema: {
        tags: ["providers"],
        summary: "List providers",
        response: {
          200: {
            type: "object",
            required: ["reqId", "code", "data", "error"],
            properties: {
              reqId: { type: "string" },
              code: { type: "string" },
              data: { type: "array", items: { type: "object", additionalProperties: true } },
              error: { type: "null" }
            }
          }
        }
      }
    },
    async (request) => {
      const data = await services.listProviders();
      console.log(data);
      
      return ok(CODES.OK_000, data, request.id);
    }
  );

  fastify.post(
    "/admin/providers/:providerCode/operations",
    {
      schema: {
        tags: ["providers"],
        summary: "Upsert provider operation",
        params: {
          type: "object",
          required: ["providerCode"],
          properties: { providerCode: { type: "string" } }
        },
        body: {
          type: "object",
          required: ["operation"],
          properties: {
            operation: { type: "string" },
            enabled: { type: "boolean" },
            weight: { type: "number" },
            priority: { type: "number" },
            maxRetry: { type: "number" },
            timeoutMs: { type: "number" },
            rateLimit: { type: "number" },
            rateWindowSec: { type: "number" }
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
      const data = await services.upsertProviderOperation({
        providerCode: request.params.providerCode,
        ...request.body
      });
      return ok(CODES.OK_000, data, request.id);
    }
  );

  fastify.get(
    "/admin/providers/:providerCode/operations",
    {
      schema: {
        tags: ["providers"],
        summary: "List provider operations",
        params: {
          type: "object",
          required: ["providerCode"],
          properties: { providerCode: { type: "string" } }
        },
        response: {
          200: {
            type: "object",
            required: ["reqId", "code", "data", "error"],
            properties: {
              reqId: { type: "string" },
              code: { type: "string" },
              data: { type: "array", items: { type: "object", additionalProperties: true } },
              error: { type: "null" }
            }
          }
        }
      }
    },
    async (request) => {
      const data = await services.listProviderOperations({ providerCode: request.params.providerCode });
      return ok(CODES.OK_000, data, request.id);
    }
  );

  fastify.post(
    "/admin/providers/:providerCode/credentials",
    {
      schema: {
        tags: ["providers"],
        summary: "Upsert provider credentials",
        params: {
          type: "object",
          required: ["providerCode"],
          properties: { providerCode: { type: "string" } }
        },
        body: {
          type: "object",
          required: ["authType"],
          properties: {
            authType: { type: "string" },
            publicKey: { type: "string" },
            privateKey: { type: "string" },
            token: { type: "string" }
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
      const data = await services.upsertProviderCredentials({
        providerCode: request.params.providerCode,
        ...request.body
      });
      return ok(CODES.OK_000, data, request.id);
    }
  );

  fastify.get(
    "/admin/providers/:providerCode/credentials",
    {
      schema: {
        tags: ["providers"],
        summary: "List provider credentials",
        params: {
          type: "object",
          required: ["providerCode"],
          properties: { providerCode: { type: "string" } }
        },
        response: {
          200: {
            type: "object",
            required: ["reqId", "code", "data", "error"],
            properties: {
              reqId: { type: "string" },
              code: { type: "string" },
              data: { type: "array", items: { type: "object" } },
              error: { type: "null" }
            }
          }
        }
      }
    },
    async (request) => {
      const data = await services.listProviderCredentials({ providerCode: request.params.providerCode });
      return ok(CODES.OK_000, data, request.id);
    }
  );

  fastify.post(
    "/admin/providers/:providerCode/price-subscriptions",
    {
      schema: {
        tags: ["providers"],
        summary: "Upsert price subscription",
        params: {
          type: "object",
          required: ["providerCode"],
          properties: { providerCode: { type: "string" } }
        },
        body: {
          type: "object",
          required: ["symbol", "channelType"],
          properties: {
            symbol: { type: "string" },
            channelType: { type: "string" },
            resolution: { type: "string" },
            enabled: { type: "boolean" }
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
      const data = await services.upsertPriceSubscription({
        providerCode: request.params.providerCode,
        ...request.body
      });
      return ok(CODES.OK_000, data, request.id);
    }
  );

  fastify.get(
    "/admin/providers/:providerCode/price-subscriptions",
    {
      schema: {
        tags: ["providers"],
        summary: "List price subscriptions",
        params: {
          type: "object",
          required: ["providerCode"],
          properties: { providerCode: { type: "string" } }
        },
        response: {
          200: {
            type: "object",
            required: ["reqId", "code", "data", "error"],
            properties: {
              reqId: { type: "string" },
              code: { type: "string" },
              data: { type: "array", items: { type: "object" } },
              error: { type: "null" }
            }
          }
        }
      }
    },
    async (request) => {
      const data = await services.listPriceSubscriptions({ providerCode: request.params.providerCode });
      return ok(CODES.OK_000, data, request.id);
    }
  );
};
