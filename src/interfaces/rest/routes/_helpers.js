import { getContext } from "../../../shared/tracing/context.js";

export const ok = (code, data, reqIdOverride) => {
  const reqId = reqIdOverride ?? getContext()?.reqId ?? "no-trace";
  return { reqId, code, data, error: null };
};
