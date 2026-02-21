/**
 * @typedef {Object} ProviderRequestLogRepository
 * @property {(input: {id: string, providerId: string, operation: string, requestPayload: any, responsePayload: any, mappedResult: any, status: string, retryCount: number, latencyMs: number, errorCode?: string|null, errorMessage?: string|null, now: Date, trx?: any}) => Promise<void>} create
 * @property {(status: string, limit: number) => Promise<any[]>} listByStatus
 */

export const _ProviderRequestLogRepository = {};
