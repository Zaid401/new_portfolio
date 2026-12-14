import { database, allowed, digest } from "@/lib/db";
import { randomUUID } from "node:crypto";
export async function POST(req: Request) {
  if (
    req.headers.get("sec-fetch-site") !== "same-origin" ||
    Number(req.headers.get("content-length") || Infinity) > 2048
  )
    return new Response(null, { status: 403 });
  const { page, visitor, label, source } =
    (await req.json().catch(() => null)) ?? {};
  if (
    (!["/", "/contact", "/blogs", "/blogs/apply"].includes(page) &&
      !/^\/blogs\/[a-z0-9-]{1,100}$/.test(page)) ||
    typeof visitor !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(visitor) ||
    typeof label !== "string" ||
    label.length > 120 ||
    typeof source !== "string"
  )
    return new Response(null, { status: 400 });
  if (!(await allowed("events", 300)))
    return new Response(null, { status: 429 });
  const db = await database();
  await db.execute({
    sql: "INSERT INTO events VALUES(?,?,?,?,?,?,?,?,?)",
    args: [
      randomUUID(),
      Date.now(),
      "site",
      digest(visitor),
      page,
      /^[\w .-]{1,80}$/.test(source) ? source : "other",
      label ? "click" : "view",
      label,
      0,
    ],
  });
  return new Response(null, { status: 204 });
}
