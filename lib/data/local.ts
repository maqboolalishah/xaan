import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { isLocked } from "../drops";
import type { Drop, Order, Product, Settings, Subscriber } from "../types";
import { volumeOne } from "./seed";
import type { DataSource } from "./source";

export interface Store {
  products: Product[];
  drops: Drop[];
  orders: Order[];
  subscribers: Subscriber[];
  settings: Settings;
  nextOrder: number;
}

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bag";
const newest = <T extends { createdAt: string }>(a: T, b: T) => b.createdAt.localeCompare(a.createdAt);

// Keeps the whole shop in one JSON file. Writes run one at a time and replace the file
// in a single step, so two orders can't take the same last bag and a crash can't corrupt it.
export function createLocalSource(dir: string, first: () => Store = volumeOne, disk?: { open: () => Promise<Store | null>; save: (s: Store) => Promise<void> }): DataSource {
  const file = path.join(dir, "store.json");
  let queue: Promise<unknown> = Promise.resolve();

  async function save(store: Store) {
    if (disk) return disk.save(store);
    await mkdir(dir, { recursive: true });
    const tmp = `${file}.${randomUUID()}.tmp`;
    await writeFile(tmp, JSON.stringify(store, null, 2));
    await rename(tmp, file);
  }
  async function open(): Promise<Store | null> {
    if (disk) return disk.open();
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null; // first run
      throw e; // never overwrite a file we can't read
    }
  }
  function write<T>(change: (s: Store) => T): Promise<T> {
    const run = queue.then(async () => {
      const store = (await open()) ?? first();
      const out = change(store);
      await save(store);
      return out;
    });
    queue = run.catch(() => {});
    return run;
  }
  // The first read saves the sample shop, so its dates stay fixed from then on.
  const read = async () => (await open()) ?? write((s) => s);

  return {
    getSettings: async () => (await read()).settings,
    listProducts: async () => (await read()).products.filter((p) => p.status === "live").sort(newest),
    getProductBySlug: async (slug) => (await read()).products.find((p) => p.slug === slug && p.status === "live") ?? null,
    listDrops: async () => (await read()).drops.sort((a, b) => a.startsAt.localeCompare(b.startsAt)),

    createOrder: (input) =>
      write((s) => {
        if (input.payment === "cod" ? !s.settings.codEnabled : !s.settings.bankDetails) return { ok: false, error: "That way to pay isn't available right now." };

        const wanted = new Map<string, { productId: string; colourId: string; qty: number }>();
        for (const i of input.items) {
          const key = `${i.productId}/${i.colourId}`;
          wanted.set(key, { ...i, qty: i.qty + (wanted.get(key)?.qty ?? 0) });
        }
        const lines = [];
        for (const w of wanted.values()) {
          const product = s.products.find((p) => p.id === w.productId && p.status === "live");
          const colour = product?.colours.find((c) => c.id === w.colourId);
          if (!product || !colour) return { ok: false, error: "Something in your bag is no longer for sale. Remove it and try again." };
          if (isLocked(product, s.drops)) return { ok: false, error: `${product.name} hasn't dropped yet.` };
          if (colour.stock < w.qty) return { ok: false, error: colour.stock ? `Only ${colour.stock} left of ${product.name} in ${colour.name}.` : `${product.name} in ${colour.name} just sold out.` };
          lines.push({ product, colour, qty: w.qty });
        }
        for (const l of lines) l.colour.stock -= l.qty;

        const items = lines.map(({ product, colour, qty }) => ({ productId: product.id, colourId: colour.id, name: product.name, colour: colour.name, photo: colour.photos[0] ?? "", price: product.price, qty }));
        const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
        const { shippingFee, freeShippingOver } = s.settings;
        const shipping = freeShippingOver > 0 && subtotal >= freeShippingOver ? 0 : shippingFee;
        const { name, phone, email, address, city, notes } = input;
        const order: Order = {
          id: randomUUID(), number: `XN-${s.nextOrder++}`, token: randomBytes(18).toString("base64url"), createdAt: new Date().toISOString(),
          items, subtotal, shipping, total: subtotal + shipping, payment: input.payment, status: "new", paid: false,
          customer: { name, phone, email, address, city, notes },
        };
        s.orders.push(order);
        return { ok: true, token: order.token };
      }),
    getOrderByToken: async (token) => (await read()).orders.find((o) => o.token === token) ?? null,
    findOrder: async (number, phone) =>
      (await read()).orders.find((o) => o.number === number.trim().toUpperCase() && digits(phone).length === 10 && digits(o.customer.phone) === digits(phone)) ?? null,
    subscribe: (email, source) =>
      write((s) => {
        const e = email.toLowerCase();
        if (!s.subscribers.some((x) => x.email === e)) s.subscribers.push({ email: e, source, createdAt: new Date().toISOString() });
      }),

    adminListProducts: async () => (await read()).products.sort(newest),
    adminGetProduct: async (id) => (await read()).products.find((p) => p.id === id) ?? null,
    adminSaveProduct: (input, id) =>
      write((s) => {
        const old = id ? s.products.find((p) => p.id === id) : undefined;
        if (id && !old) return { ok: false, error: "This product was deleted. Add it again as a new one." };
        const taken = (slug: string) => s.products.some((p) => p.slug === slug && p.id !== id);
        let slug = old?.slug ?? slugify(input.name);
        for (let n = 2, base = slug; taken(slug); n++) slug = `${base}-${n}`;
        const colours = input.colours.map(({ stockWas, ...c }) => {
          // Apply the edit as a change, so an order placed while the form was open still counts.
          const now = old?.colours.find((o) => o.id === c.id)?.stock;
          return { ...c, id: c.id || randomUUID().slice(0, 8), stock: now === undefined ? c.stock : Math.max(0, now + c.stock - stockWas) };
        });
        const product: Product = { ...input, colours, details: input.details.filter(Boolean), id: old?.id ?? randomUUID(), slug, createdAt: old?.createdAt ?? new Date().toISOString() };
        if (old) s.products[s.products.indexOf(old)] = product;
        else s.products.push(product);
        return { ok: true, id: product.id };
      }),
    adminDeleteProduct: (id) => write((s) => void (s.products = s.products.filter((p) => p.id !== id))),
    adminSaveDrop: (input, id) =>
      write((s) => {
        const old = id ? s.drops.find((d) => d.id === id) : undefined;
        if (id && !old) return { ok: false, error: "This drop was deleted." };
        const drop = { ...input, id: old?.id ?? randomUUID() };
        if (old) s.drops[s.drops.indexOf(old)] = drop;
        else s.drops.push(drop);
        return { ok: true, id: drop.id };
      }),
    adminDeleteDrop: (id) =>
      write((s) => {
        s.drops = s.drops.filter((d) => d.id !== id);
        for (const p of s.products) if (p.dropId === id) Object.assign(p, { dropId: null, status: "draft" }); // don't put it on sale by accident
      }),
    adminListOrders: async () => (await read()).orders.sort(newest),
    adminGetOrder: async (id) => (await read()).orders.find((o) => o.id === id) ?? null,
    adminUpdateOrder: (id, change) =>
      write((s) => {
        const order = s.orders.find((o) => o.id === id);
        if (!order) return { ok: false, error: "Order not found." };
        if (change.status && change.status !== order.status) {
          const back = change.status === "cancelled" ? 1 : order.status === "cancelled" ? -1 : 0;
          if (back) {
            const moves = order.items.map((i) => ({ i, c: s.products.find((p) => p.id === i.productId)?.colours.find((c) => c.id === i.colourId) }));
            const short = back < 0 && moves.find((m) => !m.c || m.c.stock < m.i.qty);
            if (short) return { ok: false, error: `Not enough stock left to reopen this order: ${short.i.name} in ${short.i.colour}.` };
            for (const m of moves) if (m.c) m.c.stock += back * m.i.qty;
          }
          order.status = change.status;
        }
        if (change.paid !== undefined) order.paid = change.paid;
        return { ok: true };
      }),
    adminListSubscribers: async () => (await read()).subscribers.sort(newest),
    adminSaveSettings: (input) => write((s) => void (s.settings = input)),
    saveUpload: async (name, bytes) => {
      if (disk) throw new Error("Uploads need real storage.");
      await mkdir(path.join(dir, "uploads"), { recursive: true });
      await writeFile(path.join(dir, "uploads", name), bytes);
      return `/uploads/${name}`;
    },
  };
}
