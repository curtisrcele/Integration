export const createListProviders = ({ providerRepo }) => {
  return async () => {
    const rows = await providerRepo.list();
    return rows;
  };
};
