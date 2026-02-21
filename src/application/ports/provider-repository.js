/**
 * @typedef {Object} ProviderRepository
 * @property {(input: {id: string, code: string, name: string, status: string, weight: number, priority: number, maxRetry: number, timeoutMs: number, rateLimit: number, rateWindowSec: number, now: Date, trx?: any}) => Promise<void>} create
 * @property {(input: {id: string, updates: object, now: Date, trx?: any}) => Promise<void>} update
 * @property {(code: string) => Promise<any|null>} getByCode
 * @property {(id: string) => Promise<any|null>} getById
 * @property {() => Promise<any[]>} list
 */

export const _ProviderRepository = {};
