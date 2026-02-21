/**
 * @typedef {Error & {code: string, meta: object, cause?: any, isOperational: boolean}} AppError
 */

/**
 * @param {string} code
 * @param {{meta?: object, cause?: any, isOperational?: boolean}} [opts]
 * @returns {AppError}
 */
export const createAppError = (code, opts = {}) => {
  const err = new Error(code);
  err.code = code;
  err.meta = opts.meta ?? {};
  if (opts.cause) err.cause = opts.cause;
  err.isOperational = opts.isOperational ?? true;
  return err;
};
