import pino from 'pino';
import fs from 'node:fs';
import path from 'node:path';
import { getContext } from '../tracing/context.js';
import { customDate } from '../time/clock.js';
import { loadConfig } from '../config/index.js';

const pad2 = (n) => String(n).padStart(2, '0');
const hourKey = (d) =>
  `${d.getFullYear()}_${pad2(d.getMonth() + 1)}_${pad2(d.getDate())}_${pad2(
    d.getHours()
  )}`;

export const createRotatingStream = (dir) => {
  fs.mkdirSync(dir, { recursive: true });
  let currentKey = hourKey(customDate());
  let stream = fs.createWriteStream(path.join(dir, `${currentKey}.log`), {
    flags: 'a'
  });

  const rotateIfNeeded = () => {
    const key = hourKey(customDate());
    if (key === currentKey) return;
    currentKey = key;
    stream.end();
    stream = fs.createWriteStream(path.join(dir, `${currentKey}.log`), {
      flags: 'a'
    });
  };

  return {
    write(chunk) {
      rotateIfNeeded();
      return stream.write(chunk);
    },
    end() {
      stream.end();
    }
  };
};

const config = loadConfig();

export const createLogger = () => {
  const serviceName = config.serviceName;
  const environment = config.environment;
  const logDir = config.logDir;
  const destination = createRotatingStream(logDir ?? './logs');
  
  const loggerOptions = {
    level: process.env.LOG_LEVEL ?? 'info',
    base: {
      service: serviceName,
      environment: environment
    },
    redact: {
      paths: [
        'req.headers.cookie',
        '*.password',
        '*.secret',
        '*.token',
        '*.cookies'
      ],
      remove: false
    },
    mixin(prev) {
      const ctx = getContext();
      if (prev?.res) {
        return {}
      }

      return ctx?.reqId ? { reqId: ctx.reqId } : {};
    },
  }

  const logger = pino(loggerOptions, destination);

  const child = (bindings) => logger.child(bindings);

  return {
    raw: logger,
    options: loggerOptions,
    destination,
    child,
    fatal: (obj, msg) => logger.fatal(obj ?? {}, msg),
    trace: (obj, msg) => logger.trace(obj ?? {}, msg),
    info: (obj, msg) => logger.info(obj ?? {}, msg),
    warn: (obj, msg) => logger.warn(obj ?? {}, msg),
    error: (obj, msg) => logger.error(obj ?? {}, msg),
    debug: (obj, msg) => logger.debug(obj ?? {}, msg),
  };
};
