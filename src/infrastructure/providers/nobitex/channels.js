import { CHANNEL_TYPES } from "../../../domain/constants.js";

export const buildNobitexChannels = (subscriptions) => {
  return (subscriptions ?? [])
    .filter((s) => s.enabled)
    .map((s) => {
      const symbol = String(s.symbol).toUpperCase();
      if (s.channel_type === CHANNEL_TYPES.CANDLE) {
        const resolution = s.resolution ?? "1";
        return {
          channel: `public:candle-${symbol}-${resolution}`,
          channelType: CHANNEL_TYPES.CANDLE,
          symbol,
          options: {}
        };
      }

      return {
        channel: `public:orderbook-${symbol}`,
        channelType: CHANNEL_TYPES.ORDERBOOK,
        symbol,
        options: { delta: "fossil" }
      };
    });
};
