import { randomUUID } from "node:crypto";
import { customDate } from "../../shared/time/clock.js";
import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";

export const createUpsertProvider = ({ providerRepo }) => {
  return async ({ code, name, status, weight, priority, maxRetry, timeoutMs }) => {
    if (!code || !name) throw createAppError(CODES.VALIDATION_400, { meta: { field: "code/name" } });
    const now = customDate();
    const existing = await providerRepo.getByCode(code);
    const resolvedStatus = status ?? "ENABLED";
    if (existing) {
      await providerRepo.update({
        id: existing.id,
        updates: { name, status: resolvedStatus, weight, priority, maxRetry, timeoutMs },
        now
      });
      return { id: existing.id, code };
    }

    const id = randomUUID();
    await providerRepo.create({
      id,
      code,
      name,
      status: resolvedStatus,
      weight,
      priority,
      maxRetry,
      timeoutMs,
      now
    });
    return { id, code };
  };
};
