export const createProviderRegistry = ({ providers }) => {
  const map = new Map();
  for (const p of providers ?? []) {
    map.set(p.code, p);
  }

  const get = (providerCode) => map.get(providerCode);
  const list = () => Array.from(map.values());

  return { get, list };
};
