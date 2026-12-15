"use server";
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { database, allowed, digest } from "@/lib/db";
const cookie = "desk_session";
function check(slug: string) {
  if (!slug || slug !== process.env.ADMIN_SLUG) notFound();
}
/** The signed-in profile id ("admin" today; writer accounts later), or null. */
export async function signedIn(slug: string) {
  check(slug);
  const token = (await cookies()).get(cookie)?.value;
  if (!token) return null;
  const db = await database();
  const { rows } = await db.execute({
    // Writer sessions share this table; only an admin session opens the desk.
    sql: "SELECT profile FROM sessions WHERE token=? AND expires>? AND profile='admin'",
    args: [digest(token), Date.now()],
  });
  return rows.length ? String(rows[0].profile) : null;
}
export async function authenticated(slug: string) {
  return !!(await signedIn(slug));
}
/** Returns an error message, or redirects into the desk on success. */
export async function login(slug: string, _: string, data: FormData) {
  check(slug);
  if (!(await allowed("login", 8)))
    return "Too many attempts. Try again in ten minutes.";
  const [salt, hex] = process.env.ADMIN_HASH!.split(":");
  const password = String(data.get("password") ?? "");
  const key = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 131072, maxmem: 256 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    ),
  );
  if (
    !timingSafeEqual(key, Buffer.from(hex, "hex")) ||
    String(data.get("email")).trim().toLowerCase() !== process.env.ADMIN_EMAIL
  )
    return "Invalid email or password.";
  const token = randomBytes(32).toString("hex");
  const db = await database();
  await db.batch(
    [
      { sql: "DELETE FROM sessions WHERE expires<=?", args: [Date.now()] },
      {
        sql: "INSERT INTO sessions(token,expires,profile) VALUES(?,?,'admin')",
        args: [digest(token), Date.now() + 28800000],
      },
    ],
    "write",
  );
  (await cookies()).set(cookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 28800,
    path: "/" + slug,
  });
  redirect("/" + slug);
}
export async function logout(slug: string) {
  check(slug);
  const jar = await cookies();
  const db = await database();
  await db.execute({
    sql: "DELETE FROM sessions WHERE token=?",
    args: [digest(jar.get(cookie)?.value ?? "")],
  });
  jar.set(cookie, "", { path: "/" + slug, maxAge: 0 });
  redirect("/" + slug);
}

export async function updateLead(slug: string, id: number, data: FormData) {
  if (!(await authenticated(slug))) notFound();
  const [status, priority, notes, reminder] = [
    "status",
    "priority",
    "notes",
    "reminder",
  ].map((key) => String(data.get(key) || ""));
  if (
    ![
      "New",
      "In review",
      "Follow-up",
      "Qualified",
      "Handled",
      "Archived",
    ].includes(status) ||
    !["High", "Medium", "Low"].includes(priority) ||
    notes.length > 4000 ||
    (reminder && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(reminder))
  )
    throw Error("Invalid enquiry details");
  const db = await database();
  await db.batch(
    [
      {
        sql: "UPDATE enquiries SET handled=? WHERE id=?",
        args: [Number(["Handled", "Archived"].includes(status)), id],
      },
      {
        sql: "INSERT INTO lead_details(id,status,priority,notes,reminder) SELECT id,?::text,?::text,?::text,?::text FROM enquiries WHERE id=? ON CONFLICT(id) DO UPDATE SET status=excluded.status,priority=excluded.priority,notes=excluded.notes,reminder=excluded.reminder",
        args: [status, priority, notes, reminder, id],
      },
    ],
    "write",
  );
  revalidatePath("/" + slug);
}
