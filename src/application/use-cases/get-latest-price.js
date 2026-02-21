import { createAppError } from "../../shared/errors/typed-error.js";
import { CODES } from "../../shared/errors/error-codes.js";

export const createGetLatestPrice = ({ priceRepo }) => {
  return async ({ symbol }) => {
    if (!symbol) throw createAppError(CODES.VALIDATION_400, { meta: { field: "symbol" } });
    const row = await priceRepo.getLatestBySymbol(symbol);
    if (!row) throw createAppError(CODES.NOT_FOUND_404, { meta: { symbol } });
    return row;
  };
};
