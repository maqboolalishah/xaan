import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { toCatalog } from "../lib/catalog";
import { featuredDrop } from "../lib/drops";
import { createLocalSource } from "../lib/data/local";
import { saleNote } from "../lib/format";
import { seed } from "../lib/data/seed";
import { createShowcaseSource } from "../lib/data/showcase";
import type { DataSource } from "../lib/data/source";
import { checkoutSchema, productSchema } from "../lib/schemas";
import { chatLink, orderMessage } from "../lib/whatsapp";
import { makeSession, passwordMatches, sessionIsValid } from "../lib/session";

let dir: string;
let shop: DataSource;
beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "xaan-"));
  shop = createLocalSource(dir, seed);
});

const order = (productId: string, colourId: string, qty = 1, more = {}) =>
  checkoutSchema.parse({ items: [{ productId, colourId, qty }], payment: "cod", name: "Test Shopper", phone: "0300 1234567", email: "", address: "1 Test Street", city: "Lahore", notes: "", ...more });
const stock = async (id: string, colour: string) => (await shop.adminGetProduct(id))!.colours.find((c) => c.id === colour)!.stock;
const place = async (...a: Parameters<typeof order>) => {
  const r = await shop.createOrder(order(...a));
  if (!r.ok) throw new Error(r.error);
  return (await shop.getOrderByToken(r.token))!;
};
const editable = async (id: string) => {
  const p = (await shop.adminGetProduct(id))!;
  return productSchema.parse({ ...p, colours: p.colours.map((c) => ({ ...c, stockWas: c.stock })) });
};

describe("orders", () => {
  it("uses shop prices, adds shipping and takes stock", async () => {
    const o = await place("weave", "lime");
    expect(o).toMatchObject({ number: "XN-1001", subtotal: 8900, shipping: 250, total: 9150, status: "new", paid: false });
    expect(await stock("weave", "lime")).toBe(11);
  });
  it("ships free over the limit", async () => {
    expect((await place("weave", "lime", 2)).shipping).toBe(0);
  });
  it("sells the last bags only once when orders arrive together", async () => {
    const r = await Promise.all([1, 2, 3, 4, 5].map(() => shop.createOrder(order("saddle", "milk"))));
    expect(r.filter((x) => x.ok)).toHaveLength(2);
    expect(await stock("saddle", "milk")).toBe(0);
  });
  it("adds up repeated lines before checking stock", async () => {
    const line = { productId: "saddle", colourId: "milk", qty: 2 };
    expect(await shop.createOrder(order("saddle", "milk", 1, { items: [line, line] }))).toMatchObject({ ok: false });
    expect(await stock("saddle", "milk")).toBe(2);
  });
  it("refuses a bag whose drop hasn't opened", async () => {
    expect(await shop.createOrder(order("night", "black"))).toEqual({ ok: false, error: "The Night Pack hasn't dropped yet." });
  });
  it("refuses drafts, sold-out colours and bank transfer without details", async () => {
    await shop.adminSaveProduct({ ...(await editable("pack")), status: "draft" }, "pack");
    expect((await shop.createOrder(order("pack", "lime"))).ok).toBe(false);
    expect((await shop.createOrder(order("tote", "lime"))).ok).toBe(false);
    expect((await shop.createOrder(order("weave", "lime", 1, { payment: "bank" }))).ok).toBe(false);
  });
  it("returns stock on cancel, and takes it again on reopen", async () => {
    const o = await place("saddle", "milk", 2);
    await shop.adminUpdateOrder(o.id, { status: "cancelled" });
    await shop.adminUpdateOrder(o.id, { status: "cancelled" });
    expect(await stock("saddle", "milk")).toBe(2);
    await place("saddle", "milk", 1);
    expect((await shop.adminUpdateOrder(o.id, { status: "new" })).ok).toBe(false);
    expect(await stock("saddle", "milk")).toBe(1);
  });
  it("finds an order only with the matching phone, in any format", async () => {
    await place("weave", "lime");
    expect(await shop.findOrder("xn-1001", "+92 300 1234567")).not.toBeNull();
    expect(await shop.findOrder("XN-1001", "0300 7654321")).toBeNull();
    expect(await shop.findOrder("XN-1001", "")).toBeNull();
  });
});

describe("admin", () => {
  it("adds a product with its own link, even when the name repeats", async () => {
    const r = await shop.adminSaveProduct(await editable("weave"), null);
    expect(r.ok && (await shop.adminGetProduct(r.id))!.slug).toBe("the-weave-2");
  });
  it("keeps a sale made while the edit form was open", async () => {
    const form = await editable("weave");
    form.colours[0].stock = 20; // was 12, so +8
    await place("weave", "lime", 1);
    await shop.adminSaveProduct(form, "weave");
    expect(await stock("weave", "lime")).toBe(19);
  });
  it("hides drop products instead of selling them when the drop is deleted", async () => {
    await shop.adminDeleteDrop("after-dark");
    expect(await shop.getProductBySlug("the-night-pack")).toBeNull();
  });
  it("won't go live without photos, or accept outside photo links", async () => {
    const form = await editable("weave");
    const withPhotos = (photos: string[]) => productSchema.safeParse({ ...form, colours: [{ ...form.colours[0], photos }] }).success;
    expect(withPhotos([])).toBe(false);
    expect(withPhotos(["/uploads/../../store.json"])).toBe(false);
    expect(withPhotos(["https://evil.test/x.png"])).toBe(false);
    expect(withPhotos(["/uploads/a-cut.webp"])).toBe(true);
  });
});

