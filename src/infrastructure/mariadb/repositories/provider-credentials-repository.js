export const createProviderCredentialsRepository = ({ db, withQueryLog }) => {
  const upsert = async ({ trx, id, providerId, authType, publicKey, privateKey, token, now }) => {
    const conn = trx ?? db;
    const payload = {
      id,
      provider_id: providerId,
      auth_type: authType,
      public_key: publicKey ?? null,
      private_key: privateKey ?? null,
      token: token ?? null,
      created_at: now,
      updated_at: now
    };

    const query = conn("provider_credentials")
      .insert(payload)
      .onConflict(["provider_id", "auth_type"])
      .merge({
        public_key: payload.public_key,
        private_key: payload.private_key,
        token: payload.token,
        updated_at: payload.updated_at
      });

    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    await withQueryLog("provider_credentials", "insert", q, () => query);
  };

  const listByProvider = async (providerId) => {
    const query = db("provider_credentials").select("*").where({ provider_id: providerId });
    const q = { sql: query.toSQL().sql, parameters: query.toSQL().bindings };
    const rows = await withQueryLog("provider_credentials", "select", q, async () => {
      const r = await query;
      return r ?? [];
    });
    return rows;
  };

  return { upsert, listByProvider };
};
