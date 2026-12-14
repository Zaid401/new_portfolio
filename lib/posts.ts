import "server-only";
import { database } from "./db";
export type Post = {
  id: string;
  title: string;
  author: string;
  summary: string;
  body: string;
  updated: number;
  published: number | null;
  views: number;
  likes: number;
  cover: number;
  minutes: number;
};
const fields =
  "id,title,author,summary,updated,published,banner IS NOT NULL cover,(SELECT count(*) FROM readers WHERE post=id) views,(SELECT count(*) FROM readers WHERE post=id AND liked=1) likes";
export async function posts(admin = false) {
  const db = await database();
  const { rows } = await db.execute(
    "SELECT " +
      fields +
      ",max(1,cast(length(body)/1100 as integer)+1) minutes FROM posts " +
      (admin
        ? "ORDER BY updated DESC"
        : "WHERE published IS NOT NULL ORDER BY published DESC"),
  );
  return rows as unknown as Omit<Post, "body">[];
}
export async function post(id: string, admin = false) {
  const db = await database();
  const r = await db.execute({
    sql:
      "SELECT " +
      fields +
      ",body FROM posts WHERE id=?" +
      (admin ? "" : " AND published IS NOT NULL"),
    args: [id],
  });
  const row = r.rows[0] as unknown as Post | undefined;
  return row
    ? { ...row, minutes: Math.ceil(row.body.trim().split(/\s+/).length / 220) }
    : undefined;
}
