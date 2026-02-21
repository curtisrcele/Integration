import { createNobitexClient } from "./client.js";
import { createNobitexService } from "./service.js";
import { AUTH_MODES } from "../../../domain/constants.js";
import { NOBITEX_ENDPOINTS } from "./endpoints.js";

const normalizeAuthType = (authMode) => {
  if (authMode === AUTH_MODES.API_KEY) return "API_KEY";
  if (authMode === AUTH_MODES.TOKEN) return "TOKEN";
  return null;
};

export const createNobitexProvider = ({
  baseUrl,
  userAgent,
  defaultAuthMode,
  providerRepo,
  providerCredentialsRepo,
  logger
}) => {
  const execute = async ({ operation, payload, timeoutMs }) => {
    const provider = await providerRepo.getByCode("nobitex");
    if (!provider) {
      const err = new Error("provider_not_found");
      err.code = "PROVIDER_NOT_FOUND";
      throw err;
    }

    const endpoint = NOBITEX_ENDPOINTS[operation];
    const authMode = payload?.authMode ?? endpoint?.authMode ?? defaultAuthMode;
    const authType = normalizeAuthType(authMode);
    let creds = null;

    if (authType) {
      const list = await providerCredentialsRepo.listByProvider(provider.id);
      creds = list.find((c) => c.auth_type === authType);
    }

    const client = createNobitexClient({
      baseUrl,
      publicKey: creds?.public_key ?? "",
      privateKey: creds?.private_key ?? "",
      token: creds?.token ?? "",
      userAgent,
      logger,
      defaultAuthMode: authMode
    });

    const service = createNobitexService({ client });
    return await service.execute({ operation, payload, timeoutMs });
  };

  return { code: "nobitex", execute };
};
