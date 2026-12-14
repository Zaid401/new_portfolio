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
export async function authenticated(slug: string) {
  check(slug);
  const token = (await cookies()).get(cookie)?.value;
  if (!token) return false;
  const db = await database();
  return !!(
    await db.execute({
      sql: "SELECT 1 FROM sessions WHERE token=? AND expires>?",
      args: [digest(token), Date.now()],
    })
  ).rows.length;
}
export async function login(slug: string, data: FormData) {
  check(slug);
  if (!(await allowed("login", 8))) redirect("/" + slug + "?error=limit");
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
    redirect("/" + slug + "?error=invalid");
  const token = randomBytes(32).toString("hex");
  const db = await database();
  await db.batch(
    [
      { sql: "DELETE FROM sessions WHERE expires<=?", args: [Date.now()] },
      {
        sql: "INSERT INTO sessions VALUES(?,?)",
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
export async function toggle(slug: string, id: number) {
  if (!(await authenticated(slug))) notFound();
  const db = await database();
  await db.execute({
    sql: "UPDATE enquiries SET handled=1-handled WHERE id=?",
    args: [id],
  });
  revalidatePath("/" + slug);
}
