import { readFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "@/lib/data";

// Serves photos added from the admin. Names are random and never reused, so they can be cached for good.
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[\w-]+\.webp$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const file = await readFile(path.join(DATA_DIR, "uploads", name));
    return new Response(new Uint8Array(file), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
