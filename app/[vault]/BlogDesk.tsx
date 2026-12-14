import { Plus, ArrowUpRight, Trash2, Pencil } from "lucide-react";
import { posts, post } from "@/lib/posts";
import { notFound } from "next/navigation";
import Editor from "./Editor";
import { Button } from "@/components/base/buttons/button";
import { remove } from "./publishing";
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
  const items = await posts(true);
  return (
    <>
      <div className="tools">
        <strong>Blogs</strong>
        <a target="_blank" rel="noreferrer" href="/blogs">
          View blog <ArrowUpRight />
        </a>
        <a href="?tab=blogs&edit=new">
          <Plus />
          New article
        </a>
      </div>
      {!items.length && (
        <div className="mail">
          No articles yet. Start a draft or import a Markdown file.
        </div>
      )}
      {items.map((p) => (
        <div key={p.id} className="mail">
          <small>
            {p.published ? "Published" : "Draft"} · {p.author} · {p.views} views
            · {p.likes} likes
          </small>
          <strong>{p.title}</strong>
          <p>{p.summary}</p>
          <div className="tools">
            <details className="delete-post">
              <summary>
                <Trash2 />
                Delete
              </summary>
              <form action={remove.bind(null, slug, p.id)}>
                Permanently delete this article and its stats?{" "}
                <Button type="submit" variant="danger" size="small">
                  Confirm deletion
                </Button>
              </form>
            </details>
            {!!p.published && (
              <a href={"/blogs/" + p.id} target="_blank" rel="noreferrer">
                Read <ArrowUpRight />
              </a>
            )}
            <a href={"?tab=blogs&edit=" + p.id}>
              <Pencil />
              Edit
            </a>
          </div>
        </div>
      ))}
    </>
  );
}
