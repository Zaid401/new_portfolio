"use client";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  CodeXml,
  Link2,
  Undo2,
  Redo2,
  FileCode2,
  Text,
} from "lucide-react";
import { EditorContent, useEditor } from "@tiptap/react";
import { TableKit } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { useState, useTransition } from "react";
import { useEffect, type ChangeEvent } from "react";
import {
  SquarePen,
  ArrowLeft,
  ImagePlus,
  Search,
  Tags,
  Send,
  Eye,
  X,
} from "lucide-react";
import RenderMarkdown from "react-markdown";
import gfm from "remark-gfm";
import "./writer.css";
import { profile } from "@/content/portfolio";
import type { Post } from "@/lib/posts";
export default function Editor({
  save,
  item,
  author,
}: {
  /** Server action bound to the signed-in account; returns an error or "". */
  save: (id: string, data: FormData) => Promise<string>;
  item?: Post;
  /** Writers always publish under their own name; the admin may type any byline. */
  author?: string;
}) {
  const [raw, setRaw] = useState(false),
    [source, setSource] = useState(item?.body || ""),
    [error, setError] = useState(""),
    [pending, start] = useTransition();
  const [preview, show] = useState(false),
    [banner, upload] = useState(""),
    [notice, notify] = useState(""),
    [tag, setTag] = useState("");
  const storage =
    "blog-editor-" + (item?.id || "new") + "-" + (item?.updated || 0);
  const [draft, setDraft] = useState({
    title: item?.title || "",
    author: author || item?.author || profile.name,
    summary: item?.summary || "",
    permalink: item?.id || "",
    category: item?.category || "",
    tags: item?.tags || "",
    metaTitle: item?.metaTitle || "",
    metaDescription: item?.metaDescription || "",
    schedule: item?.scheduled
      ? new Date(item.published! + 19800000).toISOString().slice(0, 16)
      : "",
  });
  const [intent, choose] = useState(
    item?.scheduled ? "schedule" : item?.published ? "publish" : "draft",
  );
  const [dirty, markDirty] = useState(false);
  function update(key: keyof typeof draft, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    markDirty(true);
  }
  function field(key: keyof typeof draft) {
    return {
      name: key,
      value: draft[key],
      onChange: (
        event: ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => update(key, event.target.value),
    };
  }
  const permalink =
    draft.permalink ||
    draft.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 90)
      .replace(/^-|-$/g, "");
  const tags = draft.tags.split(",").filter(Boolean);
  function addTag() {
    const value = tag.trim().replaceAll(",", "");
    if (!value) return;
    const next = Array.from(new Set([...tags, value])).join(",");
    if (next.length > 300)
      return setError("Use up to 300 characters for tags.");
    update("tags", next);
    setTag("");
  }
  const [recovery, recover] = useState(false);
  useEffect(() => {
    try {
      recover(!!sessionStorage.getItem(storage));
    } catch {
      notify("Browser recovery unavailable");
    }
  }, [storage]);
  useEffect(() => {
    if (!dirty || pending || recovery) return;
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(storage, JSON.stringify({ draft, source }));
        notify("Text saved in this tab");
      } catch {
        notify("Browser recovery unavailable");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [draft, source, dirty, pending, storage, recovery]);
  useEffect(
    () => () => {
      if (banner) URL.revokeObjectURL(banner);
    },
    [banner],
  );
  function restore(load: boolean) {
    try {
      if (load) {
        const snapshot = JSON.parse(sessionStorage.getItem(storage) || "");
        setDraft(snapshot.draft);
        setSource(snapshot.source);
        setRaw(true);
        markDirty(true);
      } else sessionStorage.removeItem(storage);
    } catch {
      setError("Could not recover this version.");
    }
    recover(false);
  }
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false },
      }),
      TableKit,
      Markdown,
    ],
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setSource(editor.getMarkdown());
      markDirty(true);
    },
    content: item?.body || "",
    contentType: "markdown",
    shouldRerenderOnTransaction: true,
  });
  const chain = () => editor!.chain().focus();
  const buttons = [
    [Bold, "Bold", () => chain().toggleBold().run(), "bold"],
    [Italic, "Italic", () => chain().toggleItalic().run(), "italic"],
    [Heading2, "H2", () => chain().toggleHeading({ level: 2 }).run()],
    [Heading3, "H3", () => chain().toggleHeading({ level: 3 }).run()],
    [Quote, "Quote", () => chain().toggleBlockquote().run(), "blockquote"],
    [List, "Bullets", () => chain().toggleBulletList().run(), "bulletList"],
    [
      ListOrdered,
      "Numbered",
      () => chain().toggleOrderedList().run(),
      "orderedList",
    ],
    [CodeXml, "Code", () => chain().toggleCodeBlock().run(), "codeBlock"],
    [
      Link2,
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
    [Undo2, "Undo", () => chain().undo().run()],
    [Redo2, "Redo", () => chain().redo().run()],
  ] as const;
  return (
    <form
      className="compose writer"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const action =
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ||
          "draft";
        data.set("intent", action);
        data.set("body", source);
        data.set(
          "tags",
          Array.from(new Set([...tags, tag.trim()]))
            .filter(Boolean)
            .join(","),
        );
        if (
          item?.published &&
          action === "draft" &&
          !confirm("Move this article back to a private draft?")
        )
          return;
        start(async () => {
          try {
            const result = await save(item?.id || "", data);
            if (result) return setError(result);
            markDirty(false);
            try {
              sessionStorage.removeItem(storage);
            } catch {}
            window.location.assign("?tab=blogs");
          } catch {
            setError(
              "Could not save the article. Check your connection and try again.",
            );
          }
        });
      }}
    >
      <div className="write-head">
        <SquarePen />
        <div>
          <h1>{item ? "Edit blog" : "Create new blog"}</h1>
          <p>Write, preview and publish your article.</p>
        </div>
        <a href="?tab=blogs">
          <ArrowLeft />
          Back to blogs
        </a>
      </div>
      {recovery && (
        <div className="actions">
          Recover unsaved text from this tab?
          <button type="button" onClick={() => restore(true)}>
            Restore
          </button>
          <button type="button" onClick={() => restore(false)}>
            Discard
          </button>
        </div>
      )}
      <div className="write-grid">
        <div className="write-main">
          <div className="write-pair">
            <label>
              Title *
              <input
                required
                maxLength={160}
                placeholder="What’s your article about?"
                {...field("title")}
              />
            </label>
            <label>
              Slug{" "}
              <input
                name="permalink"
                readOnly={!!item}
                maxLength={90}
                value={permalink}
                placeholder="your-article-url"
                onChange={(e) => update("permalink", e.target.value)}
              />
            </label>
            <label>
              Author *
              <input
                required
                maxLength={80}
                readOnly={!!author}
                title={author ? "Change your name in Profile" : undefined}
                {...field("author")}
              />
            </label>
            <label>
              Category
              <input
                list="categories"
                placeholder="Choose or type a category"
                maxLength={60}
                {...field("category")}
              />
              <datalist id="categories">
                {[
                  "Business",
                  "Career Growth",
                  "Self Growth",
                  "Productivity",
                  "Money",
                  "Leadership",
                  "Growth",
                  "AI & Automation",
                  "Development",
                  "Tech Strategy",
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </datalist>
            </label>
          </div>
          <label>
            Short introduction *<small>{draft.summary.length} / 340</small>
            <textarea
              required
              maxLength={340}
              rows={2}
              placeholder="Give readers a reason to keep reading."
              {...field("summary")}
            />
          </label>
          <div className="write-pair">
            <label className="upload">
              <ImagePlus />
              <span>
                Blog banner (16:9)
                <small>
                  {banner
                    ? "Replace selected image"
                    : "JPG, PNG or WebP up to 3 MB"}
                </small>
              </span>
              <input
                type="file"
                name="banner"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && file.size > 3145728) {
                    e.target.value = "";
                    upload("");
                    return setError("Banner must be under 3 MB.");
                  }
                  upload(file ? URL.createObjectURL(file) : "");
                  setError("");
                }}
              />
            </label>
            <label className="upload">
              <FileCode2 />
              <span>
                Import Markdown<small>Load a .md or .txt file</small>
              </span>
              <input
                type="file"
                accept=".md,.markdown,.txt"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  if (file.size > 480000) return setError("File too large.");
                  if (source && !confirm("Replace the article body?")) return;
                  setSource(await file.text());
                  setRaw(true);
                  show(false);
                  markDirty(true);
                }}
              />
            </label>
          </div>
          {banner && (
            <img className="banner-check" src={banner} alt="Selected banner" />
          )}
          {!!item?.cover && !banner && (
            <label>
              <input name="remove" type="checkbox" /> Remove existing banner
            </label>
          )}
          <div className="writing">
            <div
              className="format toolbar"
              role="group"
              aria-label="Text formatting"
            >
              <button
                type="button"
                className="mode"
                disabled={!editor}
                onClick={() => {
                  show(false);
                  if (raw)
                    editor?.commands.setContent(source, {
                      contentType: "markdown",
                    });

                  setRaw(!raw);
                }}
              >
                {raw ? <Text /> : <FileCode2 />}
                {raw ? "Rich text" : "Markdown"}
              </button>
              <button
                type="button"
                aria-pressed={preview}
                onClick={() => show(!preview)}
              >
                <Eye />
                {preview ? "Continue editing" : "Preview"}
              </button>
              <small>
                {source.trim() ? source.trim().split(/\s+/).length : 0} words
              </small>
              {!preview && !raw && editor && (
                <div className="format">
                  {buttons.map(([Icon, name, run, mark]) => (
                    <button
                      key={name}
                      type="button"
                      title={name}
                      aria-label={name}
                      aria-pressed={
                        mark
                          ? editor.isActive(mark)
                          : name === "H2" || name === "H3"
                            ? editor.isActive("heading", {
                                level: name === "H2" ? 2 : 3,
                              })
                            : undefined
                      }
                      disabled={
                        name === "Undo"
                          ? !editor.can().undo()
                          : name === "Redo"
                            ? !editor.can().redo()
                            : false
                      }
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => run()}
                    >
                      <Icon />
                    </button>
                  ))}
                </div>
              )}
            </div>
            {preview ? (
              <div className="tiptap article-preview">
                <h1>{draft.title}</h1>
                <p>{draft.summary}</p>
                <RenderMarkdown remarkPlugins={[gfm]}>{source}</RenderMarkdown>
              </div>
            ) : raw ? (
              <textarea
                aria-label="Markdown source"
                placeholder="Start writing in Markdown…"
                rows={12}
                value={source}
                onChange={(e) => {
                  markDirty(true);
                  setSource(e.target.value);
                }}
              />
            ) : (
              <EditorContent editor={editor} />
            )}
          </div>
        </div>
        <div className="write-side">
          <section>
            <h2>
              <Send />
              Publish
            </h2>
            {[
              ["publish", "Publish now", "Make the article public."],
              [
                "schedule",
                "Schedule for later",
                "Select a future time in India.",
              ],
              ["draft", "Save as draft", "Keep the article private."],
            ].map(([key, label, detail]) => (
              <label className="radio" key={key}>
                <input
                  type="radio"
                  name="visibility"
                  checked={intent === key}
                  onChange={() => choose(key)}
                />
                <span>
                  {label}
                  <small>{detail}</small>
                </span>
              </label>
            ))}
            {intent === "schedule" && (
              <label>
                Publish at (IST)
                <input type="datetime-local" {...field("schedule")} />
              </label>
            )}
          </section>
          <section>
            <h2>
              <Search />
              SEO
            </h2>
            <p>Customise how your article appears in search.</p>
            <label>
              Meta title<small>{draft.metaTitle.length} / 60</small>
              <input
                placeholder={draft.title || "Search result title"}
                maxLength={60}
                {...field("metaTitle")}
              />
            </label>
            <label>
              Meta description
              <small>{draft.metaDescription.length} / 160</small>
              <textarea
                placeholder="Summarise what the reader will learn."
                rows={3}
                maxLength={160}
                {...field("metaDescription")}
              />
            </label>
          </section>
          <section>
            <h2>
              <Tags />
              Tags
            </h2>
            <input
              aria-label="Add a tag"
              placeholder="Type a tag and press Enter"
              maxLength={45}
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTag();
                }
              }}
            />
            <div className="actions">
              {tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-label={"Remove " + t}
                  onClick={() =>
                    update("tags", tags.filter((x) => x !== t).join(","))
                  }
                >
                  {t}
                  <X />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
      {error && <span role="alert">{error}</span>}
      <div className="actions write-end">
        <p role="status">
          {pending ? "Saving…" : notice || "Text auto-saves in this tab"}
        </p>
        {intent !== "draft" && (
          <button type="submit" disabled={pending || !editor} value="draft">
            Save draft
          </button>
        )}
        <button
          type="submit"
          disabled={pending || !editor}
          className="primary"
          value={intent}
        >
          <Send />
          {intent === "draft"
            ? "Save draft"
            : intent === "schedule"
              ? "Schedule"
              : item?.published && !item.scheduled
                ? "Update article"
                : "Publish"}
        </button>
      </div>
    </form>
  );
}
