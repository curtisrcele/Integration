export const createPriceRepository = ({ db, withQueryLog }) => {
  const create = async ({ trx, id, providerId, symbol, ts, price, bid, ask, lastTrade, raw, now }) => {
    const conn = trx ?? db;
    const query = conn("price_ticks").insert({
      id,
      provider_id: providerId,
      symbol,
      ts,
      price: price ?? null,
      bid: bid ?? null,
      ask: ask ?? null,
      last_trade: lastTrade ?? null,
      raw: raw ? JSON.stringify(raw) : null,
      created_at: now
    });
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("price_ticks", "insert", q, () => query);
  };

  const getLatestBySymbol = async (symbol) => {
    const query = db("price_ticks")
      .select("*")
      .where({ symbol })
      .orderBy("ts", "desc")
      .first();
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const row = await withQueryLog("price_ticks", "select", q, async () => {
      const r = await query;
      return r ?? null;
    });
    return row;
  };

  return { create, getLatestBySymbol };
};
