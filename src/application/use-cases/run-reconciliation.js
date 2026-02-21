const parseJson = (value) => {
  if (!value || typeof value !== "string") return null;
  try {
    return JSON.parse(value);
  } catch (_) {
    return null;
  }
};

export const createRunReconciliation = ({ requestLogRepo, executeOperation, batchSize, logger }) => {
  return async () => {
    const logs = await requestLogRepo.listByStatus("UNKNOWN", batchSize);
    let processed = 0;

    for (const log of logs) {
      const payload = parseJson(log.request_payload) ?? {};
      const body = payload.body ?? {};
      const orderId = body.order ?? body.orderId ?? body.id ?? null;
      const clientOrderId = body.clientOrderId ?? null;

      if (!orderId && !clientOrderId) {
        continue;
      }

      try {
        await executeOperation({
          operation: "marketOrdersStatus",
          payload: {
            body: {
              order: orderId ?? undefined,
              clientOrderId: clientOrderId ?? undefined
            }
          }
        });
        processed += 1;
      } catch (e) {
        logger.warn({ eventType: "job", op: "reconcile", errCode: e?.code }, "reconcile failed");
      }
    }

    return { processed, total: logs.length };
  };
};
