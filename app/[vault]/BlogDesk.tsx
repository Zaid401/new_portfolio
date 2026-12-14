import Library from "./Library";
import { posts, post } from "@/lib/posts";
import { notFound } from "next/navigation";
import Editor from "./Editor";
import { save, togglePublish, remove, duplicate } from "./publishing";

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
    return <Editor save={save.bind(null, slug)} item={item} />;
  }
  return (
    <Library
      items={await posts(true)}
      base={"/" + slug}
      actions={{
        toggle: togglePublish.bind(null, slug),
        remove: remove.bind(null, slug),
        duplicate: duplicate.bind(null, slug),
      }}
    />
  );
}
