import { AsyncLocalStorage } from "node:async_hooks";

/**
 * @typedef {Object} RequestContext
 * @property {string} reqId
 * @property {any} [principal]
 */

const als = new AsyncLocalStorage();

/** @param {RequestContext} ctx */
export const enterContext = (ctx) => {
  als.enterWith(ctx);
};

/** @returns {RequestContext | undefined} */
export const getContext = () => {
  return als.getStore();
};
