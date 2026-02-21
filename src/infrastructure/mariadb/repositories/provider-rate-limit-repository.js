import { randomUUID } from "node:crypto";

export const createProviderRateLimitRepository = ({ db, withQueryLog }) => {
  const upsert = async ({ providerId, operation, rateLimit, rateWindowSec, now, trx }) => {
    const conn = trx ?? db;
    const payload = {
      id: randomUUID(),
      provider_id: providerId,
      operation,
      enabled: true,
      weight: 1,
      priority: 0,
      max_retry: 0,
      timeout_ms: 8000,
      rate_limit: rateLimit,
      rate_window_sec: rateWindowSec,
      created_at: now,
      updated_at: now
    };

    const query = conn("provider_operations")
      .insert(payload)
      .onConflict(["provider_id", "operation"])
      .merge({
        rate_limit: payload.rate_limit,
        rate_window_sec: payload.rate_window_sec,
        updated_at: payload.updated_at
      });

    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("provider_operations", "insert", q, () => query);
  };

  const get = async (providerId, operation) => {
    const query = db("provider_operations")
      .select(["rate_limit", "rate_window_sec", "provider_id", "operation"])
      .where({ provider_id: providerId, operation })
      .first();
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const row = await withQueryLog("provider_operations", "select", q, async () => {
      const r = await query;
      return r ?? null;
    });
    return row;
  };

  return { upsert, get };
};
