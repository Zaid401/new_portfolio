import "server-only";
import { database } from "./db";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { randomUUID } from "node:crypto";

/**
 * Who is acting. The admin can manage every post; a writer only the posts
 * they own, and their byline is always their own profile name.
 */
export type Actor = {
  pid: string;
  admin: boolean;
  name: string;
  /** Writers must confirm their email before anything goes public. */
  confirmed?: boolean;
  email?: string;
};
export const confirmFirst = "Confirm your email address before publishing.";

// SQL fragment: true when the actor may touch the post row in scope.
const mine = "(?::boolean OR owner=?)";
const scope = (a: Actor) => [a.admin, a.pid];

async function image(file: FormDataEntryValue | null, w: number, h: number) {
  if (!(file instanceof File) || !file.size) return null;
  if (
    file.size > 3 * 1024 * 1024 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw new RangeError("Use a PNG, JPEG or WebP up to 3 MB.");
  try {
    return await sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 30000000,
    })
      .rotate()
      .resize(w, h, { fit: "cover" })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    throw new RangeError("Couldn’t process that image. Try another one.");
  }
}

export async function savePost(actor: Actor, id: string, form: FormData) {
  if (!actor.admin) form.set("author", actor.name);
  const fields = ["title", "author", "summary", "body"].map((k) =>
    String(form.get(k) || "").trim(),
  );
  if (fields.some((s, i) => !s || s.length > [160, 80, 340, 120000][i]))
    return "Add a title, author, introduction and article (up to 120,000 characters).";
  let banner: Buffer | null;
  try {
    banner = await image(form.get("banner"), 1600, 900);
  } catch (e) {
    return (e as Error).message;
  }
  const db = await database();
  const now = Date.now();
  const intent = form.get("intent");
  if (!actor.admin && !actor.confirmed && intent !== "draft")
    return confirmFirst;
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
        // SET expressions read the old row, so an already-live post keeps its original publisher.
        sql:
          "UPDATE posts SET title=?,author=?,summary=?,body=?,updated=?,published=CASE WHEN ?::text='publish' AND published<=? THEN published ELSE ?::bigint END,publisher=CASE WHEN ?::bigint IS NULL THEN NULL WHEN ?::text='publish' AND published<=? THEN coalesce(publisher,?) ELSE ?::text END,banner=CASE WHEN ?::boolean THEN NULL ELSE coalesce(?::bytea,banner) END WHERE id=? AND " +
          mine,
        args: [
          ...fields,
          now,
          String(intent),
          now,
          published,
          published,
          String(intent),
          now,
          actor.pid,
          actor.pid,
          !banner && form.has("remove"),
          banner,
          key,
          ...scope(actor),
        ],
      }
    : {
        sql: "INSERT INTO posts(title,author,summary,body,updated,published,publisher,owner,banner,id) VALUES(?,?,?,?,?,?,?,?,?,?)",
        args: [
          ...fields,
          now,
          published,
          published === null ? null : actor.pid,
          actor.pid,
          banner,
          key,
        ],
      };
  try {
    const [result] = await db.batch(
      [
        write,
        {
          sql:
            "INSERT INTO post_meta(post_id,category,tags,\"metaTitle\",\"metaDescription\") SELECT id,?::text,?::text,?::text,?::text FROM posts WHERE id=? AND " +
            mine +
            ' ON CONFLICT(post_id) DO UPDATE SET category=excluded.category,tags=excluded.tags,"metaTitle"=excluded."metaTitle","metaDescription"=excluded."metaDescription"',
          args: [...metadata, key, ...scope(actor)],
        },
      ],
      "write",
    );
    if (!result.rowsAffected) return "This article no longer exists.";
  } catch (error) {
    if (/unique constraint/i.test(String(error)))
      return "This URL is already in use. Please choose another slug.";
    throw error;
  }
  revalidatePath("/blogs", "layout");
  return "";
}

/** Publish a draft now, or take a live or scheduled post back to drafts. */
export async function togglePost(actor: Actor, id: string) {
  const db = await database();
  await db.execute({
    // Unconfirmed writers may still unpublish, but not publish.
    sql:
      "UPDATE posts SET published=CASE WHEN published IS NULL THEN ?::bigint END,publisher=CASE WHEN published IS NULL THEN ?::text END WHERE id=? AND (published IS NOT NULL OR ?::boolean) AND " +
      mine,
    args: [
      Math.floor(Date.now() / 1000) * 1000,
      actor.pid,
      id,
      actor.admin || !!actor.confirmed,
      ...scope(actor),
    ],
  });
  revalidatePath("/blogs", "layout");
}

