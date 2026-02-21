import { randomUUID } from "node:crypto";
import { customDate } from "../../shared/time/clock.js";
import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";

export const createUpsertProviderOperation = ({ providerRepo, providerOperationRepo }) => {
  return async ({ providerCode, operation, enabled, weight, priority, maxRetry, timeoutMs, rateLimit, rateWindowSec }) => {
    if (!providerCode || !operation) {
      throw createAppError(CODES.VALIDATION_400, { meta: { field: "providerCode/operation" } });
    }
    const provider = await providerRepo.getByCode(providerCode);
    if (!provider) throw createAppError(CODES.NOT_FOUND_404, { meta: { providerCode } });

    const now = customDate();
    await providerOperationRepo.upsert({
      id: randomUUID(),
      providerId: provider.id,
      operation,
      enabled: enabled ?? true,
      weight: weight ?? provider.weight,
      priority: priority ?? provider.priority,
      maxRetry: maxRetry ?? provider.max_retry,
      timeoutMs: timeoutMs ?? provider.timeout_ms,
      rateLimit: rateLimit ?? 0,
      rateWindowSec: rateWindowSec ?? 60,
      now
    });

    return { providerId: provider.id, operation };
  };
};
