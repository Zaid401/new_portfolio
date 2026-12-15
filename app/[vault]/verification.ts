"use server";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authenticated } from "./actions";
import { database } from "@/lib/db";

/** Grant or remove a writer's verified badge. */
export async function setVerified(slug: string, pid: string, on: boolean) {
  if (!(await authenticated(slug))) notFound();
  const db = await database();
  await db.execute({
    // Only writers with a confirmed email can be verified.
    sql: "UPDATE profiles SET verified=? WHERE pid=? AND role='writer' AND (?::int=0 OR EXISTS(SELECT 1 FROM accounts WHERE accounts.pid=profiles.pid AND confirmed IS NOT NULL))",
    args: [Number(on), pid, Number(on)],
  });
  revalidatePath("/" + slug);
  revalidatePath("/blogs", "layout");
}
