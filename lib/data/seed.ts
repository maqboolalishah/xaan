import type { Colour, Product } from "../types";
import type { Store } from "./local";

// Sample products, with every design the site was built around. Names, prices, sizes and stock are
// made up, and photos are recoloured stock images, except The Night Pack, which is the real bag.
// Charm types and prices follow what sells in Pakistan; their pictures are illustrations. Replace them all from /admin.
const LOOK = {
  lime: ["Sour Lime", "#c3e41a"],
  chocolate: ["Dark Cocoa", "#4a281a"],
  milk: ["Milk", "#f1ece4"],
} as const;

const shades = (bag: string, original: [string, string] | null, ...stock: [keyof typeof LOOK | "original", number][]): Colour[] =>
  stock.map(([id, n]) => {
    const [name, hex] = id === "original" ? original! : LOOK[id];
    return { id, name, hex, stock: n, photos: [`/bags/${bag}-${id}.webp`] };
  });

const day = 86_400_000;

export function seed(now = Date.now()): Store {
  const at = (days: number) => new Date(now + days * day).toISOString();
  const base = { compareAt: null, dropId: null, status: "live", fitsLaptop: false } as const;
  const products: Product[] = [
    {
      ...base, id: "weave", slug: "the-weave", name: "The Weave", tagline: "Big, slouchy and impossible to lose at a party.",
      description: "Wide strips woven by hand into one big, soft bag. The chain is there for looks and for shoulders. It gets better the more you squash it.",
      category: "tote", moods: ["weekend", "campus"], price: 8900, size: "42 × 30 × 14 cm", litres: 18, fitsLaptop: true, createdAt: at(-1),
      colours: shades("weave", ["Toffee", "#a8431c"], ["lime", 12], ["chocolate", 9], ["milk", 7], ["original", 4]),
      details: ["Hand-woven panels", "Detachable gold-tone chain", "Magnetic close", "One inside zip pocket"],
    },
    {
      ...base, id: "satchel", slug: "the-satchel", name: "The Satchel", tagline: "Old-school shape. Very online attitude.",
      description: "A small structured satchel with two buckles that are begging for charms. Carry it by the handle or clip on the strap.",
      category: "satchel", moods: ["night-out", "campus"], price: 7900, size: "27 × 21 × 10 cm", litres: 6, createdAt: at(-2),
      colours: shades("satchel", ["Smoky Lilac", "#8b7f8d"], ["chocolate", 10], ["milk", 6], ["lime", 8], ["original", 5]),
      details: ["Top handle and long strap", "Two buckles with hidden snaps", "Rings on both sides for charms"],
    },
    {
      ...base, id: "pack", slug: "the-pack", name: "The Pack", tagline: "Carries your whole semester. Judges none of it.",
      description: "A proper backpack with a laptop sleeve, a front pocket for the small stuff and side pockets for the bottle you keep losing.",
      category: "backpack", moods: ["campus", "weekend"], price: 9900, size: "30 × 42 × 16 cm", litres: 22, fitsLaptop: true, createdAt: at(-3),
      colours: shades("pack", ["Rosewood", "#97545a"], ["chocolate", 11], ["lime", 6], ["original", 8]),
      details: ["Padded laptop sleeve", "Front zip pocket", "Two side pockets", "Padded straps"],
    },
    {
      ...base, id: "saddle", slug: "the-saddle", name: "The Saddle", tagline: "Tiny bag. Main character energy.",
      description: "A curved flap bag that sits right at the hip. Room for a phone, keys, lipstick and one small secret.",
      category: "shoulder", moods: ["night-out", "errands"], price: 6900, compareAt: 7900, size: "23 × 16 × 7 cm", litres: 3, createdAt: at(-4),
      colours: shades("saddle", ["Toffee", "#a24530"], ["original", 9], ["chocolate", 7], ["milk", 2]),
      details: ["Adjustable strap", "Magnetic flap", "Back slip pocket"],
    },
    {
      ...base, id: "tote", slug: "the-tote", name: "The Tote", tagline: "The one you grab without thinking.",
      description: "A tall, clean tote with straps long enough for a jacket. Every one has its own marks and swirls.",
      category: "tote", moods: ["errands", "campus"], price: 7500, size: "36 × 38 × 12 cm", litres: 15, fitsLaptop: true, createdAt: at(-5),
      colours: shades("tote", ["Toffee", "#b4621f"], ["original", 10], ["chocolate", 8], ["lime", 0]),
      details: ["Reinforced straps", "Inside phone pocket", "Flat base"],
    },
    {
      ...base, id: "errand", slug: "the-errand", name: "The Errand", tagline: "Milk, bread, one unnecessary candle.",
      description: "A light, tough carry-all that folds flat. Keep it in your other bag, because you will buy more than you planned.",
      category: "tote", moods: ["errands"], price: 2900, size: "38 × 40 × 12 cm", litres: 16, createdAt: at(-6),
      colours: shades("errand", ["Sand", "#a4824f"], ["milk", 20], ["original", 18], ["chocolate", 15]),
      details: ["Folds flat", "Stitched-in handles"],
    },
    {
      ...base, id: "night", slug: "the-night-pack", name: "The Night Pack", tagline: "All black. No comment.",
      description: "The Pack with the lights off. Same room and same laptop sleeve, in one deep black.",
      category: "backpack", moods: ["night-out", "weekend"], price: 10900, size: "30 × 42 × 16 cm", litres: 22, fitsLaptop: true, dropId: "after-dark", createdAt: at(0),
      colours: [{ id: "black", name: "Lights Off", hex: "#17151c", stock: 30, photos: ["/bags/night-front.webp", "/bags/night-angle.webp", "/bags/night-side.webp", "/details/logo.webp", "/details/top-handle.webp", "/details/inside.webp", "/details/sleeve.webp", "/details/back-pocket.webp"] }],
      details: ["Big front zip pocket", "Hidden zip pocket on the back", "Zip pocket inside", "Laptop sleeve with a strap", "Side pockets", "XAAN mark on the front"],
    },
    ...([
      ["truck", "Truck Art", "#c4122f", 350, "6 cm", "Horn please.", "Every colour off the back of a Pakistani truck, small enough for a zip."],
      ["cherry", "Crochet Cherry", "#d61e2c", 400, "8 cm", "Always in season.", "Two crochet cherries and a leaf, in soft cotton yarn."],
      ["pompom", "Lime Pompom", "#c8f01e", 300, "8 cm", "Pet it. Everyone will.", "One very round, very fluffy faux fur ball."],
      ["tassel", "Marigold Tassel", "#f4961e", 300, "10 cm", "Shaadi season, all year.", "Silky threads in genda phool orange, with a gold-tone bead on top."],
      ["daisy", "Crochet Daisy", "#f4efe6", 250, "7 cm", "Never needs watering.", "A puffy crochet daisy with a sunny middle."],
      ["bear", "Cocoa Bear", "#5b2f1e", 600, "6 cm", "He has seen things.", "A glossy little bear with a serious face."],
    ] as const).map(([id, name, hex, price, size, tagline, about], i): Product => ({
      ...base, id: `charm-${id}`, slug: `charm-${id}`, name, tagline, description: `${about} Comes on a gold-tone ball chain that clips onto any strap or zip.`,
      category: "charm", moods: [], price, size, litres: 0, createdAt: at(-20 - i),
      colours: [{ id: "one", name, hex, stock: 40, photos: [`/charms/${id}.webp`] }], details: ["Gold-tone ball chain", "Clips onto any XAAN bag"],
    })),
  ];
  return {
    products,
    drops: [{ id: "after-dark", name: "After Dark", blurb: "One bag, one colour, thirty pieces. When they're gone, they're gone.", startsAt: at(9).slice(0, 11) + "15:00:00.000Z" }],
    orders: [],
    subscribers: [],
    nextOrder: 1001,
    settings: {
      announcement: "Free delivery over Rs 10,000. Cash on delivery all over Pakistan.",
      heroLine: "Big enough for all your nonsense.", heroProductId: "weave",
      shippingFee: 250, freeShippingOver: 10000, deliveryDays: "3 to 5 days", returnDays: 7,
      codEnabled: true, bankDetails: "", whatsapp: "", email: "", instagram: "", tiktok: "",
    },
  };
}

// What the shop opens with: Volume 1, a single bag. The other sample bags are kept as hidden
// drafts, so any of them can be switched on in the admin later.
export function volumeOne(now = Date.now()): Store {
  const s = seed(now);
  return {
    ...s,
    products: s.products.map((p): Product =>
      p.id === "night" ? { ...p, ...NIGHT, dropId: "volume-1" } : p.category === "charm" ? p : { ...p, status: "draft" }),
    drops: [{ id: "volume-1", name: "Volume 1", blurb: "One bag, one colour. This is where XAAN starts.", startsAt: new Date(now).toISOString() }],
    settings: { ...s.settings, heroProductId: "night", announcement: "New Year sale: 20% off. Cash on delivery all over Pakistan.", saleName: "New Year sale", whatsapp: "923466626451", instagram: "xaan_0fficial" },
  };
}
const NIGHT = {
  price: 3000,
  compareAt: 3750,
  description: "One deep black backpack that takes the whole day: laptop, lunch, gym kit and whatever your friends make you carry.",
  moods: ["campus", "night-out", "errands", "weekend"],
} satisfies Partial<Product>;
