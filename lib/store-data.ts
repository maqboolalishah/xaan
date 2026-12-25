import "server-only";
import { cache } from "react";
import { toCatalog } from "./catalog";
import { data } from "./data";

// One read per request, shared by the layout and the page.
export const getShop = cache(async () => {
  const [products, drops, settings] = await Promise.all([data.listProducts(), data.listDrops(), data.getSettings()]);
  return { products, drops, settings, catalog: toCatalog(products, drops) };
});
