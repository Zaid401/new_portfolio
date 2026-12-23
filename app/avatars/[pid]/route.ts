import { imageCache } from "@/lib/images";
import { database } from "@/lib/db";
// Avatars are public: they appear beside published articles.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ pid: string }> },
) {
  const { pid } = await params;
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT avatar FROM profiles WHERE pid=?",
    args: [pid],
  });
  const data = rows[0]?.avatar;
  return data instanceof Uint8Array
    ? new Response(new Uint8Array(data), {
        headers: { "Content-Type": "image/webp", "Cache-Control": imageCache(request) },
      })
    : new Response(null, { status: 404 });
}
