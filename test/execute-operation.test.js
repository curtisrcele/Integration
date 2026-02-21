import test from "node:test";
import assert from "node:assert/strict";
import { createExecuteOperation } from "../src/application/use-cases/execute-operation.js";

const fakeRepo = (rows) => ({ list: async () => rows });

test("executeOperation routes to provider and logs", async () => {
  const providerRepo = fakeRepo([
    { id: "p1", code: "nobitex", status: "ENABLED", weight: 1, priority: 0, max_retry: 0, timeout_ms: 1000 }
  ]);

  const providerOperationRepo = {
    listByOperation: async () => [
      { provider_id: "p1", operation: "marketOrdersAdd", enabled: true, weight: 1, priority: 0, max_retry: 0, timeout_ms: 1000 }
    ]
  };

  let logged = false;
  const requestLogRepo = { create: async () => { logged = true; } };

  const providerRegistry = {
    get: () => ({ execute: async () => ({ status: "SUCCESS", raw: { ok: true }, mapped: { id: 1 } }) })
  };

  const execute = createExecuteOperation({
    providerRepo,
    providerOperationRepo,
    providerRegistry,
    rateLimiter: null,
    requestLogRepo,
    logger: { warn: () => {}, info: () => {} }
  });

  const res = await execute({ operation: "marketOrdersAdd", payload: { body: { amount: "1" } } });
  assert.equal(res.provider.code, "nobitex");
  assert.equal(res.response.ok, true);
  assert.equal(res.mapped.id, 1);
  assert.equal(logged, true);
});
