import { database } from "@/lib/db";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT banner FROM posts WHERE id=? AND published <= CAST(strftime('%s','now') AS INTEGER)*1000",
    args: [id],
  });
  const data = rows[0]?.banner;
  return data instanceof ArrayBuffer
    ? new Response(data, {
        headers: { "Content-Type": "image/webp", "Cache-Control": "no-cache" },
      })
    : new Response(null, { status: 404 });
}
