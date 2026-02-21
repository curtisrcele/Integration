export const createProviderOperationRepository = ({ db, withQueryLog }) => {
  const upsert = async ({ trx, id, providerId, operation, enabled, weight, priority, maxRetry, timeoutMs, rateLimit, rateWindowSec, now }) => {
    const conn = trx ?? db;
    const payload = {
      id,
      provider_id: providerId,
      operation,
      enabled: Boolean(enabled),
      weight,
      priority,
      max_retry: maxRetry,
      timeout_ms: timeoutMs,
      rate_limit: rateLimit,
      rate_window_sec: rateWindowSec,
      created_at: now,
      updated_at: now
    };

    const query = conn("provider_operations")
      .insert(payload)
      .onConflict(["provider_id", "operation"])
      .merge({
        enabled: payload.enabled,
        weight: payload.weight,
        priority: payload.priority,
        max_retry: payload.max_retry,
        timeout_ms: payload.timeout_ms,
        rate_limit: payload.rate_limit,
        rate_window_sec: payload.rate_window_sec,
        updated_at: payload.updated_at
      });

    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("provider_operations", "insert", q, () => query);
  };

  const listByProvider = async (providerId) => {
    const query = db("provider_operations").select("*").where({ provider_id: providerId });
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const rows = await withQueryLog("provider_operations", "select", q, async () => {
      const r = await query;
      return r ?? [];
    });
    return rows;
  };

  const listByOperation = async (operation) => {
    const query = db("provider_operations").select("*").where({ operation });
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const rows = await withQueryLog("provider_operations", "select", q, async () => {
      const r = await query;
      return r ?? [];
    });
    return rows;
  };

  return { upsert, listByProvider, listByOperation };
};
