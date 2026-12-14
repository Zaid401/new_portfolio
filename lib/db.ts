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
      // pid/name/... are named so they never clash with posts columns in joins.
      "CREATE TABLE IF NOT EXISTS profiles(pid TEXT PRIMARY KEY,role TEXT NOT NULL CHECK(role IN ('admin','writer')),name TEXT NOT NULL,username TEXT NOT NULL UNIQUE COLLATE NOCASE,bio TEXT,avatar BLOB,followers INTEGER NOT NULL DEFAULT 0,website TEXT,location TEXT,verified INTEGER NOT NULL DEFAULT 0,edited INTEGER)",
      "INSERT OR IGNORE INTO profiles(pid,role,name,username,verified,edited) VALUES('admin','admin','Lakshay Saxena','lakshay',1,0)",
      // Writer logins; the admin signs in with ADMIN_EMAIL/ADMIN_HASH instead.
      "CREATE TABLE IF NOT EXISTS accounts(pid TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE COLLATE NOCASE,hash TEXT NOT NULL,created INTEGER)",
      // One-time email links (confirm / reset); only a hash of the token is stored.
      "CREATE TABLE IF NOT EXISTS tokens(hash TEXT PRIMARY KEY,pid TEXT NOT NULL,kind TEXT NOT NULL,expires INTEGER NOT NULL)",
    ],
    "write",
  );
  // Columns added after launch: ALTER TABLE ADD COLUMN isn't idempotent, so check first.
  const missing = async (table: string, column: string) =>
    !(await db.execute("PRAGMA table_info(" + table + ")")).rows.some(
      (r) => r.name === column,
    );
  if (await missing("posts", "publisher"))
    await db.batch(
      [
        "ALTER TABLE posts ADD COLUMN publisher TEXT",
        "UPDATE posts SET publisher='admin' WHERE published IS NOT NULL",
      ],
      "write",
    );
  if (await missing("posts", "owner"))
    await db.batch(
      [
        "ALTER TABLE posts ADD COLUMN owner TEXT",
        "UPDATE posts SET owner='admin'",
      ],
      "write",
    );
  if (await missing("profiles", "niche"))
    await db.execute("ALTER TABLE profiles ADD COLUMN niche TEXT");
  if (await missing("accounts", "confirmed"))
    await db.execute("ALTER TABLE accounts ADD COLUMN confirmed INTEGER");
  if (await missing("sessions", "profile"))
    await db.execute(
      "ALTER TABLE sessions ADD COLUMN profile TEXT NOT NULL DEFAULT 'admin'",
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
