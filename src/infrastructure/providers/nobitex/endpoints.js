import { AUTH_MODES } from "../../../domain/constants.js";

export const NOBITEX_ENDPOINTS = Object.freeze({
  authLogin: { key: "authLogin", method: "POST", path: "/auth/login", authMode: AUTH_MODES.NONE },
  authLogout: { key: "authLogout", method: "POST", path: "/auth/logout", authMode: AUTH_MODES.TOKEN },
  authWsToken: { key: "authWsToken", method: "GET", path: "/auth/ws/token", authMode: AUTH_MODES.TOKEN },

  apikeysCreate: { key: "apikeysCreate", method: "POST", path: "/apikeys/create", authMode: AUTH_MODES.TOKEN },
  apikeysList: { key: "apikeysList", method: "GET", path: "/apikeys/list", authMode: AUTH_MODES.TOKEN },
  apikeysDelete: { key: "apikeysDelete", method: "POST", path: "/apikeys/delete/:publicKey", authMode: AUTH_MODES.TOKEN },
  apikeysUpdate: { key: "apikeysUpdate", method: "POST", path: "/apikeys/update/:publicKey", authMode: AUTH_MODES.TOKEN },

  orderbookV3: { key: "orderbookV3", method: "GET", path: "/v3/orderbook/:symbol", authMode: AUTH_MODES.NONE },
  depthV2: { key: "depthV2", method: "GET", path: "/v2/depth/:symbol", authMode: AUTH_MODES.NONE },
  optionsV2: { key: "optionsV2", method: "GET", path: "/v2/options", authMode: AUTH_MODES.NONE },
  marketStats: { key: "marketStats", method: "GET", path: "/market/stats", authMode: AUTH_MODES.NONE },
  marketUdfHistory: { key: "marketUdfHistory", method: "GET", path: "/market/udf/history", authMode: AUTH_MODES.NONE },

  marketOrdersAdd: { key: "marketOrdersAdd", method: "POST", path: "/market/orders/add", authMode: AUTH_MODES.API_KEY },
  marketOrdersBatchAdd: { key: "marketOrdersBatchAdd", method: "POST", path: "/market/orders/batch-add", authMode: AUTH_MODES.API_KEY },
  marketOrdersUpdateStatus: { key: "marketOrdersUpdateStatus", method: "POST", path: "/market/orders/update-status", authMode: AUTH_MODES.API_KEY },
  marketOrdersCancelOld: { key: "marketOrdersCancelOld", method: "POST", path: "/market/orders/cancel-old", authMode: AUTH_MODES.API_KEY },
  marketOrdersCancelBatch: { key: "marketOrdersCancelBatch", method: "POST", path: "/market/orders/cancel-batch", authMode: AUTH_MODES.API_KEY },
  marketOrdersStatus: { key: "marketOrdersStatus", method: "GET", path: "/market/orders/status", authMode: AUTH_MODES.API_KEY },
  marketOrdersList: { key: "marketOrdersList", method: "GET", path: "/market/orders/list", authMode: AUTH_MODES.API_KEY },
  marketTradesList: { key: "marketTradesList", method: "GET", path: "/market/trades/list", authMode: AUTH_MODES.API_KEY },

  marginOrdersAdd: { key: "marginOrdersAdd", method: "POST", path: "/margin/orders/add", authMode: AUTH_MODES.API_KEY },
  marginFeeRates: { key: "marginFeeRates", method: "GET", path: "/margin/fee-rates", authMode: AUTH_MODES.API_KEY },
  marginDelegationLimit: { key: "marginDelegationLimit", method: "GET", path: "/margin/delegation-limit", authMode: AUTH_MODES.API_KEY },
  marginDelegationLimitV2: { key: "marginDelegationLimitV2", method: "GET", path: "/margin/v2/delegation-limit", authMode: AUTH_MODES.API_KEY },
  marginMarketsList: { key: "marginMarketsList", method: "GET", path: "/margin/markets/list", authMode: AUTH_MODES.API_KEY },

  positionsList: { key: "positionsList", method: "GET", path: "/positions/list", authMode: AUTH_MODES.API_KEY },
  positionsActiveCount: { key: "positionsActiveCount", method: "GET", path: "/positions/active-count", authMode: AUTH_MODES.API_KEY },
  positionsStatus: { key: "positionsStatus", method: "GET", path: "/positions/:positionId/status", authMode: AUTH_MODES.API_KEY },
  positionsEditCollateralOptions: { key: "positionsEditCollateralOptions", method: "GET", path: "/positions/:positionId/edit-collateral/options", authMode: AUTH_MODES.API_KEY },
  positionsClose: { key: "positionsClose", method: "POST", path: "/positions/:positionId/close", authMode: AUTH_MODES.API_KEY },
  positionsEditCollateral: { key: "positionsEditCollateral", method: "POST", path: "/positions/:positionId/edit-collateral", authMode: AUTH_MODES.API_KEY },

  liquidityPoolsList: { key: "liquidityPoolsList", method: "GET", path: "/liquidity-pools/list", authMode: AUTH_MODES.API_KEY },

  usersPreferences: { key: "usersPreferences", method: "GET", path: "/users/preferences", authMode: AUTH_MODES.API_KEY },
  usersProfile: { key: "usersProfile", method: "GET", path: "/users/profile", authMode: AUTH_MODES.API_KEY },
  usersVerificationStatus: { key: "usersVerificationStatus", method: "GET", path: "/users/verification/status", authMode: AUTH_MODES.API_KEY },
  usersLimitations: { key: "usersLimitations", method: "GET", path: "/users/limitations", authMode: AUTH_MODES.API_KEY },
  usersLoginAttempts: { key: "usersLoginAttempts", method: "GET", path: "/users/login-attempts", authMode: AUTH_MODES.API_KEY },
  usersMarketsFavorite: { key: "usersMarketsFavorite", method: "POST", path: "/users/markets/favorite", authMode: AUTH_MODES.API_KEY },
  usersPaymentsIdsList: { key: "usersPaymentsIdsList", method: "GET", path: "/users/payments/ids-list", authMode: AUTH_MODES.API_KEY },
  usersTransactionsHistory: { key: "usersTransactionsHistory", method: "GET", path: "/users/transactions-history", authMode: AUTH_MODES.API_KEY },

  usersPortfolioLastWeekDailyProfit: { key: "usersPortfolioLastWeekDailyProfit", method: "GET", path: "/users/portfolio/last-week-daily-profit", authMode: AUTH_MODES.API_KEY },
  usersPortfolioLastWeekDailyTotalProfit: { key: "usersPortfolioLastWeekDailyTotalProfit", method: "GET", path: "/users/portfolio/last-week-daily-total-profit", authMode: AUTH_MODES.API_KEY },
  usersPortfolioLastMonthTotalProfit: { key: "usersPortfolioLastMonthTotalProfit", method: "GET", path: "/users/portfolio/last-month-total-profit", authMode: AUTH_MODES.API_KEY },
  usersPortfolioDailyTotalBalance: { key: "usersPortfolioDailyTotalBalance", method: "GET", path: "/users/portfolio/daily_total_balance", authMode: AUTH_MODES.API_KEY },

  usersWalletsList: { key: "usersWalletsList", method: "GET", path: "/users/wallets/list", authMode: AUTH_MODES.API_KEY },
  walletsV2: { key: "walletsV2", method: "GET", path: "/v2/wallets", authMode: AUTH_MODES.API_KEY },
  usersWalletsBalance: { key: "usersWalletsBalance", method: "GET", path: "/users/wallets/balance", authMode: AUTH_MODES.API_KEY },
  usersWalletsTransactionsList: { key: "usersWalletsTransactionsList", method: "GET", path: "/users/wallets/transactions/list", authMode: AUTH_MODES.API_KEY },
  usersWalletsDepositsList: { key: "usersWalletsDepositsList", method: "GET", path: "/users/wallets/deposits/list", authMode: AUTH_MODES.API_KEY },
  usersWalletsWithdrawsList: { key: "usersWalletsWithdrawsList", method: "GET", path: "/users/wallets/withdraws/list", authMode: AUTH_MODES.API_KEY },
  usersWalletsDepositBank: { key: "usersWalletsDepositBank", method: "GET", path: "/users/wallets/deposit/bank", authMode: AUTH_MODES.API_KEY },
  usersWalletsDepositShetab: { key: "usersWalletsDepositShetab", method: "GET", path: "/users/wallets/deposit/shetab", authMode: AUTH_MODES.API_KEY },
  usersWalletsGenerateAddress: { key: "usersWalletsGenerateAddress", method: "POST", path: "/users/wallets/generate-address", authMode: AUTH_MODES.API_KEY },
  usersWalletsWithdraw: { key: "usersWalletsWithdraw", method: "POST", path: "/users/wallets/withdraw", authMode: AUTH_MODES.API_KEY },
  usersWalletsWithdrawConfirm: { key: "usersWalletsWithdrawConfirm", method: "POST", path: "/users/wallets/withdraw-confirm", authMode: AUTH_MODES.API_KEY },
  usersWalletsWithdrawCancel: { key: "usersWalletsWithdrawCancel", method: "POST", path: "/users/wallets/withdraw-cancel", authMode: AUTH_MODES.API_KEY },
  usersWalletsConvert: { key: "usersWalletsConvert", method: "POST", path: "/users/wallets/convert", authMode: AUTH_MODES.API_KEY },

  withdrawsView: { key: "withdrawsView", method: "GET", path: "/withdraws/:withdrawId", authMode: AUTH_MODES.API_KEY },
  withdrawsUpdateStatus: { key: "withdrawsUpdateStatus", method: "POST", path: "/withdraws/:withdrawId/update-status", authMode: AUTH_MODES.API_KEY },

  cobankWithdraw: { key: "cobankWithdraw", method: "POST", path: "/cobank/withdraw", authMode: AUTH_MODES.API_KEY },
  cobankWithdrawView: { key: "cobankWithdrawView", method: "GET", path: "/cobank/withdraw/:id", authMode: AUTH_MODES.API_KEY },
  cobankWithdrawCancel: { key: "cobankWithdrawCancel", method: "POST", path: "/cobank/withdraw/:id/cancel", authMode: AUTH_MODES.API_KEY },

  walletsTransfer: { key: "walletsTransfer", method: "POST", path: "/wallets/transfer", authMode: AUTH_MODES.API_KEY },

  securityAntiPhishing: { key: "securityAntiPhishing", method: "POST", path: "/security/anti-phishing", authMode: AUTH_MODES.API_KEY },
  securityEmergencyCancelActivate: { key: "securityEmergencyCancelActivate", method: "POST", path: "/security/emergency-cancel/activate", authMode: AUTH_MODES.API_KEY },

  addressBookList: { key: "addressBookList", method: "GET", path: "/address_book", authMode: AUTH_MODES.API_KEY },
  addressBookDelete: { key: "addressBookDelete", method: "POST", path: "/address_book/:addressId/delete", authMode: AUTH_MODES.API_KEY },
  addressBookWhitelistActivate: { key: "addressBookWhitelistActivate", method: "POST", path: "/address_book/whitelist/activate", authMode: AUTH_MODES.API_KEY },
  addressBookWhitelistDeactivate: { key: "addressBookWhitelistDeactivate", method: "POST", path: "/address_book/whitelist/deactivate", authMode: AUTH_MODES.API_KEY },

  usersAccountsAdd: { key: "usersAccountsAdd", method: "POST", path: "/users/accounts-add", authMode: AUTH_MODES.API_KEY },
  usersCardsAdd: { key: "usersCardsAdd", method: "POST", path: "/users/cards-add", authMode: AUTH_MODES.API_KEY },

  usersReferralLinksAdd: { key: "usersReferralLinksAdd", method: "POST", path: "/users/referral/links-add", authMode: AUTH_MODES.API_KEY },
  usersReferralLinksList: { key: "usersReferralLinksList", method: "GET", path: "/users/referral/links-list", authMode: AUTH_MODES.API_KEY },
  usersReferralStatus: { key: "usersReferralStatus", method: "GET", path: "/users/referral/referral-status", authMode: AUTH_MODES.API_KEY },
  usersReferralSetReferrer: { key: "usersReferralSetReferrer", method: "POST", path: "/users/referral/set-referrer", authMode: AUTH_MODES.API_KEY }
});
