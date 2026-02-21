export const createProviderRateUsageRepository = ({ db, withQueryLog }) => {
  const upsert = async ({ id, providerId, operation, windowStart, count, now, trx }) => {
    const conn = trx ?? db;
    const payload = {
      id,
      provider_id: providerId,
      operation,
      window_start: windowStart,
      count,
      created_at: now,
      updated_at: now
    };

    const query = conn("provider_rate_usage")
      .insert(payload)
      .onConflict(["provider_id", "operation", "window_start"])
      .merge({ count: payload.count, updated_at: payload.updated_at });

    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("provider_rate_usage", "insert", q, () => query);
  };

  const get = async (providerId, operation, windowStart) => {
    const query = db("provider_rate_usage")
      .select("*")
      .where({ provider_id: providerId, operation, window_start: windowStart })
      .first();
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const row = await withQueryLog("provider_rate_usage", "select", q, async () => {
      const r = await query;
      return r ?? null;
    });
    return row;
  };

  return { upsert, get };
};
