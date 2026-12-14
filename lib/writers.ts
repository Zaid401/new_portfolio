import "server-only";
import { cookies } from "next/headers";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { database, digest } from "./db";
import type { Actor } from "./studio";
import { sendMail, linkMail } from "./mail";
import { absolute } from "./search";

export const writerCookie = "writer_session";

// 32 MiB per hash: strong, but light enough for serverless sign-ups.
function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 32768, maxmem: 64 * 1024 * 1024 },
      (e, k) => (e ? reject(e) : resolve(k)),
    ),
  );
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await derive(password, salt)).toString("hex");
}
export async function checkPassword(password: string, stored: string) {
  const [salt, hex] = stored.split(":");
  const key = await derive(password, salt);
  return timingSafeEqual(key, Buffer.from(hex, "hex"));
}

/** `remember`: stay signed in for 30 days; otherwise until the browser closes (max 1 day). */
export async function startSession(pid: string, remember = true) {
  const life = remember ? 30 * 86400000 : 86400000;
  const token = randomBytes(32).toString("hex");
  const db = await database();
  await db.batch(
    [
      { sql: "DELETE FROM sessions WHERE expires<=?", args: [Date.now()] },
      {
        sql: "INSERT INTO sessions(token,expires,profile) VALUES(?,?,?)",
        args: [digest(token), Date.now() + life, pid],
      },
    ],
    "write",
  );
  (await cookies()).set(writerCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: remember ? life / 1000 : undefined,
    path: "/write",
  });
}

/** The signed-in writer, or null. Admin sessions never count as writers. */
export async function currentWriter(): Promise<Actor | null> {
  const token = (await cookies()).get(writerCookie)?.value;
  if (!token) return null;
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT profiles.pid,name,email,confirmed FROM sessions JOIN profiles ON profiles.pid=profile JOIN accounts ON accounts.pid=profiles.pid WHERE token=? AND expires>? AND role='writer'",
    args: [digest(token), Date.now()],
  });
  return rows.length
    ? {
        pid: String(rows[0].pid),
        admin: false,
        name: String(rows[0].name),
        email: String(rows[0].email),
        confirmed: !!rows[0].confirmed,
      }
    : null;
}

type Kind = "confirm" | "reset";
const lifetime: Record<Kind, number> = {
  confirm: 2 * 86400000,
  reset: 3600000,
};

/** Creates a single-use link token; earlier tokens of the same kind stop working. */
async function issue(pid: string, kind: Kind) {
  const token = randomBytes(32).toString("base64url");
  const db = await database();
  await db.batch(
    [
      {
        sql: "DELETE FROM tokens WHERE expires<=? OR (pid=? AND kind=?)",
        args: [Date.now(), pid, kind],
      },
      {
        sql: "INSERT INTO tokens(hash,pid,kind,expires) VALUES(?,?,?,?)",
        args: [digest(token), pid, kind, Date.now() + lifetime[kind]],
      },
    ],
    "write",
  );
  return token;
}
/** Returns the token's writer and deletes it, or null if unknown or expired. */
export async function consume(token: string, kind: Kind) {
  const db = await database();
  const { rows } = await db.execute({
    sql: "DELETE FROM tokens WHERE hash=? AND kind=? RETURNING pid,expires",
    args: [digest(token), kind],
  });
  return rows.length && Number(rows[0].expires) > Date.now()
    ? String(rows[0].pid)
    : null;
}
/** Checks a token without using it up (to show the reset form). */
export async function peek(token: string, kind: Kind) {
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT 1 FROM tokens WHERE hash=? AND kind=? AND expires>?",
    args: [digest(token), kind, Date.now()],
  });
  return rows.length > 0;
}

export async function sendConfirmation(pid: string, email: string) {
  const url = absolute("/write/confirm?token=" + (await issue(pid, "confirm")));
  return sendMail(
    linkMail(
      email,
      "Confirm your Field Notes writer account",
      "Thanks for joining Field Notes. Confirm your email address so you can publish your articles.",
      "Confirm email",
      url,
      "This link works once and expires in 48 hours. If you didn’t sign up, you can ignore this email.",
    ),
  );
}
export async function sendReset(pid: string, email: string) {
  const url = absolute("/write/reset?token=" + (await issue(pid, "reset")));
  return sendMail(
    linkMail(
      email,
      "Reset your Field Notes password",
      "Someone asked to reset the password for your Field Notes writer account.",
      "Choose a new password",
      url,
      "This link works once and expires in 1 hour. If you didn’t ask for it, ignore this email and your password stays the same.",
    ),
  );
}
