import { performance } from "node:perf_hooks";
import { randomUUID } from "node:crypto";
import { customDate } from "../../shared/time/clock.js";
import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";
import { OPERATION_STATUS, PROVIDER_STATUS } from "../../domain/constants.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const withTimeout = async (promise, timeoutMs) => {
  if (!timeoutMs || timeoutMs <= 0) return await promise;
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error("provider_timeout");
      err.code = "PROVIDER_TIMEOUT";
      reject(err);
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};

const weightedPick = (items) => {
  const total = items.reduce((sum, i) => sum + Math.max(0, Number(i.weight ?? 1)), 0);
  const r = Math.random() * (total || items.length);
  let acc = 0;
  for (const item of items) {
    acc += Math.max(0, Number(item.weight ?? 1));
    if (r <= acc) return item;
  }
  return items[0];
};

const backoffDelay = (attempt) => {
  const base = 300;
  const max = 5000;
  const jitter = Math.random() * 100;
  return Math.min(max, base * Math.pow(2, attempt)) + jitter;
};

export const createExecuteOperation = ({
  providerRepo,
  providerOperationRepo,
  providerRegistry,
  rateLimiter,
  requestLogRepo,
  logger
}) => {
  return async ({ operation, payload }) => {
    const providers = await providerRepo.list();
    const ops = await providerOperationRepo.listByOperation(operation);

    const providerMap = new Map(providers.map((p) => [p.id, p]));
    const candidates = ops
      .map((op) => {
        const provider = providerMap.get(op.provider_id);
        if (!provider) return null;
        return {
          provider,
          op,
          weight: op.weight ?? provider.weight,
          priority: op.priority ?? provider.priority,
          maxRetry: op.max_retry ?? provider.max_retry,
          timeoutMs: op.timeout_ms ?? provider.timeout_ms,
          enabled: op.enabled && provider.status === PROVIDER_STATUS.ENABLED
        };
      })
      .filter((c) => c && c.enabled);

    if (!candidates.length) {
      throw createAppError(CODES.NOT_FOUND_404, { meta: { operation } });
    }

    const byPriority = new Map();
    for (const c of candidates) {
      const key = Number(c.priority ?? 0);
      if (!byPriority.has(key)) byPriority.set(key, []);
      byPriority.get(key).push(c);
    }

    const priorities = Array.from(byPriority.keys()).sort((a, b) => a - b);

    let lastError = null;

    for (const priority of priorities) {
      const pool = [...byPriority.get(priority)];
      while (pool.length) {
        const selected = weightedPick(pool);
        pool.splice(pool.indexOf(selected), 1);

        const providerService = providerRegistry.get(selected.provider.code);
        if (!providerService) {
          continue;
        }

        const maxRetry = Math.max(0, Number(selected.maxRetry ?? 0));
        for (let attempt = 0; attempt <= maxRetry; attempt += 1) {
          const started = performance.now();
          let response = null;
          let mapped = null;
          let status = OPERATION_STATUS.UNKNOWN;
          let errCode = null;
          let errMsg = null;
          try {
            if (rateLimiter) {
              await rateLimiter.checkAndIncrement({
                providerId: selected.provider.id,
                operation
              });
            }

            const res = await withTimeout(
              providerService.execute({ operation, payload, timeoutMs: selected.timeoutMs }),
              selected.timeoutMs
            );

            response = res?.raw ?? res;
            mapped = res?.mapped;
            status = res?.status ?? OPERATION_STATUS.SUCCESS;

            const duration = Math.round(performance.now() - started);
            await requestLogRepo.create({
              id: randomUUID(),
              providerId: selected.provider.id,
              operation,
              requestPayload: payload,
              responsePayload: response,
              mappedResult: mapped,
              status,
              retryCount: attempt,
              latencyMs: duration,
              errorCode: null,
              errorMessage: null,
              now: customDate()
            });

            if (status === OPERATION_STATUS.SUCCESS) {
              return { provider: selected.provider, response, mapped };
            }
          } catch (e) {
            lastError = e;
            errCode = e?.code ?? e?.response?.code ?? "PROVIDER_ERROR";
            errMsg = e?.message ?? "provider_error";
            const duration = Math.round(performance.now() - started);
            const failureStatus = e?.code === "PROVIDER_TIMEOUT" ? OPERATION_STATUS.UNKNOWN : OPERATION_STATUS.FAILED;

            await requestLogRepo.create({
              id: randomUUID(),
              providerId: selected.provider.id,
              operation,
              requestPayload: payload,
              responsePayload: e?.response ?? null,
              mappedResult: null,
              status: failureStatus,
              retryCount: attempt,
              latencyMs: duration,
              errorCode: errCode,
              errorMessage: errMsg,
              now: customDate()
            });

            logger.warn(
              { eventType: "provider", op: operation, provider: selected.provider.code, attempt, errCode },
              "provider attempt failed"
            );
          }

          if (attempt < maxRetry) {
            await sleep(backoffDelay(attempt));
          }
        }
      }
    }

    throw createAppError(CODES.INTERNAL_999, {
      meta: { operation, reason: "all_providers_failed", cause: lastError?.message }
    });
  };
};
