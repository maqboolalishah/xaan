export const rs = (n: number) => `Rs ${n.toLocaleString("en-US")}`;

// "New Year sale, 20% off", or null when there is no old price.
export function saleNote(p: { price: number; compareAt: number | null }, saleName = "") {
  if (!p.compareAt || p.compareAt <= p.price) return null;
  const off = `${Math.round((1 - p.price / p.compareAt) * 100)}% off`;
  return saleName ? `${saleName}, ${off}` : off;
}

// Always Pakistan time, so the server and every phone show the same thing.
const PKT = { timeZone: "Asia/Karachi" } as const;
export const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { ...PKT, day: "numeric", month: "short", year: "numeric" });
export const dateTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { ...PKT, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

// Cut-outs (transparent background) sit on a coloured stage; ordinary photos fill the frame.
export const isCutout = (src: string) => /^\/(bags|charms)\//.test(src) || src.includes("-cut.");
