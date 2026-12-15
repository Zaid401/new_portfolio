"use server";
import { allowed, database, digest, NOW_MS } from "@/lib/db";
export async function track(id: string, token: string, like?: boolean) {
  if (
    typeof id !== "string" ||
    typeof token !== "string" ||
    !/^[-a-f0-9]{36}$/.test(token) ||
    !(await allowed("reader", 150))
  )
    throw Error("Invalid request");
  const db = await database();
  const reader = digest(token);
  const [, stats] = await db.batch(
    [
      {
        sql:
          "INSERT INTO readers(post,reader,liked) SELECT id,?::text,?::int FROM posts WHERE id=? AND published <= " +
          NOW_MS +
          " ON CONFLICT(post,reader) " +
          (typeof like === "boolean"
            ? "DO UPDATE SET liked=excluded.liked"
            : "DO NOTHING"),
        args: [reader, Number(like === true), id],
      },
      {
        sql: "SELECT count(*) views,coalesce(sum(liked),0) likes,max(CASE WHEN reader=? THEN liked ELSE 0 END) mine FROM readers WHERE post=? AND EXISTS(SELECT 1 FROM posts WHERE id=? AND published <= " +
          NOW_MS +
          ")",
        args: [reader, id, id],
      },
    ],
    "write",
  );
  const r = stats.rows[0];
  return { views: Number(r.views), likes: Number(r.likes), mine: !!r.mine };
}
