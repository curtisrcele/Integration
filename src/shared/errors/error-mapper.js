import { CODES } from "./error-codes.js";
import { createAppError } from "./typed-error.js";

const isAppError = (e) =>
  e && typeof e === "object" && typeof e.code === "string" && "isOperational" in e;

export const mapError = (err, meta = {}) => {
  if (isAppError(err)) {
    err.meta = { ...err.meta, ...meta };
    return err;
  }

  if (err && err.validation) {
    const fields = (err.validation ?? []).map((v) => ({
      field: v.instancePath || v.schemaPath,
      messageKey: "invalid"
    }));
    return createAppError(CODES.VALIDATION_400, {
      meta: { ...meta, fields },
      cause: err,
      isOperational: true
    });
  }

  if (err && err.statusCode === 429) {
    return createAppError(CODES.RATE_LIMIT_429, {
      meta,
      cause: err,
      isOperational: true
    });
  }

  if (err && (err.code?.startsWith("ER_") || err.code === "ECONNREFUSED")) {
    return createAppError(CODES.DB_500, {
      meta,
      cause: err,
      isOperational: true
    });
  }

  return createAppError(CODES.INTERNAL_999, { meta, cause: err, isOperational: false });
};
