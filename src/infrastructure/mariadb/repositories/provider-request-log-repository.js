export const createProviderRequestLogRepository = ({ db, withQueryLog }) => {
  const create = async ({ trx, id, providerId, operation, requestPayload, responsePayload, mappedResult, status, retryCount, latencyMs, errorCode, errorMessage, now }) => {
    const conn = trx ?? db;
    const query = conn("provider_request_logs").insert({
      id,
      provider_id: providerId,
      operation,
      request_payload: JSON.stringify(requestPayload ?? null),
      response_payload: responsePayload ? JSON.stringify(responsePayload) : null,
      mapped_result: mappedResult ? JSON.stringify(mappedResult) : null,
      status,
      retry_count: retryCount,
      latency_ms: latencyMs,
      error_code: errorCode ?? null,
      error_message: errorMessage ?? null,
      created_at: now,
      updated_at: now
    });
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("provider_request_logs", "insert", q, () => query);
  };

  const listByStatus = async (status, limit) => {
    const query = db("provider_request_logs")
      .select("*")
      .where({ status })
      .orderBy("created_at", "asc")
      .limit(limit);
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const rows = await withQueryLog("provider_request_logs", "select", q, async () => {
      const r = await query;
      return r ?? [];
    });
    return rows;
  };

  return { create, listByStatus };
};
