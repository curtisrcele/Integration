import { randomUUID } from "node:crypto";
import { customDate } from "../../shared/time/clock.js";

const UNLOCK_LUA = `
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end
`;

export const createRedisLockManager = ({ redis, lockKeyPrefix, ttlMs, waitMs }) => {
  const tryLock = async (keyPart) => {
    const key = `${lockKeyPrefix}${keyPart}`;
    const token = randomUUID();
    const ok = await redis.client.set(key, token, "NX", "PX", ttlMs);
    if (ok === "OK") return { key, token };
    if (waitMs > 0) {
      const until = customDate().getTime() + waitMs;
      while (customDate().getTime() < until) {
        await new Promise((r) => setTimeout(r, 25));
        const ok2 = await redis.client.set(key, token, "NX", "PX", ttlMs);
        if (ok2 === "OK") return { key, token };
      }
    }
    return null;
  };

  const unlock = async (lock) => {
    if (!lock) return;
    await redis.client.eval(UNLOCK_LUA, 1, lock.key, lock.token);
  };

  return { tryLock, unlock };
};
