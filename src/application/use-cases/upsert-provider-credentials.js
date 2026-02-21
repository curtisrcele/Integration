import { randomUUID } from "node:crypto";
import { customDate } from "../../shared/time/clock.js";
import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";

export const createUpsertProviderCredentials = ({ providerRepo, providerCredentialsRepo }) => {
  return async ({ providerCode, authType, publicKey, privateKey, token }) => {
    if (!providerCode || !authType) {
      throw createAppError(CODES.VALIDATION_400, { meta: { field: "providerCode/authType" } });
    }
    const provider = await providerRepo.getByCode(providerCode);
    if (!provider) throw createAppError(CODES.NOT_FOUND_404, { meta: { providerCode } });

    const now = customDate();
    await providerCredentialsRepo.upsert({
      id: randomUUID(),
      providerId: provider.id,
      authType,
      publicKey,
      privateKey,
      token,
      now
    });

    return { providerId: provider.id, authType };
  };
};
