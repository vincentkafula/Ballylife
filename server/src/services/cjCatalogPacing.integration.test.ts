import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import { createTestDb } from "../test/testDb";

// The production pacing, not the unlimited budget the other tests run with.
process.env.CJ_API_KEY = "test-cj-api-key";
process.env.CJ_MIN_REQUEST_INTERVAL_MS = "0";
process.env.CJ_CATALOG_POINTS_BUCKET = "3000";
process.env.CJ_CATALOG_POINTS_PER_MIN = "30";
process.env.CJ_INITIAL_SYNC_PAGES = "500";

const { pool } = createTestDb();
vi.mock("../db/pool", () => ({ pool, hasDb: true }));

const COST: Record<string, number> = { "/product/list": 50, "/product/query": 10, "/logistic/freightCalculate": 10 };
let catalog: typeof import("./cjCatalog");
let client: typeof import("./cjDropshippingClient");
let calls: Record<string, number>;
let reportPoints: boolean;
// A stand-in for CJ's own meter: total/1440 back per minute, 429 when empty.
let cj: { remaining: number; total: number; at: number; rejected: number };

const reply = (data: unknown, extra = {}) => ({ ok: true, status: 200, json: async () => ({ code: 200, result: true, message: "Success", data, ...extra }) });

beforeAll(async () => {
  catalog = await import("./cjCatalog");
  client = await import("./cjDropshippingClient");
  await pool.query(`INSERT INTO mkt_categories (id, name, slug, icon) VALUES ('cat-03','Home & Garden','home-garden','🏠')`);
  await pool.query(`INSERT INTO mkt_fx_rates (currency, rate_to_zar) VALUES ('USD', 18.5)`);
});

let day = 0;
beforeEach(async () => {
  // A later day each time: the client's clock must never run backwards.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(Date.UTC(2027, 0, 1 + 60 * day++, 6)) });
  await pool.query(`DELETE FROM mkt_products`);
  await pool.query(`DELETE FROM mkt_supplier_products`);
  await pool.query(`DELETE FROM cj_sync_jobs`);
  calls = {}; reportPoints = false;
  cj = { remaining: 50_000, total: 50_000, at: Date.now(), rejected: 0 };
  client._setCatalogPointsForTests(1500);
  vi.stubGlobal("fetch", vi.fn(async (input: unknown, init?: { body?: string }) => {
    const url = new URL(String(input));
    if (url.pathname.includes("getAccessToken")) { const far = new Date(Date.now() + 30 * 864e5).toISOString(); return reply({ accessToken: "t", accessTokenExpiryDate: far, refreshToken: "r", refreshTokenExpiryDate: far }); }
    const path = url.pathname.replace("/api2.0/v1", "");
    calls[path] = (calls[path] ?? 0) + 1;
    cj.remaining = Math.min(cj.total, cj.remaining + ((Date.now() - cj.at) / 60_000) * (cj.total / 1440)); cj.at = Date.now();
    if (cj.remaining < COST[path]) {
      cj.rejected++;
      return { ok: false, status: 429, json: async () => ({ code: 429, result: false, message: `Insufficient API points. Used today: 1, Remaining: 0, Required: ${COST[path]}.`, data: null }) };
    }
    cj.remaining -= COST[path];
    const extra = reportPoints ? { pointsInfo: { usedToday: 0, remaining: Math.floor(cj.remaining), total: cj.total } } : {};
    if (path === "/product/list") {
      const n = Number(url.searchParams.get("pageNum")), size = Number(url.searchParams.get("pageSize"));
      return reply({ pageNum: n, pageSize: size, total: 1_000_000, list: Array.from({ length: size }, (_, i) => ({ pid: `p${n}-${i}`, productNameEn: "Ceramic Mug", productImage: "https://cf.example.com/a.jpg", categoryName: "Kitchen", sellPrice: 3 })) }, extra);
    }
    if (path === "/product/query") {
      const pid = url.searchParams.get("pid")!;
      return reply({ pid, productNameEn: "Ceramic Mug", categoryName: "Kitchen", sellPrice: 3, productImageSet: ["https://cf.example.com/a.jpg"], variants: [{ vid: `v-${pid}`, variantKey: "", variantSellPrice: 3 }] }, extra);
    }
    void init;
    return reply([{ logisticName: "Line", logisticPrice: 5 }], extra);
  }));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

/** Runs the worker once a minute, as in production. Returns products listed. */
async function runMinutes(minutes: number) {
  const before = Number((await pool.query(`SELECT COUNT(*) AS n FROM mkt_products`)).rows[0].n);
  for (let i = 0; i < minutes; i++) { await catalog.runCatalogSyncTick(); vi.setSystemTime(Date.now() + 60_000); }
  return Number((await pool.query(`SELECT COUNT(*) AS n FROM mkt_products`)).rows[0].n) - before;
}

describe("Catalogue pacing", () => {
  it("keeps importing after the budget runs dry, instead of re-buying the same page for ever", async () => {
    await runMinutes(10); // spends the starting budget
    calls = {};
    const listed = await runMinutes(120);
    // 120 min x 30 points = 3600 points; a product costs 22.5 including its share of the list.
    expect(listed).toBeGreaterThan(135);
    expect(calls["/product/list"]).toBeLessThanOrEqual(Math.ceil(listed / 20) + 1); // no page bought twice
    expect(calls["/logistic/freightCalculate"]).toBeGreaterThanOrEqual(calls["/product/query"] - 1); // every product finished
  }, 120_000);

  it("spends what CJ says is really available, keeps the order reserve, and is never refused", async () => {
    reportPoints = true;
    cj.remaining = 9_000;
    const listed = await runMinutes(45); // (9000 - 2000 reserve + refill) / 22.5
    expect(listed).toBeGreaterThan(300);
    expect(cj.rejected).toBe(0);
    expect(cj.remaining).toBeGreaterThanOrEqual(1990); // left for orders
    expect(client.cjPointsStatus().total).toBe(50_000);
  }, 120_000);

  it("reuses a recent freight quote on refresh, and re-quotes an old one", async () => {
    client._setCatalogPointsForTests(1e9);
    await catalog.syncCjPage({ pageNum: 1, pageSize: 5 });
    const price = (await pool.query(`SELECT price FROM mkt_products LIMIT 1`)).rows[0].price;
    calls = {};
    await catalog.syncCjPage({ pageNum: 1, pageSize: 5 });
    expect(calls).toEqual({ "/product/list": 1, "/product/query": 5 });
    expect((await pool.query(`SELECT price FROM mkt_products LIMIT 1`)).rows[0].price).toEqual(price);
    vi.setSystemTime(Date.now() + 31 * 864e5);
    calls = {};
    await catalog.syncCjPage({ pageNum: 1, pageSize: 5 });
    expect(calls["/logistic/freightCalculate"]).toBe(5);
  }, 30_000);

  it("doesn't hammer CJ when it refuses for lack of points", async () => {
    cj.remaining = 0; cj.total = 1;
    await runMinutes(5);
    expect(cj.rejected).toBe(1); // no retries, then waits
  });
});
