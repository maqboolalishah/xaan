import { createLocalSource, type Store } from "./local";
import { volumeOne } from "./seed";
import type { DataSource } from "./source";

export const NOT_SAVING = "Nothing can be saved here until a database is connected.";

// For hosts that can't keep files, like Vercel. Every page works from the opening shop, and anything
// that would need saving is refused: an order that looked placed and then vanished would be far worse.
export function createShowcaseSource(first: () => Store = volumeOne): DataSource {
  const store = first();
  return createLocalSource("", first, {
    open: async () => structuredClone(store),
    save: async () => { throw new Error(NOT_SAVING); },
  });
}
