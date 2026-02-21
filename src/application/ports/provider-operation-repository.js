/**
 * @typedef {Object} ProviderOperationRepository
 * @property {(input: {id: string, providerId: string, operation: string, enabled: boolean, weight: number, priority: number, maxRetry: number, timeoutMs: number, rateLimit: number, rateWindowSec: number, now: Date, trx?: any}) => Promise<void>} upsert
 * @property {(providerId: string) => Promise<any[]>} listByProvider
 * @property {(operation: string) => Promise<any[]>} listByOperation
 */

export const _ProviderOperationRepository = {};
