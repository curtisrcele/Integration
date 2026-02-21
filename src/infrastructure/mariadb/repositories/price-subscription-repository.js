export const createPriceSubscriptionRepository = ({ db, withQueryLog }) => {
  const upsert = async ({ trx, id, providerId, symbol, channelType, resolution, enabled, now }) => {
    const conn = trx ?? db;
    const payload = {
      id,
      provider_id: providerId,
      symbol,
      channel_type: channelType,
      resolution: resolution ?? null,
      enabled: Boolean(enabled),
      created_at: now,
      updated_at: now
    };

    const query = conn("price_subscriptions")
      .insert(payload)
      .onConflict(["provider_id", "symbol", "channel_type", "resolution"])
      .merge({
        enabled: payload.enabled,
        updated_at: payload.updated_at
      });

    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("price_subscriptions", "insert", q, () => query);
  };

  const listByProvider = async (providerId) => {
    const query = db("price_subscriptions").select("*").where({ provider_id: providerId });
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const rows = await withQueryLog("price_subscriptions", "select", q, async () => {
      const r = await query;
      return r ?? [];
    });
    return rows;
  };

  return { upsert, listByProvider };
};
