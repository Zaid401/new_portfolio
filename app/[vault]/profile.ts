"use server";
import { signedIn } from "./actions";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { updateProfile } from "@/lib/studio";

export async function saveProfile(slug: string, _: string, form: FormData) {
  const pid = await signedIn(slug);
  if (!pid) notFound();
  const result = await updateProfile({ pid, admin: true, name: "Admin" }, form);
  revalidatePath("/" + slug);
  return result;
}
