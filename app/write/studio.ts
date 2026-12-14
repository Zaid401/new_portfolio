"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentWriter } from "@/lib/writers";
import {
  savePost,
  togglePost,
  removePost,
  duplicatePost,
  updateProfile,
} from "@/lib/studio";

async function writer() {
  const actor = await currentWriter();
  if (!actor) redirect("/write/signin");
  return actor;
}
export async function save(id: string, form: FormData) {
  return savePost(await writer(), id, form);
}
export async function toggle(id: string) {
  await togglePost(await writer(), id);
  revalidatePath("/write");
}
export async function remove(id: string) {
  await removePost(await writer(), id);
  redirect("/write?tab=blogs");
}
export async function duplicate(id: string) {
  const key = await duplicatePost(await writer(), id);
  redirect("/write?tab=blogs" + (key ? "&edit=" + key : ""));
}
export async function saveProfile(_: string, form: FormData) {
  const result = await updateProfile(await writer(), form);
  revalidatePath("/write");
  return result;
}
