import { randomUUID } from "node:crypto";
import { customDate } from "../../shared/time/clock.js";
import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";

export const createUpsertPriceSubscription = ({ providerRepo, priceSubscriptionRepo }) => {
  return async ({ providerCode, symbol, channelType, resolution, enabled }) => {
    if (!providerCode || !symbol || !channelType) {
      throw createAppError(CODES.VALIDATION_400, { meta: { field: "providerCode/symbol/channelType" } });
    }
    const provider = await providerRepo.getByCode(providerCode);
    if (!provider) throw createAppError(CODES.NOT_FOUND_404, { meta: { providerCode } });

    const now = customDate();
    await priceSubscriptionRepo.upsert({
      id: randomUUID(),
      providerId: provider.id,
      symbol,
      channelType,
      resolution,
      enabled: enabled ?? true,
      now
    });

    return { providerId: provider.id, symbol, channelType };
  };
};
