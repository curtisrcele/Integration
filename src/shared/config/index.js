import "dotenv/config";
import process from "node:process";

/**
 * @typedef {Object} ServiceConfig
 * @property {string} serviceName
 * @property {string} environment
 * @property {string} logDir
 * @property {string} host
 * @property {number} port
 * @property {string} docsRoutePrefix
 * @property {string} mariadbUrl
 * @property {string} redisUrl
 * @property {string} systemId
 * @property {number} workers
 * @property {number} jobIntervalSeconds
 * @property {number} reconciliationBatchSize
 * @property {string} nobitexBaseUrl
 * @property {string} nobitexWsUrl
 * @property {string} nobitexUserAgent
 * @property {string} nobitexDefaultAuthMode
 * @property {string} nobitex2FAsecurityCode
 * @property {boolean} wsEnabled
 */

const int = (v, d) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? n : d;
};

const bool = (v, d) => {
  if (v === undefined || v === null) return d;
  if (typeof v === "boolean") return v;
  const s = String(v).trim().toLowerCase();
  if (s === "true" || s === "1") return true;
  if (s === "false" || s === "0") return false;
  return d;
};

/** @returns {ServiceConfig} */
export const loadConfig = () => {
  const serviceName = process.env.SERVICE_NAME ?? "integration-service";
  const systemId = process.env.SYSTEM_ID ?? "SYSTEM_DEFAULT_ID";
  return {
    serviceName,
    logLevel: process.env.LOG_LEVEL ?? "info",
    logDir: process.env.LOG_DIR ?? "./logs",
    environment: process.env.NODE_ENV ?? "development",
    host: process.env.HOST ?? "0.0.0.0",
    port: int(process.env.PORT, 5001),
    docsRoutePrefix: process.env.DOCS_ROUTE_PREFIX ?? "/docs",
    mariadbUrl:
      process.env.MARIADB_URL ??
      "mysql://integration:integration@localhost:3306/integration",
    redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
    systemId,
    workers: int(process.env.WORKERS, 0),
    jobIntervalSeconds: int(process.env.JOB_INTERVAL_SECONDS, 60),
    reconciliationBatchSize: int(process.env.RECONCILIATION_BATCH_SIZE, 100),
    nobitexBaseUrl: process.env.NOBITEX_BASE_URL ?? "https://apiv2.nobitex.ir",
    nobitexWsUrl:
      process.env.NOBITEX_WS_URL ?? "wss://ws.nobitex.ir/connection/websocket",
    nobitexUserAgent: process.env.NOBITEX_USER_AGENT ?? "TraderBot/integration",
    nobitexDefaultAuthMode: process.env.NOBITEX_AUTH_MODE ?? "apiKey",
    nobitex2FAsecurityCode: process.env.NOBITEX_2_FA ?? undefined,
    wsEnabled: bool(process.env.WS_ENABLED, true)
  };
};
