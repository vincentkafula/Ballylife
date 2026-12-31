import { readFileSync } from "fs";
import { join } from "path";
import { describe, it, expect } from "vitest";
import { chooseHomePicks, kindOf, NOT_ON_HOME, type Candidate } from "./homePicks";

// Names as they stood in the live catalogue on 31 December 2026.
const FASHION = "Fashion - Clothing", PETS = "Pet Products", SPORTS = "Sports & Fitness";
let n = 0;
const item = (name: string, categoryId: string, over: Partial<Candidate> = {}): Candidate => {
  n++; return { id: `p${n}`, name, categoryId, price: 100 + n, compareAt: null, featured: false, sold: 0, createdAt: n, photo: `https://e.com/${n}.jpg`, ...over };
};

describe("what may be in the shop window", () => {
  it.each(["Male Exercise Training Device", "Transparent Silicone Invisible Bra Straps Non-Slip Chain Design Adjustable Shoulder",
    "Adjustable Gun Cleaning Vise With Dual Supports Protective Pads And Accessory Trays", "Brass Catcher Mesh Bag With Hook And Loop Strap And Bottom Zipper For Spent Casing",
    "4pcs Carbon Fiber ILF Recurve Bow Limbs For Target Archery Limbs Only", "Duck Call Whistle With Wood Grain Finish For Outdoor Waterfowl Hunting",
    "High-elastic Latex Rubber Bands For Assistive Accessories And Shooting Equipment", "Sexy And Stylish One-piece Swimsuit", "Long Sleeve Lace See-through Dress", "Teeth Care Set 30ml-Box Halloween Vampire Makeup Dress Up Dentures Gum Teeth Props", "12pcs 6.2mm Insert Arrow Nocks Plastic Replacement Nocks",
  ])("keeps out: %s", name => expect(NOT_ON_HOME.test(name)).toBe(true));
  it.each(["Massage Gun Deep Tissue", "Kids Water Gun Summer Toy", "Handheld Hot Glue Gun", "Bow Tie Collar Dress", "Brass Table Lamp", "Bracelet With Zircon", "Male Lead Cable Adapter", "Vintage Brazil Football Shirt",
  ])("lets in: %s", name => expect(NOT_ON_HOME.test(name)).toBe(false));
  it("is the same list on the website", () => {
    const web = readFileSync(join(__dirname, "../../../src/components/HomeShowcase.tsx"), "utf8");
    expect(web).toContain(`NOT_ON_HOME = ${NOT_ON_HOME};`);
  });
});

describe("knowing what a product is", () => {
  it.each([
    ["Personalized Decorative Belt For Dresses And Jeans", FASHION, "extras"], ["Versatile Denim Street Pants With Belt", FASHION, "bottoms"],
    ["Elegant Temperament High Waisted Women's Satin Main Wedding Dress", FASHION, "dress"], ["Double Breasted Wool Men's Coat Jacket", FASHION, "coat"],
    ["Stainless Steel Automatic Water Fountain For Cats", PETS, "feeding"], ["Breathable Pet Bag Outdoor Carrying Bag Parrot Backpack Small Pet Space Bag", PETS, "walking"],
    ["Grip Strength Band Fitness Gloves For Assisted Pull-ups", SPORTS, "training"], ["Lightweight Plastic Portable Folding Stool Outdoor Chairs Portable Stool for Camping", SPORTS, "camping"],
  ])("%s", (name, dept, kind) => expect(kindOf(name, dept)?.kind).toBe(kind));
  it.each([
    ["Pet Grooming Glove Double Sided Deshedding", FASHION], ["Grand Bath Retreat Bundle", FASHION], ["Cat Embroidery Pattern Diy Material Package Kit", PETS],
    ["Handmade Embroidery Material Package Squirrel Owl Fox Cat Elk", PETS], ["Automatic Tennis Ball Launcher With Treat Dispenser For Dogs", SPORTS],
    ["American-style Surfboard-shaped Doormat Easy To Care For Made From Faux Cashmere", SPORTS], ["Park Golf Ball Retriever Ball Picker Park Golf Accessory", SPORTS],
    ["Whippet Warm Clothing Italian Greyhound Four-legged Suit", FASHION], ["Wig Model Hat Cap Holder Bracket", "Beauty & Personal Care"],
    ["High Quality RC-309 Bark Control Devices Defer Nuisance Barking", "Toys & Games"],
  ])("doesn't belong: %s in %s", (name, dept) => expect(kindOf(name, dept)).toBeNull());
});

describe("choosing", () => {
  const names = ["Satin Wedding Dress", "Floral Summer Dress", "Wool Overcoat", "Leather Biker Jacket", "Linen Shirt", "Silk Blouse", "Knitted Sweater", "Fleece Hoodie", "Denim Street Pants", "Pleated Skirt", "Three Piece Suit"];
  const stock = [...names.map(x => item(x, "f")), ...Array.from({ length: 30 }, (_, i) => item(`Buckle Leather Belt Model${i} Edition${i} Colour${i}`, "f"))];

  it("leads with different kinds of clothes even when the latest 30 arrivals are belts", () => {
    const { ids } = chooseHomePicks(stock, [{ id: "f", name: FASHION }]).departments[0];
    const top = ids.slice(0, 5).map(id => kindOf(stock.find(s => s.id === id)!.name, FASHION)!.kind);
    expect(new Set(top).size).toBe(5);
    expect(top).not.toContain("extras");
    expect(ids).toHaveLength(14);
  });
  it("shows staff picks and real sellers first", () => {
    const list = [...stock, item("Emerald Evening Gown", "f", { featured: true }), item("Cotton Polo", "f", { sold: 9 })];
    const { ids } = chooseHomePicks(list, [{ id: "f", name: FASHION }]).departments[0];
    expect(ids.slice(0, 2)).toEqual(list.slice(-2).map(x => x.id));
  });
  it("stays put during a day and changes the next", () => {
    const many = Array.from({ length: 60 }, (_, i) => item(`Dress number${i} colour${i} cut${i}`, "f"));
    const at = (iso: string) => chooseHomePicks(many, [{ id: "f", name: FASHION }], Date.parse(iso)).departments[0].ids;
    expect(at("2027-01-01T05:00:00+02:00")).toEqual(at("2027-01-01T23:00:00+02:00"));
    expect(at("2027-01-02T00:30:00+02:00")).not.toEqual(at("2027-01-01T23:00:00+02:00"));
  });
  it("doesn't let one supplier batch fill New on Ballylife, or repeat near-identical items", () => {
    const pets = ["Cat Bed Round", "Dog Leash Reflective", "Dog Toy Rope"].map(x => item(x, "p", { createdAt: 0 }));
    const { newest, lowPrice } = chooseHomePicks([...stock, ...pets], [{ id: "f", name: FASHION }, { id: "p", name: PETS }]);
    expect(newest).toHaveLength(4);
    expect(lowPrice.length).toBeGreaterThan(0);
    const twins = [item("Classic Wool Coat Black", "f"), item("Classic Wool Coat Grey", "f")];
    expect(chooseHomePicks(twins, [{ id: "f", name: FASHION }]).departments[0].ids).toHaveLength(1);
  });
});
