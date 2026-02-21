import { NOBITEX_ENDPOINTS } from "./endpoints.js";
import { buildPath } from "./utils.js";
import {
  mapNobitexOrderResponse,
  mapNobitexCancelResponse,
  mapNobitexOrderbook,
  mapNobitexTrades,
  mapNobitexCandle,
  mapNobitexWithdraw
} from "./mapper.js";

const MAP_BY_OPERATION = {
  marketOrdersAdd: mapNobitexOrderResponse,
  marketOrdersBatchAdd: mapNobitexOrderResponse,
  marketOrdersUpdateStatus: mapNobitexCancelResponse,
  marketOrdersCancelOld: mapNobitexCancelResponse,
  marketOrdersCancelBatch: mapNobitexCancelResponse,
  marketOrdersStatus: mapNobitexOrderResponse,
  orderbookV3: mapNobitexOrderbook,
  depthV2: mapNobitexOrderbook,
  marketTradesList: mapNobitexTrades,
  marketUdfHistory: mapNobitexCandle,
  usersWalletsWithdraw: mapNobitexWithdraw,
  usersWalletsWithdrawConfirm: mapNobitexWithdraw,
  usersWalletsWithdrawCancel: mapNobitexWithdraw,
  withdrawsView: mapNobitexWithdraw,
  withdrawsUpdateStatus: mapNobitexWithdraw,
  cobankWithdraw: mapNobitexWithdraw,
  cobankWithdrawView: mapNobitexWithdraw,
  cobankWithdrawCancel: mapNobitexWithdraw
};

export const createNobitexService = ({ client }) => {
  const execute = async ({ operation, payload }) => {
    const endpoint = NOBITEX_ENDPOINTS[operation];
    if (!endpoint) {
      const err = new Error("nobitex_unknown_operation");
      err.code = "NOBITEX_UNKNOWN_OPERATION";
      throw err;
    }

    const path = buildPath(endpoint.path, payload?.pathParams ?? {});
    const res = await client.request({
      method: endpoint.method,
      path,
      query: payload?.query,
      body: payload?.body,
      authMode: payload?.authMode ?? endpoint.authMode
    });

    const mapper = MAP_BY_OPERATION[operation];
    const mapped = mapper ? mapper(res, payload?.pathParams ?? {}) : undefined;

    return {
      status: mapped?.status ?? "UNKNOWN",
      raw: res,
      mapped
    };
  };

  return { execute };
};
