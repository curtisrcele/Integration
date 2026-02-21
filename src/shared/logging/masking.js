const REDACTED = "[REDACTED]";

const SENSITIVE_HEADER_KEYS = new Set(["cookie", "set-cookie", "x-api-key"]);

export const maskEmail = (email) => {
  if (!email || typeof email !== "string") return email;
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const maskedLocal = local.length <= 1 ? "*" : `${local[0]}***`;
  return `${maskedLocal}@${domain}`;
};

export const maskIp = (ip) => {
  if (!ip || typeof ip !== "string") return ip;
  const m = ip.match(/^([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\.[0-9]{1,3}$/);
  if (m) return `${m[1]}.0`;
  return ip;
};

export const maskHeaders = (headers) => {
  if (!headers || typeof headers !== "object") return headers;
  const out = {};
  for (const [k, v] of Object.entries(headers)) {
    const lk = k.toLowerCase();
    if (SENSITIVE_HEADER_KEYS.has(lk)) {
      out[k] = REDACTED;
    } else {
      out[k] = v;
    }
  }
  return out;
};

export const maskDbParams = (params) => {
  if (!Array.isArray(params)) return params;
  return params.map((p) => {
    if (p === null || p === undefined) return p;
    if (typeof p === "number" || typeof p === "bigint") return p;
    if (typeof p === "string") {
      if (p.length > 128) return `${p.slice(0, 16)}...${REDACTED}`;
      if (p.toLowerCase().includes("bearer ")) return REDACTED;
      if (p.includes("@")) return maskEmail(p);
      return p;
    }
    return REDACTED;
  });
};

export const maskObjectShallow = (obj) => {
  if (!obj || typeof obj !== "object") return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const lk = k.toLowerCase();
    if (
      lk.includes("password") ||
      lk.includes("secret") ||
      lk.includes("token") ||
      lk.includes("cookie")
    ) {
      out[k] = REDACTED;
    } else {
      out[k] = v;
    }
  }
  return out;
};
