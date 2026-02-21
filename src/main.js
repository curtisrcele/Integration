import cluster from "node:cluster";
import { loadConfig } from "./shared/config/index.js";
import { createLogger } from "./shared/logging/logger.js";
import { startCluster } from "./bootstrap/cluster.js";
import { createShutdown } from "./bootstrap/shutdown.js";
import { createMariaDb } from "./infrastructure/mariadb/db.js";
import { createRedisClient } from "./infrastructure/redis/client.js";
import { createRateLimiter } from "./infrastructure/redis/rate-limiter.js";
import { createProviderRepository } from "./infrastructure/mariadb/repositories/provider-repository.js";
import { createProviderOperationRepository } from "./infrastructure/mariadb/repositories/provider-operation-repository.js";
import { createProviderCredentialsRepository } from "./infrastructure/mariadb/repositories/provider-credentials-repository.js";
import { createProviderRequestLogRepository } from "./infrastructure/mariadb/repositories/provider-request-log-repository.js";
import { createProviderRateUsageRepository } from "./infrastructure/mariadb/repositories/provider-rate-usage-repository.js";
import { createProviderRateLimitRepository } from "./infrastructure/mariadb/repositories/provider-rate-limit-repository.js";
import { createPriceRepository } from "./infrastructure/mariadb/repositories/price-repository.js";
import { createPriceSubscriptionRepository } from "./infrastructure/mariadb/repositories/price-subscription-repository.js";
import { createProviderRegistry } from "./infrastructure/providers/registry.js";
import { createNobitexProvider } from "./infrastructure/providers/nobitex/provider.js";
import { buildNobitexChannels } from "./infrastructure/providers/nobitex/channels.js";
import { createNobitexWsManager } from "./infrastructure/providers/nobitex/ws-manager.js";
import { createRestServer } from "./interfaces/rest/server.js";
import { createExecuteOperation } from "./application/use-cases/execute-operation.js";
import { createCallProviderEndpoint } from "./application/use-cases/call-provider-endpoint.js";
import { createUpsertProvider } from "./application/use-cases/upsert-provider.js";
import { createUpsertProviderOperation } from "./application/use-cases/upsert-provider-operation.js";
import { createUpsertProviderCredentials } from "./application/use-cases/upsert-provider-credentials.js";
import { createUpsertPriceSubscription } from "./application/use-cases/upsert-price-subscription.js";
import { createListProviders } from "./application/use-cases/list-providers.js";
import { createListProviderOperations } from "./application/use-cases/list-provider-operations.js";
import { createListProviderCredentials } from "./application/use-cases/list-provider-credentials.js";
import { createListPriceSubscriptions } from "./application/use-cases/list-price-subscriptions.js";
import { createGetLatestPrice } from "./application/use-cases/get-latest-price.js";
import { createRunReconciliation } from "./application/use-cases/run-reconciliation.js";
import { generateCode } from "./shared/security/otplib.js";

const config = loadConfig();
const logger = createLogger();
const otpCode = await generateCode();
console.log({otpCode});


const startWorker = async () => {
  const mariadb = createMariaDb({ mariadbUrl: config.mariadbUrl, logger });
  const redis = createRedisClient({ redisUrl: config.redisUrl, logger });

  const providerRepo = createProviderRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });
  const providerOperationRepo = createProviderOperationRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });
  const providerCredentialsRepo = createProviderCredentialsRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });
  const requestLogRepo = createProviderRequestLogRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });
  const rateUsageRepo = createProviderRateUsageRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });
  const rateLimitRepo = createProviderRateLimitRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });
  const priceRepo = createPriceRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });
  const priceSubscriptionRepo = createPriceSubscriptionRepository({
    db: mariadb.db,
    withQueryLog: mariadb.withQueryLog,
  });

  const rateLimiter = createRateLimiter({
    redis,
    rateLimitRepo,
    usageRepo: rateUsageRepo,
    logger,
  });

  const nobitexProvider = createNobitexProvider({
    baseUrl: config.nobitexBaseUrl,
    userAgent: config.nobitexUserAgent,
    defaultAuthMode: config.nobitexDefaultAuthMode,
    providerRepo,
    providerCredentialsRepo,
    logger,
  });

  const providerRegistry = createProviderRegistry({
    providers: [nobitexProvider],
  });

  const executeOperation = createExecuteOperation({
    providerRepo,
    providerOperationRepo,
    providerRegistry,
    rateLimiter,
    requestLogRepo,
    logger,
  });

  const services = {
    callProviderEndpoint: createCallProviderEndpoint({ executeOperation }),
    upsertProvider: createUpsertProvider({ providerRepo }),
    upsertProviderOperation: createUpsertProviderOperation({
      providerRepo,
      providerOperationRepo,
    }),
    upsertProviderCredentials: createUpsertProviderCredentials({
      providerRepo,
      providerCredentialsRepo,
    }),
    upsertPriceSubscription: createUpsertPriceSubscription({
      providerRepo,
      priceSubscriptionRepo,
    }),
    listProviders: createListProviders({ providerRepo }),
    listProviderOperations: createListProviderOperations({
      providerRepo,
      providerOperationRepo,
    }),
    listProviderCredentials: createListProviderCredentials({
      providerRepo,
      providerCredentialsRepo,
    }),
    listPriceSubscriptions: createListPriceSubscriptions({
      providerRepo,
      priceSubscriptionRepo,
    }),
    getLatestPrice: createGetLatestPrice({ priceRepo }),
  };

  services.runReconciliation = createRunReconciliation({
    requestLogRepo,
    executeOperation,
    batchSize: config.reconciliationBatchSize,
    logger,
  });

  const server = await createRestServer({ logger, config, services });
  await server.listen({ host: config.host, port: config.port });
  logger.info(
    { eventType: "job", op: "rest", outcome: "listening", port: config.port },
    "server listening",
  );
  logger.info(
    {
      eventType: "job",
      op: "rest",
      outcome: "worker_listening",
      workerId: cluster.worker?.id,
      port: config.port,
    },
    "worker listening",
  );

  let wsManager = null;
  if (config.wsEnabled && cluster.worker?.id === 1) {
    const provider = await providerRepo.getByCode("nobitex");
    if (provider) {
      const subs = await priceSubscriptionRepo.listByProvider(provider.id);
      const channels = buildNobitexChannels(subs);
      if (channels.length) {
        wsManager = createNobitexWsManager({
          wsUrl: config.nobitexWsUrl,
          logger,
          priceRepo,
          providerId: provider.id,
        });
        await wsManager.start({ channels });
      }
    }
  }

  const shutdown = createShutdown({ logger });
  shutdown.register(async () => {
    if (wsManager) await wsManager.stop();
    await server.close();
    await redis.quit();
    await mariadb.destroy();
  });

  const interval = setInterval(async () => {
    try {
      await services.runReconciliation();
    } catch (e) {
      logger.error(
        { eventType: "job", op: "reconcile", errCode: e?.code },
        "reconciliation failed",
      );
    }
  }, config.jobIntervalSeconds * 1000);
  interval.unref();
};

await startCluster({ workers: config.workers, startWorker, logger });
