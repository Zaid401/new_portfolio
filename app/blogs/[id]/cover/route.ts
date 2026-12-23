import { imageCache } from "@/lib/images";
import { database, NOW_MS } from "@/lib/db";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT banner FROM posts WHERE id=? AND published <= " + NOW_MS,
    args: [id],
  });
  const data = rows[0]?.banner;
  return data instanceof Uint8Array
    ? new Response(new Uint8Array(data), {
        headers: { "Content-Type": "image/webp", "Cache-Control": imageCache(request) },
      })
    : new Response(null, { status: 404 });
}
