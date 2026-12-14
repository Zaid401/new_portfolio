import "server-only";
import { database } from "./db";
export type Post = {
  category: string | null;
  tags: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  scheduled: number;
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
  publisher: string | null;
  publisherName: string | null;
  publisherUsername: string | null;
  publisherRole: "admin" | "writer" | null;
  publisherVerified: number;
  publisherAvatar: number;
  publisherEdited: number;
};
const fields =
  "category,tags,metaTitle,metaDescription,coalesce(published > CAST(strftime('%s','now') AS INTEGER)*1000,0) scheduled,id,title,author,summary,updated,published,banner IS NOT NULL cover,(SELECT count(*) FROM readers WHERE post=id) views,(SELECT count(*) FROM readers WHERE post=id AND liked=1) likes,publisher,name publisherName,username publisherUsername,role publisherRole,coalesce(verified,0) publisherVerified,avatar IS NOT NULL publisherAvatar,coalesce(edited,0) publisherEdited";
const tables =
  " FROM posts LEFT JOIN post_meta ON post_id=id LEFT JOIN profiles ON pid=publisher ";
/** Public posts by default; `admin` includes drafts, `owner` limits to one writer's posts. */
export async function posts(admin = false, owner?: string) {
  const db = await database();
  const { rows } = await db.execute({
    sql:
      "SELECT " +
      fields +
      ",max(1,cast(length(body)/1100 as integer)+1) minutes" +
      tables +
      (admin
        ? (owner ? "WHERE owner=? " : "") + "ORDER BY updated DESC"
        : "WHERE published <= CAST(strftime('%s','now') AS INTEGER)*1000 ORDER BY published DESC"),
    args: admin && owner ? [owner] : [],
  });
  // Drop libSQL's non-enumerable column indexes and length before React serialization.
  const summaries = rows as unknown as Omit<Post, "body">[];
  return summaries.map((row) => ({ ...row }));
}
export async function post(id: string, admin = false, owner?: string) {
  const db = await database();
  const r = await db.execute({
    sql:
      "SELECT " +
      fields +
      ",body" +
      tables +
      "WHERE id=?" +
      (admin
        ? owner
          ? " AND owner=?"
          : ""
        : " AND published <= CAST(strftime('%s','now') AS INTEGER)*1000"),
    args: admin && owner ? [id, owner] : [id],
  });
  const row = r.rows[0] as unknown as Post | undefined;
  return row
    ? { ...row, minutes: Math.ceil(row.body.trim().split(/\s+/).length / 220) }
    : undefined;
}
