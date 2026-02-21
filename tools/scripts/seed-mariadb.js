import "dotenv/config";
import process from "node:process";
import { randomUUID } from "node:crypto";
import { loadConfig } from "../../src/shared/config/index.js";
import { createLogger } from "../../src/shared/logging/logger.js";
import { createMariaDb } from "../../src/infrastructure/mariadb/db.js";
import { customDate } from "../../src/shared/time/clock.js";

const config = loadConfig();
const logger = createLogger();

const mariadb = createMariaDb({ mariadbUrl: config.mariadbUrl, logger });

(async () => {
  try {
    const now = customDate();
    const providerId = randomUUID();

    await mariadb.db.transaction(async (trx) => {
      await trx("providers").insert({
        id: providerId,
        code: "nobitex",
        name: "Nobitex",
        status: "ENABLED",
        weight: 100,
        priority: 0,
        max_retry: 1,
        timeout_ms: 8000,
        created_at: now,
        updated_at: now
      });

      await trx("provider_operations").insert({
        id: randomUUID(),
        provider_id: providerId,
        operation: "marketOrdersAdd",
        enabled: true,
        weight: 100,
        priority: 0,
        max_retry: 1,
        timeout_ms: 8000,
        rate_limit: 90,
        rate_window_sec: 60,
        created_at: now,
        updated_at: now
      });

      await trx("price_subscriptions").insert({
        id: randomUUID(),
        provider_id: providerId,
        symbol: process.env.DEFAULT_SYMBOL ?? "USDTIRT",
        channel_type: "ORDERBOOK",
        resolution: null,
        enabled: true,
        created_at: now,
        updated_at: now
      });
    });

    process.exitCode = 0;
  } catch (e) {
    logger.error(
      { eventType: "error", op: "seed", errCode: e?.code, errName: e?.name, message: e?.message },
      "seed failed"
    );
    process.exitCode = 1;
  } finally {
    await mariadb.destroy();
  }
})();
