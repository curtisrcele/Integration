/**
 * @typedef {Object} ProviderRateLimitRepository
 * @property {(input: {providerId: string, operation: string, rateLimit: number, rateWindowSec: number, now: Date, trx?: any}) => Promise<void>} upsert
 * @property {(providerId: string, operation: string) => Promise<any|null>} get
 */

export const _ProviderRateLimitRepository = {};
