import Redis from "ioredis";
import { maskDbParams } from "../../shared/logging/masking.js";
import { EVENT_TYPES } from "../../shared/logging/log-shapes.js";

export const createRedisClient = ({ redisUrl, logger }) => {
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true
  });

  client.on("error", (e) => {
    logger.error({ eventType: EVENT_TYPES.ERROR, op: "redis", errCode: e?.code }, "redis error");
  });

  const withLog = async (operation, target, params, fn) => {
    const started = performance.now();
    try {
      const res = await fn();
      const durationMs = Math.round(performance.now() - started);
      logger.info(
        {
          eventType: EVENT_TYPES.DB_QUERY,
          op: "redis",
          dbKind: "redis",
          operation,
          target,
          queryShape: operation,
          paramsMasked: maskDbParams(params),
          durationMs
        },
        "redis command"
      );
      return res;
    } catch (e) {
      const durationMs = Math.round(performance.now() - started);
      logger.error(
        {
          eventType: EVENT_TYPES.DB_QUERY,
          op: "redis",
          dbKind: "redis",
          operation,
          target,
          queryShape: operation,
          paramsMasked: maskDbParams(params),
          durationMs,
          errCode: e?.code
        },
        "redis command failed"
      );
      throw e;
    }
  };

  const quit = async () => {
    await client.quit();
  };

  return { client, quit, withLog };
};
