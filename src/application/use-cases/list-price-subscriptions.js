import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";

export const createListPriceSubscriptions = ({ providerRepo, priceSubscriptionRepo }) => {
  return async ({ providerCode }) => {
    const provider = await providerRepo.getByCode(providerCode);
    if (!provider) throw createAppError(CODES.NOT_FOUND_404, { meta: { providerCode } });
    return await priceSubscriptionRepo.listByProvider(provider.id);
  };
};
