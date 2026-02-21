/**
 * @typedef {Object} ProviderService
 * @property {(input: {operation: string, payload: any, timeoutMs?: number}) => Promise<{status: string, raw: any, mapped?: any}>} execute
 * @property {(input: {symbols: string[]}) => Promise<void>} [startPriceStream]
 * @property {() => Promise<void>} [stopPriceStream]
 */

export const _ProviderService = {};
