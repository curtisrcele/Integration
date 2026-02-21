import { CODES } from "./error-codes.js";

export const ERROR_CATALOG = Object.freeze({
  [CODES.OK_000]: {
    code: CODES.OK_000,
    httpStatus: 200,
    publicMessageKey: "ok",
    retryable: false,
    logLevel: "info",
    tags: ["success"]
  },
  [CODES.RESOURCE_CREATED_001]: {
    code: CODES.RESOURCE_CREATED_001,
    httpStatus: 201,
    publicMessageKey: "resource_created",
    retryable: false,
    logLevel: "info",
    tags: ["success"]
  },
  [CODES.VALIDATION_400]: {
    code: CODES.VALIDATION_400,
    httpStatus: 400,
    publicMessageKey: "validation_failed",
    retryable: false,
    logLevel: "info",
    tags: ["validation"]
  },
  [CODES.NOT_FOUND_404]: {
    code: CODES.NOT_FOUND_404,
    httpStatus: 404,
    publicMessageKey: "not_found",
    retryable: false,
    logLevel: "info",
    tags: ["not_found"]
  },
  [CODES.CONFLICT_409]: {
    code: CODES.CONFLICT_409,
    httpStatus: 409,
    publicMessageKey: "conflict",
    retryable: false,
    logLevel: "info",
    tags: ["conflict"]
  },
  [CODES.DOMAIN_400]: {
    code: CODES.DOMAIN_400,
    httpStatus: 400,
    publicMessageKey: "domain_rule_violation",
    retryable: false,
    logLevel: "info",
    tags: ["domain"]
  },
  [CODES.DB_500]: {
    code: CODES.DB_500,
    httpStatus: 500,
    publicMessageKey: "database_error",
    retryable: true,
    logLevel: "error",
    tags: ["db"]
  },
  [CODES.RATE_LIMIT_429]: {
    code: CODES.RATE_LIMIT_429,
    httpStatus: 429,
    publicMessageKey: "rate_limited",
    retryable: true,
    logLevel: "warn",
    tags: ["rate_limit"]
  },
  [CODES.INTERNAL_999]: {
    code: CODES.INTERNAL_999,
    httpStatus: 500,
    publicMessageKey: "internal_error",
    retryable: true,
    logLevel: "error",
    tags: ["internal"]
  }
});
