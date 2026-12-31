import { describe, it, expect, beforeAll, beforeEach, vi } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createTestDb } from "../test/testDb";
import { buildTestApp } from "../test/testApp";

const { pool } = createTestDb();
vi.mock("../db/pool", () => ({ pool, hasDb: true }));

let app: Express;
let clear: () => void;
beforeAll(async () => {
  const mod = await import("./marketplaceRouter");
  clear = mod._clearHomeFeedForTests;
  app = buildTestApp("/api/marketplace", mod.default);
  await pool.query(`INSERT INTO mkt_sellers (id, store_name, store_slug, status) VALUES ('s','Store','store','active')`);
  await pool.query(`INSERT INTO mkt_categories (id, name, slug, icon) VALUES ('c-big','Fashion','fashion','👗'), ('c-small','Pets','pets','🐾')`);
  const add = (cat: string, name: string, price: number, over: { images?: string; status?: string; stock?: number; was?: number } = {}) => pool.query(
    `INSERT INTO mkt_products (seller_id, category_id, name, slug, price, compare_at_price, currency, images, status, stock, brand, description)
     VALUES ('s',$1,$2,$3,$4,$5,'ZAR',$6,$7,$8,'B','A long description')`,
    [cat, name, name.toLowerCase().replace(/ /g, "-"), price, over.was ?? null, over.images ?? '["https://example.com/a.jpg"]', over.status ?? "active", over.stock ?? 5]);
  const names = ["Floral Summer Dress", "Linen Shirt Relaxed", "Denim Street Pants", "Fleece Hoodie Oversized", "Leather Biker Jacket", "Three Piece Suit"];
  for (let i = 0; i < 6; i++) await add("c-big", names[i], 100 + i * 100, { images: `["https://example.com/${i}.jpg"]` });
  await add("c-big", "Marked Down Coat", 300, { was: 500, images: '["https://example.com/coat.jpg"]' });
  await add("c-big", "No Photo Skirt", 100, { images: "[]" });
  await add("c-big", "Sold Out Skirt", 100, { stock: 0 });
  await add("c-big", "Hidden Skirt", 100, { status: "inactive" });
  await add("c-big", "Intimate Probiotic Gel", 100);
  await add("c-big", "Pet Grooming Glove", 100);
  await add("c-small", "Dog Lead", 90);
});
beforeEach(() => clear());

describe("GET /home-feed", () => {
  it("groups in-stock, photographed products by department and leaves out what doesn't belong in the window", async () => {
    const { body } = await request(app).get("/api/marketplace/home-feed").expect(200);
    expect(body.data.departments.map((d: { name: string }) => d.name)).toEqual(["Fashion"]); // Pets has too few to show
    const names = body.data.departments[0].products.map((p: { name: string }) => p.name);
    expect(names).toHaveLength(7);
    for (const hidden of ["No Photo Skirt", "Sold Out Skirt", "Hidden Skirt", "Intimate Probiotic Gel", "Pet Grooming Glove"]) expect(JSON.stringify(body)).not.toContain(hidden);
    expect(JSON.stringify(body)).not.toContain("A long description");
  });

  it("only calls something a price drop when it really was dearer, and keeps the low-price shelf honest", async () => {
    const { body } = await request(app).get("/api/marketplace/home-feed");
    expect(body.data.priceDrops.map((p: { name: string }) => p.name)).toEqual(["Marked Down Coat"]);
    expect(body.data.lowPrice.products.every((p: { price: number }) => p.price <= body.data.lowPrice.maxZar)).toBe(true);
    expect(body.data.explore.length + body.data.lowPrice.products.length).toBeGreaterThan(0);
  });
});
