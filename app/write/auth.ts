"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { allowed, database, digest } from "@/lib/db";
import {
  checkPassword,
  hashPassword,
  startSession,
  writerCookie,
  currentWriter,
  sendConfirmation,
  sendReset,
  consume,
} from "@/lib/writers";
import { niches } from "./niches";

export async function signUp(_: string, data: FormData) {
  const [name, username, email, password, confirm, picked, website, bio] = [
    "name",
    "username",
    "email",
    "password",
    "confirm",
    "niche",
    "website",
    "bio",
  ].map((k) => String(data.get(k) || "").trim());
  if (!name || name.length > 80) return "Add your name (up to 80 characters).";
  if (!/^[a-z0-9_]{3,30}$/i.test(username))
    return "Usernames use 3–30 letters, numbers or underscores.";
  if (!/^\S+@[^@\s]+\.\S+$/.test(email) || email.length > 254)
    return "Enter a valid email address.";
  if (password.length < 10 || password.length > 200)
    return "Use a password of at least 10 characters.";
  if (password !== confirm) return "The two passwords don’t match.";
  // "Other" lets a writer name a niche that isn't in the list.
  const niche =
    picked === "Other"
      ? String(data.get("customNiche") || "")
          .trim()
          .replace(/\s+/g, " ")
      : picked;
  if (picked === "Other" && (niche.length < 2 || niche.length > 40))
    return "Describe your niche in 2–40 characters.";
  if (picked !== "Other" && !(niches as readonly string[]).includes(niche))
    return "Choose your primary niche.";
  if (website && (website.length > 200 || !/^https?:\/\/\S+$/i.test(website)))
    return "Links must start with http:// or https://.";
  if (!bio || bio.length > 160)
    return "Add a short bio (up to 160 characters).";
  if (!data.has("agree")) return "Please agree to the editorial guidelines.";
  if (!(await allowed("signup", 5)))
    return "Too many sign-ups from this network. Try again in ten minutes.";
  const pid = "w_" + randomUUID();
  const db = await database();
  try {
    await db.batch(
      [
        {
          sql: "INSERT INTO profiles(pid,role,name,username,niche,website,bio,edited) VALUES(?,'writer',?,?,?,?,?,?)",
          args: [
            pid,
            name,
            username.toLowerCase(),
            niche,
            website || null,
            bio,
            Date.now(),
          ],
        },
        {
          sql: "INSERT INTO accounts(pid,email,hash,created) VALUES(?,?,?,?)",
          args: [
            pid,
            email.toLowerCase(),
            await hashPassword(password),
            Date.now(),
          ],
        },
      ],
      "write",
    );
  } catch (error) {
    const text = String(error);
    if (/profiles[._]username/.test(text))
      return "That username is taken. Try another.";
    if (/accounts[._]email/.test(text))
      return "An account with this email already exists. Sign in instead.";
    throw error;
  }
  await startSession(pid);
  // A failed email shouldn't block the account; the studio offers a resend.
  await sendConfirmation(pid, email.toLowerCase());
  redirect("/write?tab=profile");
}

export async function signIn(_: string, data: FormData) {
  const email = String(data.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(data.get("password") || "");
  if (!(await allowed("writer-login", 8)))
    return "Too many attempts. Try again in ten minutes.";
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT pid,hash FROM accounts WHERE email=?",
    args: [email],
  });
  // Hash even when the email is unknown so timing doesn't reveal accounts.
  const ok = await checkPassword(
    password,
    rows.length ? String(rows[0].hash) : "00:" + "0".repeat(128),
  );
  if (!rows.length || !ok) return "Invalid email or password.";
  await startSession(String(rows[0].pid), data.has("remember"));
  redirect("/write");
}

export async function signOut() {
  const jar = await cookies();
  const db = await database();
  await db.execute({
    sql: "DELETE FROM sessions WHERE token=?",
    args: [digest(jar.get(writerCookie)?.value ?? "")],
  });
  jar.set(writerCookie, "", { path: "/write", maxAge: 0 });
  redirect("/write/signin");
}

export async function resendConfirmation(_: string) {
  const writer = await currentWriter();
  if (!writer) redirect("/write/signin");
  if (writer.confirmed) return "Your email is already confirmed.";
  if (!(await allowed("confirm-" + writer.pid, 3)))
    return "We’ve sent a few already. Check your inbox and spam, or try again in ten minutes.";
  return (await sendConfirmation(writer.pid, writer.email!))
    ? "sent"
    : "We couldn’t send the email right now. Please try again later.";
}

export async function requestReset(_: string, data: FormData) {
  const email = String(data.get("email") || "")
    .trim()
    .toLowerCase();
  if (!/^\S+@[^@\s]+\.\S+$/.test(email)) return "Enter a valid email address.";
  if (!(await allowed("reset", 5)))
    return "Too many requests. Try again in ten minutes.";
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT pid FROM accounts WHERE email=?",
    args: [email],
  });
  // Same answer either way, so the form can't be used to find accounts.
  if (rows.length) await sendReset(String(rows[0].pid), email);
  return "sent";
}

export async function resetPassword(_: string, data: FormData) {
  const token = String(data.get("token") || "");
  const password = String(data.get("password") || "");
  if (password.length < 10 || password.length > 200)
    return "Use a password of at least 10 characters.";
  if (password !== String(data.get("confirm") || ""))
    return "The two passwords don’t match.";
  const pid = await consume(token, "reset");
  if (!pid)
    return "This reset link has expired or was already used. Request a new one.";
  const db = await database();
  await db.batch(
    [
      // Opening the emailed link also proves the address, so confirm it.
      {
        sql: "UPDATE accounts SET hash=?,confirmed=coalesce(confirmed,?) WHERE pid=?",
        args: [await hashPassword(password), Date.now(), pid],
      },
      // Sign out every other device.
      { sql: "DELETE FROM sessions WHERE profile=?", args: [pid] },
    ],
    "write",
  );
  await startSession(pid);
  redirect("/write?reset=1");
}
