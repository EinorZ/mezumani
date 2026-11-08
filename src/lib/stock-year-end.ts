import {
  appendStockYearEndPrices,
  getStockYearEndPrices,
} from "./google-sheets";
import { fetchYearEndPrices } from "./stock-prices";
import { transactionDateToISO } from "./stock-utils";
import type {
  StockDefinition,
  StockTransaction,
  StockYearEndPrices,
} from "./types";

export async function loadYearEndPrices(
  year: number,
  stocks: StockDefinition[],
  transactions: StockTransaction[],
): Promise<StockYearEndPrices> {
  const closingDate = `${year}-12-31`;
  const positions = new Map<string, Map<string, number>>();
  for (const tx of transactions) {
    const date = transactionDateToISO(tx.date);
    if (!date || date > closingDate) continue;
    const byTerm = positions.get(tx.symbol) ?? new Map<string, number>();
    const delta = tx.type === "קניה" ? tx.quantity : -tx.quantity;
    byTerm.set(tx.term, (byTerm.get(tx.term) ?? 0) + delta);
    positions.set(tx.symbol, byTerm);
  }

  const heldStocks = stocks.filter(
    (stock) =>
      stock.source !== "manual" &&
      [...(positions.get(stock.symbol)?.values() ?? [])].some(
        (shares) => shares > 0,
      ),
  );
  if (heldStocks.length === 0) return { prices: new Map(), usdToIls: null };

  const saved = await getStockYearEndPrices(year);
  const toFetch = heldStocks.filter((stock) => !saved.prices.has(stock.symbol));
  const usdStock = heldStocks.find((stock) => stock.currency === "USD");
  const needsFx = saved.usdToIls === null && usdStock !== undefined;
  if (needsFx && !toFetch.some((stock) => stock.currency === "USD")) {
    // The historical API fetches FX when the request includes a USD quote.
    toFetch.push(usdStock);
  }
  if (toFetch.length === 0) return saved;
  const { prices, usdToIls: fetchedUsdToIls } = await fetchYearEndPrices(
    year,
    toFetch,
  );
  for (const symbol of prices.keys()) {
    if (saved.prices.has(symbol)) prices.delete(symbol);
  }
  const usdToIls = needsFx ? fetchedUsdToIls : null;
  if (prices.size === 0 && usdToIls === null) return saved;

  await appendStockYearEndPrices(year, { prices, usdToIls });
  return getStockYearEndPrices(year);
}
