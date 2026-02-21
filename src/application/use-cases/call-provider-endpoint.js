export const createCallProviderEndpoint = ({ executeOperation }) => {
  return async ({ operation, payload }) => {
    const res = await executeOperation({ operation, payload });
    return { provider: res.provider?.code, response: res.response, mapped: res.mapped };
  };
};
