import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { isAdmin } from "@/lib/auth";
import { SHOWCASE, data } from "@/lib/data";
import { NOT_SAVING } from "@/lib/data/showcase";

const MAX = 20 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (SHOWCASE) return Response.json({ error: NOT_SAVING }, { status: 503 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX) return Response.json({ error: "That photo is over 20 MB." }, { status: 413 });
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > MAX) return Response.json({ error: "That photo is over 20 MB." }, { status: 413 });
  try {
    // Re-encoding also strips location data and proves the file is really an image.
    const image = sharp(bytes).rotate().resize(1800, 2200, { fit: "inside", withoutEnlargement: true });
    const { isOpaque } = await sharp(bytes).stats();
    const cut = !isOpaque;
    const out = await (cut ? image.trim() : image).webp({ quality: 86 }).toBuffer();
    return Response.json({ path: await data.saveUpload(`${randomUUID()}${cut ? "-cut" : ""}.webp`, out) });
  } catch {
    return Response.json({ error: "That file couldn't be read as a photo. Use JPG, PNG or WebP." }, { status: 400 });
  }
}