describe("sale note", () => {
  it("works out the discount, and stays quiet without one", () => {
    expect(saleNote({ price: 3000, compareAt: 3750 }, "New Year sale")).toBe("New Year sale, 20% off");
    expect(saleNote({ price: 3000, compareAt: 3750 })).toBe("20% off");
    expect(saleNote({ price: 3000, compareAt: null }, "New Year sale")).toBeNull();
  });
});

describe("volume one", () => {
  it("opens with one bag, on sale, and keeps the rest hidden", async () => {
    const v1 = createLocalSource(await mkdtemp(path.join(tmpdir(), "xaan-")));
    const bags = (await v1.listProducts()).filter((p) => p.category !== "charm");
    expect(bags.map((p) => p.name)).toEqual(["The Night Pack"]);
    const items = toCatalog(await v1.listProducts(), await v1.listDrops());
    expect(featuredDrop(await v1.listDrops(), items)).toMatchObject({ drop: { name: "Volume 1" }, item: { id: "night", locked: false } });
    expect((await v1.createOrder(order("night", "black"))).ok).toBe(true);
    expect((await v1.createOrder(order("weave", "lime"))).ok).toBe(false);
  });
  it("shows the next drop before the ones already out", async () => {
    const products = await shop.listProducts();
    const drops = [{ id: "old", name: "Old", blurb: "", startsAt: "2026-01-01T00:00:00.000Z" }, ...(await shop.listDrops())];
    const items = toCatalog(products.map((p) => (p.id === "pack" ? { ...p, dropId: "old" } : p)), drops);
    expect(featuredDrop(drops, items)?.item.id).toBe("night");
    expect(featuredDrop(drops.slice(0, 1), items)?.item.id).toBe("pack");
  });
});

describe("showcase, for hosts that can't keep files", () => {
  it("shows the shop, keeps its dates still and refuses to save", async () => {
    const show = createShowcaseSource();
    expect((await show.listProducts()).some((p) => p.name === "The Night Pack")).toBe(true);
    expect(await show.listDrops()).toEqual(await show.listDrops());
    await expect(show.createOrder(order("night", "black"))).rejects.toThrow("database");
    await expect(show.subscribe("a@b.co", "x")).rejects.toThrow("database");
    await expect(show.saveUpload("a.webp", Buffer.from(""))).rejects.toThrow();
    expect((await show.adminGetProduct("night"))!.colours[0].stock).toBe(30);
  });
});

describe("storage", () => {
  it("saves the sample shop on first read, so drop dates never move", async () => {
    const [first] = await shop.listDrops();
    expect(await createLocalSource(dir).listDrops()).toEqual([first]);
  });
  it("survives a restart", async () => {
    await place("weave", "lime");
    expect(await createLocalSource(dir).adminListOrders()).toHaveLength(1);
  });
  it("never replaces a damaged file with sample data", async () => {
    await shop.getSettings();
    const file = path.join(dir, "store.json");
    await writeFile(file, "{ broken");
    await expect(createLocalSource(dir).listProducts()).rejects.toThrow();
    expect(await readFile(file, "utf8")).toBe("{ broken");
  });
});

describe("admin session", () => {
  it("accepts only the right password and an untouched, current session", () => {
    expect(passwordMatches("a", "b")).toBe(false);
    const t = makeSession("secret", 0);
    expect(sessionIsValid(t, "secret", 1000)).toBe(true);
    expect(sessionIsValid(t, "changed", 1000)).toBe(false);
    expect(sessionIsValid(t, "secret", 8 * 86_400_000)).toBe(false);
    expect(sessionIsValid(`9${t}`, "secret", 1000)).toBe(false);
    expect(sessionIsValid(undefined, "secret")).toBe(false);
  });
});

describe("WhatsApp orders", () => {
  const fees = { shippingFee: 250, freeShippingOver: 10000 };
  const bag = { name: "The Night Pack", colour: "Lights Off", price: 3000, qty: 1 };
  it("writes the bag, the charms and the right total", () => {
    const text = orderMessage([bag, { name: "Truck Art", price: 350, qty: 2 }], fees);
    expect(text).toContain("1 x The Night Pack (Lights Off): Rs 3,000\n2 x Truck Art: Rs 700");
    expect(text).toContain("Delivery: Rs 250\nTotal: Rs 3,950");
    const url = new URL(chatLink("923001234567", text));
    expect(url.pathname).toBe("/923001234567");
    expect(url.searchParams.get("text")).toBe(text);
  });
  it("drops the delivery fee on big orders", () => {
    expect(orderMessage([{ ...bag, qty: 4 }], fees)).toContain("Delivery: free\nTotal: Rs 12,000");
  });
});
