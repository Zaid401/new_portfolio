"use server";
import { signedIn } from "./actions";
import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  savePost,
  togglePost,
  removePost,
  duplicatePost,
  type Actor,
} from "@/lib/studio";

async function admin(slug: string): Promise<Actor> {
  const pid = await signedIn(slug);
  if (!pid) notFound();
  return { pid, admin: true, name: "Admin" };
}
export async function save(slug: string, id: string, form: FormData) {
  return savePost(await admin(slug), id, form);
}
export async function togglePublish(slug: string, id: string) {
  await togglePost(await admin(slug), id);
  revalidatePath("/" + slug);
}
export async function remove(slug: string, id: string) {
  await removePost(await admin(slug), id);
  redirect("/" + slug + "?tab=blogs");
}
export async function duplicate(slug: string, id: string) {
  const key = await duplicatePost(await admin(slug), id);
  redirect("/" + slug + "?tab=blogs" + (key ? "&edit=" + key : ""));
}
