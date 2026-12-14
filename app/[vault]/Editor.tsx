"use client";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { useState, useTransition } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import type { Post } from "@/lib/posts";
import { save } from "./publishing";
export default function Editor({ slug, item }: { slug: string; item?: Post }) {
  const [raw, setRaw] = useState(false),
    [source, setSource] = useState(item?.body || ""),
    [error, setError] = useState(""),
    [pending, start] = useTransition();
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false },
      }),
      Markdown,
    ],
    immediatelyRender: false,
    content: item?.body || "",
    contentType: "markdown",
    shouldRerenderOnTransaction: true,
  });
  const chain = () => editor!.chain().focus();
  const buttons = [
    ["Bold", () => chain().toggleBold().run(), "bold"],
    ["Italic", () => chain().toggleItalic().run(), "italic"],
    ["H2", () => chain().toggleHeading({ level: 2 }).run()],
    ["H3", () => chain().toggleHeading({ level: 3 }).run()],
    ["Quote", () => chain().toggleBlockquote().run(), "blockquote"],
    ["Bullets", () => chain().toggleBulletList().run(), "bulletList"],
    ["Numbered", () => chain().toggleOrderedList().run(), "orderedList"],
    ["Code", () => chain().toggleCodeBlock().run(), "codeBlock"],
    [
      "Link",
      () => {
        const href = prompt(
          "URL (leave blank to unlink)",
          editor?.getAttributes("link").href || "https://",
        );
        if (href === "") chain().unsetLink().run();
        else if (href && /^https?:\/\//i.test(href))
          chain().extendMarkRange("link").setLink({ href }).run();
      },
      "link",
    ],
    ["Undo", () => chain().undo().run()],
    ["Redo", () => chain().redo().run()],
  ] as const;
  return (
    <form
      className="compose mail"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        data.set("body", raw ? source : editor?.getMarkdown() || "");
        data.set(
          "intent",
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ||
            "draft",
        );
        start(async () => {
          try {
            setError(await save(slug, item?.id || "", data));
          } catch {
            setError(
              "Unable to save. Please check your session and try again.",
            );
          }
        });
      }}
    >
      <div className="tools">
        <strong>{item ? "Edit article" : "New article"}</strong>
        <a href="?tab=blogs">Cancel</a>
      </div>
      <Input
        label="Title"
        name="title"
        isRequired
        maxLength={160}
        defaultValue={item?.title}
      />
      <Input
        label="Author"
        name="author"
        isRequired
        maxLength={80}
        defaultValue={item?.author || "Lakshay Saxena"}
      />
      <Input
        label="Short introduction"
        name="summary"
        isRequired
        maxLength={340}
        defaultValue={item?.summary}
      />
      <label>
        Banner · 16:9 · up to 3 MB{" "}
        <input
          type="file"
          name="banner"
          accept="image/jpeg,image/webp,image/png"
          onChange={(e) =>
            e.target.setCustomValidity(
              (e.target.files?.[0]?.size || 0) > 3145728
                ? "Choose a smaller banner."
                : "",
            )
          }
        />
      </label>
      {!!item?.cover && (
        <label>
          <input type="checkbox" name="remove" /> Remove current banner
        </label>
      )}
      <label>
        Import Markdown{" "}
        <input
          type="file"
          accept=".md,.markdown,.txt"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (f.size > 480000) return setError("File too large.");
            if (
              (raw ? source : editor?.getText()) &&
              !confirm("Replace the article body?")
            )
              return;
            setSource(await f.text());
            setRaw(true);
          }}
        />
      </label>
      <div className="format">
        <Button
          type="button"
          variant="secondary"
          isDisabled={!editor}
          onClick={() => {
            if (raw)
              editor?.commands.setContent(source, { contentType: "markdown" });
            else setSource(editor?.getMarkdown() || "");
            setRaw(!raw);
          }}
        >
          {raw ? "Rich text" : "Markdown"}
        </Button>
        {!raw &&
          editor &&
          buttons.map(([name, run, mark]) => (
            <Button
              key={name}
              type="button"
              size="small"
              variant={mark && editor.isActive(mark) ? "primary" : "ghost"}
              onClick={() => run()}
            >
              {name}
            </Button>
          ))}
      </div>
      {raw ? (
        <textarea
          aria-label="Markdown source"
          rows={18}
          value={source}
          onChange={(e) => setSource(e.target.value)}
        />
      ) : (
        <EditorContent editor={editor} />
      )}
      {error && <span role="alert">{error}</span>}
      <div className="format">
        <Button
          type="submit"
          value="draft"
          variant="secondary"
          disabled={pending || !editor}
        >
          {item?.published ? "Unpublish to draft" : "Save draft"}
        </Button>
        <Button type="submit" value="publish" disabled={pending || !editor}>
          {item?.published ? "Update article" : "Publish"}
        </Button>
      </div>
    </form>
  );
}
