import nacl from "tweetnacl";
import { AUTH_MODES } from "../../../domain/constants.js";
import { base64UrlToBuffer, buildQuery, stableJson } from "./utils.js";

const toUint8 = (buf) => new Uint8Array(buf);

const signPayload = ({ timestamp, method, url, body, privateKey }) => {
  const msg = `${timestamp}${method}${url}${body}`;
  const keyBytes = toUint8(base64UrlToBuffer(privateKey));
  const sig = nacl.sign.detached(toUint8(Buffer.from(msg)), keyBytes);
  return Buffer.from(sig).toString("base64");
};

export const createNobitexClient = ({ baseUrl, publicKey, privateKey, token, userAgent, logger, defaultAuthMode }) => {
  const request = async ({ method, path, query, body, authMode }) => {
    const resolvedMethod = method.toUpperCase();
    const queryStr = buildQuery(query);
    const urlPath = `${path}${queryStr}`;
    const url = `${baseUrl}${urlPath}`;
    const bodyRaw = body ? stableJson(body) : "";

    const headers = {
      "Content-Type": "application/json",
      "User-Agent": userAgent
    };

    const mode = authMode ?? defaultAuthMode ?? AUTH_MODES.API_KEY;
    if (mode === AUTH_MODES.API_KEY) {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const signature = signPayload({
        timestamp,
        method: resolvedMethod,
        url: urlPath,
        body: bodyRaw,
        privateKey
      });
      headers["Nobitex-Key"] = publicKey;
      headers["Nobitex-Timestamp"] = timestamp;
      headers["Nobitex-Signature"] = signature;
    } else if (mode === AUTH_MODES.TOKEN) {
      headers.Authorization = `Token ${token}`;
    }

    const res = await fetch(url, {
      method: resolvedMethod,
      headers,
      body: ["GET", "HEAD"].includes(resolvedMethod) ? undefined : bodyRaw
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      logger.warn({ eventType: "provider", op: "nobitex", errCode: e?.code }, "non-json response");
    }

    if (!res.ok) {
      const err = new Error("nobitex_request_failed");
      err.statusCode = res.status;
      err.response = data ?? text;
      throw err;
    }

    return data ?? text;
  };

  return { request };
};
