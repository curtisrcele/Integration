import "dotenv/config";
import process from "node:process";
import mysql from "mysql2/promise";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../../src/shared/config/index.js";
import { createLogger } from "../../src/shared/logging/logger.js";
import { createMariaDb } from "../../src/infrastructure/mariadb/db.js";

const config = loadConfig();
const logger = createLogger();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(__dirname, "../../src/infrastructure/mariadb/migrations");

const direction = process.argv[2] ?? "up";

const ensureDatabaseExists = async (mariadbUrl) => {
  const u = new URL(mariadbUrl);
  const dbName = u.pathname.replace(/^\//, "");
  const conn = await mysql.createConnection({
    host: u.hostname,
    port: u.port ? Number(u.port) : 3306,
    user: decodeURIComponent(u.username || ""),
    password: decodeURIComponent(u.password || "")
  });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await conn.end();
};

(async () => {
  let mariadb;
  try {
    await ensureDatabaseExists(config.mariadbUrl);

    mariadb = createMariaDb({ mariadbUrl: config.mariadbUrl, logger });

    if (direction === "down") {
      await mariadb.db.migrate.rollback({ directory: migrationsDir });
    } else {
      await mariadb.db.migrate.latest({ directory: migrationsDir });
    }

    process.exitCode = 0;
  } catch (e) {
    logger.error(
      { eventType: "error", op: "migrate", errCode: e?.code, errName: e?.name, message: e?.message },
      "migration failed"
    );
    process.exitCode = 1;
  } finally {
    if (mariadb) await mariadb.destroy();
  }
})();
