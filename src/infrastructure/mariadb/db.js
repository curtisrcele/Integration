import knex from "knex";
import { performance } from "node:perf_hooks";

/**
 * @typedef {Object} MariaDbAdapter
 * @property {import('knex').Knex} db
 * @property {() => Promise<void>} destroy
 */

/**
 * @param {{ mariadbUrl: string, logger: any }} params
 * @returns {MariaDbAdapter}
 */
export const createMariaDb = ({ mariadbUrl, logger }) => {
  const u = new URL(mariadbUrl);

  const host = u.hostname;
  const port = u.port ? Number(u.port) : 3306;
  const database = u.pathname.replace(/^\//, "") || "";
  const user = decodeURIComponent(u.username || "");
  const password = decodeURIComponent(u.password || "");

  const poolMin = Number(u.searchParams.get("poolMin") ?? "0");
  const poolMax = Number(u.searchParams.get("poolMax") ?? "10");

  const connectTimeoutMs = Number(u.searchParams.get("connectTimeoutMs") ?? "5000");
  const acquireTimeoutMs = Number(u.searchParams.get("acquireTimeoutMs") ?? "5000");

  const db = knex({
    client: "mysql2",
    connection: {
      host,
      port,
      user,
      password,
      database,
      connectTimeout: connectTimeoutMs
    },
    pool: { min: poolMin, max: poolMax },
    acquireConnectionTimeout: acquireTimeoutMs
  });

  /**
   * @param {string} target
   * @param {'select'|'insert'|'update'|'delete'} operation
   * @param {{ sql: string, parameters?: any[] }} queryShape
   * @param {() => Promise<any>} fn
   */
  const withQueryLog = async (target, operation, queryShape, fn) => {
    const t0 = performance.now();

    try {
      const result = await fn();
      const durationMs = Math.round(performance.now() - t0);

      logger.info(
        {
          eventType: "db.query",
          op: "mariadb",
          dbKind: "mariadb",
          operation,
          target,
          queryShape: queryShape?.sql,
          paramsMasked: queryShape?.parameters
            ? queryShape.parameters.map(() => "[masked]")
            : undefined,
          durationMs
        },
        "db query"
      );

      return result;
    } catch (err) {
      const durationMs = Math.round(performance.now() - t0);

      logger.error(
        {
          eventType: "error",
          op: "mariadb",
          dbKind: "mariadb",
          operation,
          target,
          queryShape: queryShape?.sql,
          durationMs,
          errCode: err?.code,
          errName: err?.name
        },
        "db query failed"
      );

      throw err;
    }
  };

  db.on("query", (q) => {
    try {
      logger.info(
        {
          eventType: "db.query",
          op: "mariadb",
          dbKind: "mariadb",
          operation: (q?.method ?? "query").toLowerCase(),
          target: q?.table ?? undefined,
          queryShape: q?.sql ?? undefined,
          paramsMasked: Array.isArray(q?.bindings) ? q.bindings.map(() => "[masked]") : undefined
        },
        "db query"
      );
    } catch (_) {}
  });

  db.on("query-error", (err) => {
    try {
      logger.error(
        {
          eventType: "error",
          op: "mariadb",
          errCode: err?.code,
          errName: err?.name
        },
        "db query error"
      );
    } catch (_) {}
  });

  const destroy = async () => {
    await db.destroy();
  };

  return { db, withQueryLog, destroy };
};
