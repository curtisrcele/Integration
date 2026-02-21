/**
 * @typedef {Object} ProviderCredentialsRepository
 * @property {(input: {id: string, providerId: string, authType: string, publicKey?: string|null, privateKey?: string|null, token?: string|null, now: Date, trx?: any}) => Promise<void>} upsert
 * @property {(providerId: string) => Promise<any[]>} listByProvider
 */

export const _ProviderCredentialsRepository = {};
