import { Centrifuge } from "centrifuge";
import WebSocket from "ws";
import { customDate } from "../../../shared/time/clock.js";
import { randomUUID } from "node:crypto";

const parseData = (data) => {
  if (!data) return null;
  if (typeof data === "object") return data;
  try {
    return JSON.parse(data);
  } catch (_) {
    return null;
  }
};

const toPriceTick = (payload, symbol, channelType) => {
  if (!payload) return null;
  if (channelType === "ORDERBOOK") {
    const bestAsk = Array.isArray(payload.asks) && payload.asks.length ? payload.asks[0][0] : null;
    const bestBid = Array.isArray(payload.bids) && payload.bids.length ? payload.bids[0][0] : null;
    return {
      symbol,
      price: payload.lastTradePrice ?? bestAsk ?? bestBid,
      bid: bestBid,
      ask: bestAsk,
      lastTrade: payload.lastTradePrice ?? null,
      ts: payload.lastUpdate ? new Date(payload.lastUpdate) : customDate()
    };
  }

  if (channelType === "CANDLE") {
    const price = payload?.c ?? payload?.close ?? null;
    return {
      symbol,
      price,
      bid: null,
      ask: null,
      lastTrade: price,
      ts: payload?.t ? new Date(payload.t) : customDate()
    };
  }

  return null;
};

export const createNobitexWsManager = ({ wsUrl, logger, priceRepo, providerId }) => {
  let client = null;
  let subscriptions = [];

  const start = async ({ channels }) => {
    if (!channels?.length) return;
    subscriptions = channels;

    client = new Centrifuge(wsUrl, { websocket: WebSocket });

    client.on("connected", (ctx) => {
      logger.info({ eventType: "job", op: "ws", outcome: "connected", ctx }, "nobitex ws connected");
    });

    client.on("disconnected", (ctx) => {
      logger.warn({ eventType: "job", op: "ws", outcome: "disconnected", ctx }, "nobitex ws disconnected");
    });

    for (const sub of subscriptions) {
      const channel = sub.channel;
      const channelType = sub.channelType;
      const symbol = sub.symbol;
      const s = client.newSubscription(channel, sub.options ?? {});

      s.on("publication", async (ctx) => {
        const payload = parseData(ctx.data);
        const tick = toPriceTick(payload, symbol, channelType);
        if (!tick) return;
        try {
          await priceRepo.create({
            id: randomUUID(),
            providerId,
            symbol: tick.symbol,
            ts: tick.ts,
            price: tick.price,
            bid: tick.bid,
            ask: tick.ask,
            lastTrade: tick.lastTrade,
            raw: payload,
            now: customDate()
          });
        } catch (e) {
          logger.error({ eventType: "error", op: "ws", errCode: e?.code }, "price insert failed");
        }
      });

      s.on("subscribed", () => {
        logger.info({ eventType: "job", op: "ws", channel }, "subscribed channel");
      });

      s.on("error", (e) => {
        logger.error({ eventType: "error", op: "ws", channel, errCode: e?.code }, "subscription error");
      });

      s.subscribe();
    }

    client.connect();
  };

  const stop = async () => {
    try {
      if (client) client.disconnect();
    } catch (_) {}
  };

  return { start, stop };
};
