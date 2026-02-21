export const createProviderRepository = ({ db, withQueryLog }) => {
  const create = async ({ trx, id, code, name, status, weight, priority, maxRetry, timeoutMs, rateLimit, rateWindowSec, now }) => {
    const conn = trx ?? db;
    const query = conn("providers").insert({
      id,
      code,
      name,
      status,
      weight,
      priority,
      max_retry: maxRetry,
      timeout_ms: timeoutMs,
      created_at: now,
      updated_at: now
    });
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("providers", "insert", q, () => query);
  };

  const update = async ({ trx, id, updates, now }) => {
    const conn = trx ?? db;
    const payload = { ...updates, updated_at: now };
    if (payload.maxRetry !== undefined) {
      payload.max_retry = payload.maxRetry;
      delete payload.maxRetry;
    }
    if (payload.timeoutMs !== undefined) {
      payload.timeout_ms = payload.timeoutMs;
      delete payload.timeoutMs;
    }
    const query = conn("providers").where({ id }).update(payload);
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("providers", "update", q, () => query);
  };

  const getByCode = async (code) => {
    const query = db("providers").select("*").where({ code }).first();
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const row = await withQueryLog("providers", "select", q, async () => {
      const r = await query;
      return r ?? null;
    });
    return row;
  };

  const getById = async (id) => {
    const query = db("providers").select("*").where({ id }).first();
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const row = await withQueryLog("providers", "select", q, async () => {
      const r = await query;
      return r ?? null;
    });
    return row;
  };

  const list = async () => {
    const query = db("providers").select("*").orderBy("priority", "asc");
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const rows = await withQueryLog("providers", "select", q, async () => {
      const r = await query;
      return r ?? [];
    });
    return rows;
  };

  return { create, update, getByCode, getById, list };
};
