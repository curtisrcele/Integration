export const customDate = (...args) => {
  return new Date(...args);
};

/**
 * @param {import('knex').Knex | import('knex').Knex.Transaction} conn
 * @returns {Promise<Date>}
 */
export const getDbNow = async (conn) => {
  const result = await conn.raw("SELECT NOW(6) AS now");
  const rows = Array.isArray(result) ? result[0] : result;
  const row = Array.isArray(rows) ? rows[0] : rows;
  const value = row?.now ?? row?.NOW ?? row?.["NOW(6)"] ?? Object.values(row ?? {})[0];
  return customDate(value);
};
