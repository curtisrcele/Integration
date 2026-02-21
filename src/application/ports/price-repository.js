/**
 * @typedef {Object} PriceRepository
 * @property {(input: {id: string, providerId: string, symbol: string, ts: Date, price?: string|null, bid?: string|null, ask?: string|null, lastTrade?: string|null, raw: any, now: Date, trx?: any}) => Promise<void>} create
 * @property {(symbol: string) => Promise<any|null>} getLatestBySymbol
 */

export const _PriceRepository = {};