export async function removePost(actor: Actor, id: string) {
  const db = await database();
  const owned = await db.execute({
    sql: "SELECT 1 FROM posts WHERE id=? AND " + mine,
    args: [id, ...scope(actor)],
  });
  if (!owned.rows.length) return;
  await db.batch(
    [
      { sql: "DELETE FROM post_meta WHERE post_id=?", args: [id] },
      { sql: "DELETE FROM readers WHERE post=?", args: [id] },
      { sql: "DELETE FROM posts WHERE id=?", args: [id] },
    ],
    "write",
  );
  revalidatePath("/blogs", "layout");
}

/** Copies a post the actor may manage into a new draft they own; returns its id. */
export async function duplicatePost(actor: Actor, id: string) {
  const key = "draft-" + randomUUID();
  const db = await database();
  const [copy] = await db.batch(
    [
      {
        sql:
          "INSERT INTO posts(id,title,author,summary,body,banner,updated,owner) SELECT ?::text,substr('Copy of '||title,1,160),author,summary,body,banner,?::bigint,?::text FROM posts WHERE id=? AND " +
          mine,
        args: [key, Date.now(), actor.pid, id, ...scope(actor)],
      },
      {
        sql: 'INSERT INTO post_meta SELECT ?::text,category,tags,"metaTitle","metaDescription" FROM post_meta WHERE post_id=? AND EXISTS(SELECT 1 FROM posts WHERE id=?)',
        args: [key, id, key],
      },
    ],
    "write",
  );
  return copy.rowsAffected ? key : null;
}

/** Banner bytes for a post the actor may manage (drafts included). */
export async function ownCover(actor: Actor, id: string) {
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT banner FROM posts WHERE id=? AND " + mine,
    args: [id, ...scope(actor)],
  });
  const data = rows[0]?.banner;
  return data instanceof Uint8Array
    ? new Response(new Uint8Array(data), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-cache",
        },
      })
    : new Response(null, { status: 404 });
}

export async function updateProfile(actor: Actor, form: FormData) {
  const [name, username, bio, website, location, niche] = [
    "name",
    "username",
    "bio",
    "website",
    "location",
    "niche",
  ].map((k) => String(form.get(k) || "").trim());
  const followers = Number(form.get("followers") || 0);
  if (!name || name.length > 80)
    return "Add a display name (up to 80 characters).";
  if (!/^[a-z0-9_]{3,30}$/i.test(username))
    return "Usernames use 3–30 letters, numbers or underscores.";
  if (bio.length > 280) return "Keep the bio under 280 characters.";
  if (!Number.isSafeInteger(followers) || followers < 0)
    return "Followers must be a whole number.";
  if (website && (website.length > 200 || !/^https?:\/\/\S+$/i.test(website)))
    return "Website must start with http:// or https://.";
  if (location.length > 80) return "Keep the location under 80 characters.";
  if (niche.length > 60) return "Keep the niche under 60 characters.";
  let avatar: Buffer | null;
  try {
    avatar = await image(form.get("avatar"), 512, 512); // centre-cropped 1:1
  } catch (e) {
    return (e as Error).message;
  }
  const db = await database();
  try {
    await db.batch(
      [
        {
          // Only the admin sets the verified badge; writers can't verify themselves.
          sql: "UPDATE profiles SET name=?,username=?,bio=?,followers=?,website=?,location=?,niche=?,verified=CASE WHEN ?::boolean THEN ?::int ELSE verified END,avatar=CASE WHEN ?::boolean THEN NULL ELSE coalesce(?::bytea,avatar) END,edited=? WHERE pid=?",
          args: [
            name,
            username.toLowerCase(),
            bio || null,
            followers,
            website || null,
            location || null,
            niche || null,
            actor.admin,
            Number(form.has("verified")),
            !avatar && form.has("removeAvatar"),
            avatar,
            Date.now(),
            actor.pid,
          ],
        },
        // Writers' bylines follow their display name.
        {
          sql: "UPDATE posts SET author=? WHERE owner=? AND ?::text<>'admin'",
          args: [name, actor.pid, actor.pid],
        },
      ],
      "write",
    );
  } catch (error) {
    if (/unique constraint/i.test(String(error)))
      return "That username is taken. Try another.";
    throw error;
  }
  revalidatePath("/blogs", "layout");
  return "saved";
}
