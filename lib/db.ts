import "server-only";
import { createClient } from "@libsql/client";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";

export function digest(value: string) {
  return createHmac("sha256", process.env.APP_SECRET!)
    .update(value)
    .digest("hex");
}
async function connect() {
  const url = process.env.TURSO_DATABASE_URL;
  if (process.env.VERCEL && !url)
    throw Error("Configure Turso for persistent storage");
  const db = createClient({
    url: url || "file:portfolio.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  await db.batch(
    [
      "CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY,created INTEGER,name TEXT,email TEXT,phone TEXT,company TEXT,subject TEXT,message TEXT,handled INTEGER DEFAULT 0)",
      "CREATE TABLE IF NOT EXISTS lead_details(id INTEGER PRIMARY KEY,status TEXT,priority TEXT,notes TEXT,reminder TEXT)",
      "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER)",
      "CREATE TABLE IF NOT EXISTS limits(key TEXT PRIMARY KEY,expires INTEGER,n INTEGER)",
      "CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY,created INTEGER,provider TEXT,visitor TEXT,page TEXT,source TEXT,kind TEXT,label TEXT,value REAL)",
      "CREATE TABLE IF NOT EXISTS post_meta(post_id TEXT PRIMARY KEY,category TEXT,tags TEXT,metaTitle TEXT,metaDescription TEXT)",
      "CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,title TEXT,author TEXT,summary TEXT,body TEXT,banner BLOB,updated INTEGER,published INTEGER)",
      "CREATE TABLE IF NOT EXISTS readers(post TEXT,reader TEXT,liked INTEGER DEFAULT 0, PRIMARY KEY(post,reader))",
      "CREATE INDEX IF NOT EXISTS recent ON events(provider,created)",
    ],
    "write",
  );
  return db;
}
let ready: ReturnType<typeof connect> | undefined;
export function database() {
  return (ready ??= connect().catch((err) => {
    ready = undefined;
    throw err;
  }));
}
export async function allowed(scope: string, max: number) {
  const db = await database();
  const h = await headers();
  const ip = process.env.VERCEL
    ? h.get("x-forwarded-for")?.split(",")[0]
    : "local";
  const now = Date.now();
  const [, result] = await db.batch(
    [
      { sql: "DELETE FROM limits WHERE expires < ?", args: [now] },
      {
        sql: "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET n=n+1 RETURNING n",
        args: [digest(scope + ip), now + 600000],
      },
    ],
    "write",
  );
  return Number(result.rows[0].n) <= max;
}
