import Library from "./Library";
import { posts, post } from "@/lib/posts";
import { notFound } from "next/navigation";
import Editor from "./Editor";

export default async function BlogDesk({
  slug,
  edit,
}: {
  slug: string;
  edit?: string;
}) {
  if (edit) {
    const item = edit === "new" ? undefined : await post(edit, true);
    if (edit !== "new" && !item) notFound();
    return <Editor slug={slug} item={item} />;
  }
  return <Library items={await posts(true)} slug={slug} />;
}
