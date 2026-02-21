import { customDate } from "../../shared/time/clock.js";
import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";

const windowKey = (providerId, operation, windowStartMs) =>
  `rate:${providerId}:${operation}:${windowStartMs}`;

export const createRateLimiter = ({ redis, rateLimitRepo, usageRepo, logger }) => {
  const checkAndIncrement = async ({ providerId, operation }) => {
    const rule = await rateLimitRepo.get(providerId, operation);
    const limit = Number(rule?.rate_limit ?? 0);
    const windowSec = Number(rule?.rate_window_sec ?? 60);
    if (!limit || limit <= 0) return { count: 0, windowSec };

    const now = customDate();
    const windowStartMs = Math.floor(now.getTime() / (windowSec * 1000)) * windowSec * 1000;
    const key = windowKey(providerId, operation, windowStartMs);

    const count = await redis.withLog("incr", key, [key], async () => {
      return await redis.client.incr(key);
    });

    if (count === 1) {
      await redis.withLog("expire", key, [key, windowSec], async () => {
        return await redis.client.expire(key, windowSec);
      });
    }

    if (usageRepo) {
      try {
        await usageRepo.upsert({
          id: `${providerId}:${operation}:${windowStartMs}`,
          providerId,
          operation,
          windowStart: new Date(windowStartMs),
          count,
          now
        });
      } catch (e) {
        logger.warn({ eventType: "error", op: "rate_usage", errCode: e?.code }, "rate usage update failed");
      }
    }

    if (count > limit) {
      throw createAppError(CODES.RATE_LIMIT_429, {
        meta: { providerId, operation, limit, windowSec }
      });
    }

    return { count, windowSec };
  };

  return { checkAndIncrement };
};
