import assert from "node:assert/strict";
import test from "node:test";
import {
  buildFunderHistoricalChunks,
  fetchYearEndPrices,
  parseFunderHistoricalResponse,
  parseFunderPrice,
  parseTheMarkerHistorical,
  parseTheMarkerPrice,
} from "./stock-prices";
import type { StockDefinition } from "./types";

test("Funder chunks overlap from the first of the ending month", () => {
  assert.deepEqual(
    buildFunderHistoricalChunks("2024-12-18", "2026-01-01"),
    [
      { start: "2024-12-18", end: "2025-11-13" },
      { start: "2025-11-01", end: "2026-01-01" },
    ],
  );
});

test("parseFunderHistoricalResponse reads exact daily JSONP prices", () => {
  const payload =
    'mezumani({"x":[{"c":"2025-12-30","p":335.23},{"c":"2025-12-31","p":332.19}]})';

  assert.deepEqual(
    parseFunderHistoricalResponse(payload, "2025-12-31", "2025-12-31"),
    [{ date: "2025-12-31", price: 3.3219 }],
  );
});

test("year-end prices use the configured provider and exclude January quotes", async (t) => {
  const stock: StockDefinition = {
    symbol: "1234567",
    displayName: "Test ETF",
    source: "funder",
    currency: "ILS",
    label: "",
  };
  const fetchMock = t.mock.method(
    globalThis,
    "fetch",
    async (input: string) => {
      const url = new URL(input);
      assert.equal(url.hostname, "www.funder.co.il");
      if (url.searchParams.get("id") !== stock.symbol) {
        return new Response(null, { status: 503 });
      }
      return Response.json({
        x: [
          { c: "2025-12-31", p: 35130 },
          { c: "2026-01-01", p: 40000 },
        ],
      });
    },
  );

  const snapshot = await fetchYearEndPrices(2025, [
    stock,
    { ...stock, symbol: "1234568" },
  ]);

  assert.deepEqual(snapshot.prices, new Map([[stock.symbol, 351.3]]));
  assert.ok(
    fetchMock.mock.calls.every(
      ({ arguments: [url] }) =>
        new URL(String(url)).hostname === "www.funder.co.il",
    ),
  );
});

test("a December-only response cannot become the saved year-end baseline", async (t) => {
  const stock: StockDefinition = {
    symbol: "1234569",
    displayName: "Test ETF",
    source: "funder",
    currency: "USD",
    label: "",
  };
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2027-01-01T09:00:00Z") });
  let januaryPublished = false;
  t.mock.method(globalThis, "fetch", async (input: string) => {
    const url = new URL(input);
    if (url.hostname === "api.frankfurter.app") {
      return Response.json({
        rates: januaryPublished
          ? { "2026-12-30": { ILS: 3.4 }, "2027-01-04": { ILS: 3.5 } }
          : { "2026-12-29": { ILS: 3.3 } },
      });
    }
    assert.equal(url.hostname, "www.funder.co.il");
    return Response.json({
      x: januaryPublished
        ? [
            { c: "2026-12-31", p: 10500 },
            { c: "2027-01-04", p: 11000 },
          ]
        : [{ c: "2026-12-30", p: 10000 }],
    });
  });

  assert.deepEqual(await fetchYearEndPrices(2026, [stock]), {
    prices: new Map(),
    usdToIls: null,
  });

  januaryPublished = true;
  t.mock.timers.setTime(Date.parse("2027-01-05T09:00:00Z"));
  assert.deepEqual(await fetchYearEndPrices(2026, [stock]), {
    prices: new Map([[stock.symbol, 105]]),
    usdToIls: 3.4,
  });
});

test("parseTheMarkerPrice anchors the quote to the requested security", () => {
  const html = String.raw`
    "ROOT_QUERY.assetsList.0":{"value":5682}
    "ROOT_QUERY.assets({\"ids\":\"1159250\"}).0":{"name":"S&P 500","value":259300,"assetNumber":"1159250"}
  `;

  assert.equal(parseTheMarkerPrice(html, "1159250"), 2593);
  assert.equal(parseTheMarkerPrice(html, "9999999"), null);
});

test("parseFunderPrice reads the last-price panel", () => {
  const html = `
    <div>שער אחרון</div><div class="bg-grey1">שינוי</div>
    <div class="col bg-grey2">259,300</div>
  `;

  assert.equal(parseFunderPrice(html), 2593);
});

test("parseFunderPrice falls back to the latest graph point", () => {
  const html = `
    <script>var fundGraphData = {"x":[{"c":"2026-10-14","p":258300},{"c":"2026-10-15","p":259300}]};</script>
  `;

  assert.equal(parseFunderPrice(html), 2593);
});

test("parseTheMarkerHistorical converts agorot and keeps the last point per date", () => {
  const payload = {
    data: {
      graph: {
        dataSource: [
          { time: Date.parse("2026-10-15T21:00:00Z"), value: 16200 },
          { time: Date.parse("2026-10-16T08:00:00Z"), value: 16250 },
        ],
      },
    },
  };

  assert.deepEqual(
    parseTheMarkerHistorical(payload, "2026-10-01", "2026-10-31"),
    [{ date: "2026-10-16", price: 162.5 }],
  );
});
