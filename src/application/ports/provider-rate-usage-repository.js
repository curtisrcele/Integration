/**
 * @typedef {Object} ProviderRateUsageRepository
 * @property {(input: {id: string, providerId: string, operation: string, windowStart: Date, count: number, now: Date, trx?: any}) => Promise<void>} upsert
 * @property {(providerId: string, operation: string, windowStart: Date) => Promise<any|null>} get
 */

export const _ProviderRateUsageRepository = {};
