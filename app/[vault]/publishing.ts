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
  const now = Date.now(),
    published = form.get("intent") === "publish" ? now : null;
  if (id) {
    const result = await db.execute({
      sql: "UPDATE posts SET title=?,author=?,summary=?,body=?,updated=?,published=CASE WHEN ? IS NULL THEN NULL ELSE coalesce(published,?) END,banner=CASE WHEN ? THEN NULL ELSE coalesce(?,banner) END WHERE id=?",
      args: [
        ...fields,
        now,
        published,
        published,
        Number(!banner && form.has("remove")),
        banner,
        id,
      ],
    });
    if (!result.rowsAffected) return "This article no longer exists.";
  } else {
    const key =
      (fields[0]
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 70)
        .replace(/^-|-$/g, "") || "post") +
      "-" +
      randomUUID().slice(0, 8);
    await db.execute({
      sql: "INSERT INTO posts(title,author,summary,body,updated,published,banner,id) VALUES(?,?,?,?,?,?,?,?)",
      args: [...fields, now, published, banner, key],
    });
  }
  redirect("/" + slug + "?tab=blogs");
}
export async function remove(slug: string, id: string) {
  if (!(await authenticated(slug))) notFound();
  const db = await database();
  await db.batch(
    [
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
  await db.execute({
    sql: "INSERT INTO posts(id,title,author,summary,body,banner,updated) SELECT ?,substr('Copy of '||title,1,160),author,summary,body,banner,? FROM posts WHERE id=?",
    args: [key, Date.now(), id],
  });
  redirect("/" + slug + "?tab=blogs&edit=" + key);
}
