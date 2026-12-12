// Proprietar: P1. Poza p11 e cu capul în jos în Supabase. Aici o întoarcem și o micșorăm ca pe
// celelalte, ca să nu ajungă nicio poză în Git. Adresa asta e în archive/metadata.json.
import sharp from "sharp";

const ORIGINAL =
  "https://iqluzofpzpnswyescdwh.supabase.co/storage/v1/object/public/archive/p11.jpg";

export async function GET() {
  const original = await fetch(ORIGINAL);
  if (!original.ok) return new Response(null, { status: 502 });

  const photo = await sharp(await original.arrayBuffer())
    .rotate(180)
    .resize({ width: 1080 })
    .jpeg({ quality: 85 })
    .toBuffer();

  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=31536000",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
