import { OPERATION_STATUS } from "../../../domain/constants.js";

const toStatus = (status) => {
  if (!status) return OPERATION_STATUS.UNKNOWN;
  const s = String(status).toLowerCase();
  if (s === "ok" || s === "success") return OPERATION_STATUS.SUCCESS;
  if (s === "failed" || s === "error") return OPERATION_STATUS.FAILED;
  return OPERATION_STATUS.UNKNOWN;
};

export const mapNobitexOrderResponse = (payload, fallback = {}) => {
  const status = toStatus(payload?.status);
  const order = payload?.order ?? payload?.result ?? payload;
  return {
    status,
    orderId: order?.id ?? order?.order ?? order?.orderId ?? null,
    symbol: order?.symbol ?? order?.market ?? fallback.symbol ?? null,
    side: order?.type ?? order?.side ?? fallback.side ?? null,
    price: order?.price ?? null,
    amount: order?.amount ?? order?.amountQty ?? null,
    filled: order?.filled ?? order?.matched ?? null,
    raw: payload
  };
};

export const mapNobitexCancelResponse = (payload, fallback = {}) => {
  return {
    status: toStatus(payload?.status),
    orderId: payload?.order ?? payload?.id ?? fallback.orderId ?? null,
    raw: payload
  };
};

export const mapNobitexOrderbook = (payload, symbol) => {
  return {
    status: toStatus(payload?.status),
    symbol,
    lastUpdate: payload?.lastUpdate ?? null,
    lastTradePrice: payload?.lastTradePrice ?? null,
    asks: payload?.asks ?? [],
    bids: payload?.bids ?? [],
    raw: payload
  };
};

export const mapNobitexTrades = (payload) => {
  return {
    status: toStatus(payload?.status),
    trades: payload?.trades ?? payload?.result ?? [],
    raw: payload
  };
};

export const mapNobitexCandle = (payload, symbol) => {
  return {
    status: toStatus(payload?.status),
    symbol,
    candle: payload?.candle ?? payload?.result ?? payload,
    raw: payload
  };
};

export const mapNobitexWithdraw = (payload) => {
  return {
    status: toStatus(payload?.status),
    withdraw: payload?.withdraw ?? payload?.result ?? payload,
    raw: payload
  };
};
