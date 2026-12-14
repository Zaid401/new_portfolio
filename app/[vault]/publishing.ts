"use server";
import { authenticated } from "./actions";
import { database } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
export async function save(slug: string, id: string, form: FormData) {
  if (!(await authenticated(slug))) notFound();
  const fields = ["title", "author", "summary", "body"].map((k) =>
    String(form.get(k) || "").trim(),
  );
  if (fields.some((s, i) => !s || s.length > [160, 80, 340, 120000][i]))
    return "Add a title, author, introduction and article (up to 120,000 characters).";
  const file = form.get("banner");
  let banner: Buffer | null = null;
  if (file instanceof File && file.size) {
    if (
      file.size > 3 * 1024 * 1024 ||
      !["image/png", "image/jpeg", "image/webp"].includes(file.type)
    )
      return "Use a PNG, JPEG or WebP up to 3 MB.";
    try {
      banner = await sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 30000000,
      })
        .rotate()
        .resize(1600, 900, { fit: "cover" })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      return "Couldn’t process that image. Try another banner.";
    }
  }
  const db = await database();

  const now = Date.now();
  const intent = form.get("intent");
  const schedule = Date.parse(String(form.get("schedule")) + ":00+05:30");
  if (intent === "schedule" && (!Number.isFinite(schedule) || schedule <= now))
    return "Choose a future date and time in India.";
  const published =
    intent === "schedule"
      ? schedule
      : intent === "publish"
        ? Math.floor(now / 1000) * 1000
        : null;
  const key = id || String(form.get("permalink") || "").trim();
  if (
    !id &&
    (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) ||
      key.length > 90 ||
      ["apply", "new"].includes(key))
  )
    return "Choose a unique URL using lowercase letters, numbers and hyphens.";
  const metadata = ["category", "tags", "metaTitle", "metaDescription"].map(
    (k) => String(form.get(k) || "").trim(),
  );
  if (metadata.some((v, i) => v.length > [60, 300, 60, 160][i]))
    return "Shorten the category, tags or SEO fields.";
  const write = id
    ? {
        sql: "UPDATE posts SET title=?,author=?,summary=?,body=?,updated=?,published=CASE WHEN ?='publish' AND published<=? THEN published ELSE ? END,banner=CASE WHEN ? THEN NULL ELSE coalesce(?,banner) END WHERE id=?",
        args: [
          ...fields,
          now,
          String(intent),
          now,
          published,
          Number(!banner && form.has("remove")),
          banner,
          key,
        ],
      }
    : {
        sql: "INSERT INTO posts(title,author,summary,body,updated,published,banner,id) VALUES(?,?,?,?,?,?,?,?)",
        args: [...fields, now, published, banner, key],
      };
  try {
    const [result] = await db.batch(
      [
        write,
        {
          sql: "INSERT OR REPLACE INTO post_meta(post_id,category,tags,metaTitle,metaDescription) SELECT id,?,?,?,? FROM posts WHERE id=?",
          args: [...metadata, key],
        },
      ],
      "write",
    );
    if (!result.rowsAffected) return "This article no longer exists.";
  } catch (error) {
    if (String(error).includes("UNIQUE constraint"))
      return "This URL is already in use. Please choose another slug.";
    throw error;
  }
  return "";
}
export async function remove(slug: string, id: string) {
  if (!(await authenticated(slug))) notFound();
  const db = await database();
  await db.batch(
    [
      { sql: "DELETE FROM post_meta WHERE post_id=?", args: [id] },
      { sql: "DELETE FROM readers WHERE post=?", args: [id] },
      { sql: "DELETE FROM posts WHERE id=?", args: [id] },
    ],
    "write",
  );
  redirect("/" + slug + "?tab=blogs");
}

export async function duplicate(slug: string, id: string) {
  if (!(await authenticated(slug))) notFound();
  const key = "draft-" + randomUUID();
  const db = await database();
  await db.batch(
    [
      {
        sql: "INSERT INTO posts(id,title,author,summary,body,banner,updated) SELECT ?,substr('Copy of '||title,1,160),author,summary,body,banner,? FROM posts WHERE id=?",
        args: [key, Date.now(), id],
      },
      {
        sql: "INSERT INTO post_meta SELECT ?,category,tags,metaTitle,metaDescription FROM post_meta WHERE post_id=?",
        args: [key, id],
      },
    ],
    "write",
  );
  redirect("/" + slug + "?tab=blogs&edit=" + key);
}
