import Fastify from "fastify";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { createErrorHandler } from "./error-handler.js";
import { generateReqId } from "../../shared/tracing/req-id.js";
import { registerProviderRoutes } from "./routes/providers.js";
import { registerOperationRoutes } from "./routes/operations.js";
import { registerPriceRoutes } from "./routes/prices.js";
import { registerJobRoutes } from "./routes/jobs.js";
import { TRACE_HEADER } from "../../shared/tracing/propagation.js";
import { enterContext } from "../../shared/tracing/context.js";
import {
  maskHeaders,
  maskIp,
  maskObjectShallow,
} from "../../shared/logging/masking.js";
import { EVENT_TYPES } from "../../shared/logging/log-shapes.js";

export const createRestServer = async ({ logger, config, services }) => {
  const fastify = Fastify({
    logger: {
      ...logger.options,
      stream: logger.destination,
    },
    pluginTimeout: 3000,
    bodyLimit: 10 * 1024 * 1024,
    genReqId: (req) => {
      const headerId = req.headers["x-request-id"];
      if (typeof headerId === "string" && headerId.trim())
        return headerId.trim();
      return generateReqId();
    },
  });

  fastify.setErrorHandler(createErrorHandler({ fastify, logger, config }));

  fastify.addHook("onRequest", async (request, reply) => {
    const incoming = request.headers[TRACE_HEADER];
    const reqId =
      typeof incoming === "string" && incoming.trim()
        ? incoming.trim()
        : (request.id ?? generateReqId());

    enterContext({ reqId });
    reply.header(TRACE_HEADER, reqId);

    request.__startTime = performance.now();
  });

  // Request body is available after parsing (preHandler)
  fastify.addHook("preHandler", async (request, _reply) => {
    let obj = null;
    try {
      const ct = (request.headers["content-type"] || "").toLowerCase();
      if (
        ct.includes("application/json") &&
        request.body &&
        typeof request.body === "object"
      ) {
        obj = maskObjectShallow(request.body || {});
      }
    } catch {
      // ignore logging errors
    }

    logger.info(
      {
        eventType: EVENT_TYPES.HTTP_REQUEST,
        op: "rest",
        route: request.routeOptions?.url,
        requestBody: obj || {},
        method: request.method,
        url: request.url,
        clientIp: maskIp(request.ip),
        userAgent: request.headers["user-agent"],
        headers: maskHeaders(request.headers),
      },
      "http request body",
    );
  });

  // Log response body if JSON. Use onSend to access the serialized payload.
  fastify.addHook("onSend", async (request, reply, payload) => {
    let obj = null;
    try {
      const ct = (reply.getHeader("content-type") || "").toLowerCase();
      if (ct.includes("application/json") && payload) {
        if (typeof payload === "string") {
          try {
            obj = JSON.parse(payload);
          } catch {
            obj = null;
          }
        } else if (typeof payload === "object") {
          obj = payload;
        }
      }
    } catch {
      // ignore parsing/logging errors
    }
    const masked = maskObjectShallow(obj || {});
    logger.info(
      {
        eventType: EVENT_TYPES.HTTP_RESPONSE,
        op: "rest",
        route: request.routeOptions?.url,
        statusCode: reply.statusCode,
        responseBody: masked,
      },
      "http response body",
    );

    return payload;
  });

  await fastify.register(async (app) => {
    await app.register(swagger, {
      mode: "dynamic",
      swagger: {
        info: { title: "integration-service", version: "1.0.0" },
        schemes: ["http"],
        consumes: ["application/json"],
        produces: ["application/json"],
      },
      exposeRoute: true,
    });

    const docsPrefix = config.docsRoutePrefix || "/docs";
    await app.register(swaggerUi, {
      routePrefix: docsPrefix,
      uiConfig: { docExpansion: "list", url: `${docsPrefix}/json` },
    });

    app.get(
      "/health",
      {
        schema: {
          tags: ["system"],
          response: {
            200: {
              type: "object",
              properties: { ok: { type: "boolean" } },
              required: ["ok"],
            },
          },
        },
      },
      async () => ({ ok: true }),
    );

    await registerProviderRoutes(app, { services, config });
    await registerOperationRoutes(app, { services, config });
    await registerPriceRoutes(app, { services, config });
    await registerJobRoutes(app, { services, config });
  });

  return fastify;
};
