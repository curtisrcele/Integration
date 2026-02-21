import { mapError } from "../../shared/errors/error-mapper.js";
import { ERROR_CATALOG } from "../../shared/errors/error-catalog.js";
import { CODES } from "../../shared/errors/error-codes.js";
import { EVENT_TYPES } from "../../shared/logging/log-shapes.js";
import { getContext } from "../../shared/tracing/context.js";

export const createErrorHandler = ({ fastify, logger, config }) => {
  return async (error, request, reply) => {
    const ctx = getContext();
    const reqId = ctx?.reqId ?? "no-trace";

    const appErr = mapError(error, { reqId });
    const entry = ERROR_CATALOG[appErr.code] ?? ERROR_CATALOG[CODES.INTERNAL_999];

    const logPayload = {
      eventType: EVENT_TYPES.ERROR,
      op: "rest",
      code: appErr.code,
      httpStatus: entry.httpStatus,
      route: request.routeOptions?.url,
      method: request.method
    };

    logger[entry.logLevel](
      { ...logPayload, meta: appErr.meta, causeCode: error?.code },
      "request failed"
    );

    const fields = appErr.meta?.fields;
    const responseBody = {
      reqId,
      code: appErr.code,
      data: null,
      error: {
        messageKey: entry.publicMessageKey,
        fields: Array.isArray(fields) ? fields : undefined,
        meta: sanitizeMeta(appErr.meta)
      }
    };

    fastify.log.error({ responseBody, error, reqId }, "Handled error details");

    if (config.environment === "development") {
      console.error("Error: ", error);
    }

    reply.status(entry.httpStatus).send(responseBody);
  };
};

const sanitizeMeta = (meta) => {
  if (!meta || typeof meta !== "object") return undefined;
  const out = { ...meta };
  delete out.stack;
  delete out.cause;
  return out;
};
