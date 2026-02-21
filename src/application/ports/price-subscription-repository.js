/**
 * @typedef {Object} PriceSubscriptionRepository
 * @property {(input: {id: string, providerId: string, symbol: string, channelType: string, resolution?: string|null, enabled: boolean, now: Date, trx?: any}) => Promise<void>} upsert
 * @property {(providerId: string) => Promise<any[]>} listByProvider
 */

export const _PriceSubscriptionRepository = {};
