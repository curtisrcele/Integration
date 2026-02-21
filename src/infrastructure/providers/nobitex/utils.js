export const buildPath = (template, params = {}) => {
  let path = template;
  for (const [k, v] of Object.entries(params)) {
    path = path.replace(`:${k}`, encodeURIComponent(String(v)));
  }
  return path;
};

export const buildQuery = (query = {}) => {
  const entries = Object.entries(query).filter(([, v]) => v !== undefined && v !== null);
  if (!entries.length) return "";
  const q = entries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  return `?${q}`;
};

export const base64UrlToBuffer = (input) => {
  if (!input) return Buffer.alloc(0);
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return Buffer.from(padded, "base64");
};

export const stableJson = (value) => {
  if (value === undefined || value === null) return "";
  return JSON.stringify(value);
};
