"use client";
import { exportCsv } from "./exportCsv";
import OptionSelect from "@/components/OptionSelect";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import VerifiedSeal from "@/components/VerifiedSeal";
import {
  Plus,
  ArrowUpRight,
  Trash2,
  Pencil,
  BookOpen,
  Eye,
  Heart,
  FileText,
  Search,
  Download,
  Copy,
  Send,
  Undo2,
} from "lucide-react";
import type { Post } from "@/lib/posts";
/** Server actions, already bound to whoever is signed in (admin or writer). */
export type LibraryActions = {
  toggle: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  duplicate: (id: string) => Promise<void>;
};
import { date, Metrics } from "./Metrics";
type Article = Omit<Post, "body">;
function state(p: Article) {
  return p.scheduled ? "Scheduled" : p.published ? "Published" : "Draft";
}
function Banner({ base, item }: { base: string; item: Article }) {
  return item.cover ? (
    <span
      className="thumb"
      style={{
        backgroundImage:
          "url(" +
          base +
          "/cover/" +
          encodeURIComponent(item.id) +
          "?v=" +
          item.updated +
          ")",
      }}
    />
  ) : (
    <span className="thumb">
      <FileText />
    </span>
  );
}
function PublishButton({
  live,
  compact,
  locked,
}: {
  live: boolean;
  compact?: boolean;
  locked?: boolean;
}) {
  const { pending } = useFormStatus();
  const label = live ? "Unpublish" : "Publish";
  return (
    <button
      className={compact && !live ? "primary" : undefined}
      disabled={pending || (!live && locked)}
      aria-label={compact ? label : undefined}
      title={
        live
          ? "Move back to drafts"
          : locked
            ? "Confirm your email to publish"
            : "Publish now"
      }
    >
      {live ? <Undo2 /> : <Send />}
      {!compact && (pending ? (live ? "Unpublishing…" : "Publishing…") : label)}
    </button>
  );
}
function Toggle({
  toggle,
  item,
  compact,
  locked,
}: {
  toggle: LibraryActions["toggle"];
  item: Article;
  compact?: boolean;
  locked?: boolean;
}) {
  const live = !!item.published;
  return (
    <form
      action={toggle.bind(null, item.id)}
      onSubmit={(e) => {
        if (
          live &&
          !confirm(
            item.scheduled
              ? "Cancel the scheduled publish and move this back to drafts?"
              : "Unpublish this article? It will disappear from the blog.",
          )
        )
          e.preventDefault();
      }}
    >
      <PublishButton live={live} compact={compact} locked={locked} />
    </form>
  );
}
function Publisher({ item }: { item: Article }) {
  if (!item.publisher) return null;
  return (
    <p className="publisher">
      {item.scheduled ? "Scheduled by" : "Published by"}{" "}
      <b>
        {item.publisherRole === "admin"
          ? "Admin"
          : item.publisherName || "Former writer"}
        {!!item.publisherVerified && <VerifiedSeal />}
      </b>
      {item.publisherUsername && (
        <small>
          · {item.publisherRole === "admin" && item.publisherName + " · "}@
          {item.publisherUsername}
        </small>
      )}
    </p>
  );
}
export default function Library({
  base,
  items,
  actions,
  writer,
  canPublish = true,
}: {
  /** Path that serves draft covers: "/<admin slug>" or "/write". */
  base: string;
  items: Article[];
  actions: LibraryActions;
  writer?: boolean;
  canPublish?: boolean;
}) {
  const [query, search] = useState(""),
    [status, filter] = useState(""),
    [author, choose] = useState(""),
    [order, sort] = useState("updated"),
    [id, select] = useState(""),
    [page, go] = useState(0);
  const rows = items
    .filter(
      (p) =>
        (!status || state(p) === status) &&
        (!author || author === p.author) &&
        [p.title, p.summary, p.author, p.category || "", p.tags || ""]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      order === "views"
        ? b.views - a.views
        : order === "likes"
          ? b.likes - a.likes
          : b.updated - a.updated,
    );
  const list = rows.slice(page * 8, page * 8 + 8),
    p = list.find((r) => r.id === id) || list[0];
  function download() {
    exportCsv("blogs.csv", [
      ["Title", "Author", "Status", "Views", "Likes"],
      ...rows.map((r) => [r.title, r.author, state(r), r.views, r.likes]),
    ]);
  }
  return (
    <>
      <div className="tools">
        <div>
          <h1>
            Blogs <em>{items.length}</em>
          </h1>
          <p>Manage drafts, publish articles and track reader activity.</p>
        </div>
        <a href="/blogs" target="_blank" rel="noreferrer">
          View blog <ArrowUpRight />
        </a>
        <a href="?tab=blogs&edit=new">
          <Plus />
          New article
        </a>
      </div>
      <Metrics
        items={[
          [BookOpen, "Total blogs", items.length],
          [Eye, "Total views", items.reduce((n, r) => n + r.views, 0)],
          [Heart, "Total likes", items.reduce((n, r) => n + r.likes, 0)],
          [FileText, "Drafts", items.filter((r) => !r.published).length],
        ]}
      />
      <div className="controls" onChangeCapture={() => go(0)}>
        <label>
          <Search />
          <input
            type="search"
            aria-label="Search blogs"
            placeholder="Search blogs…"
            onChange={(e) => {
              go(0);
              search(e.target.value);
            }}
          />
        </label>
        <OptionSelect
          aria-label="Status"
          defaultValue=""
          options={[
            ["", "All statuses"],
            "Published",
            "Scheduled",
            "Draft",
          ]}
          onChange={(v) => {
            go(0);
            filter(v);
          }}
        />
        {!writer && (
          <OptionSelect
            aria-label="Author"
            defaultValue=""
            options={[
              ["", "All authors"],
              ...Array.from(new Set(items.map((r) => r.author))),
            ]}
            onChange={(v) => {
              go(0);
              choose(v);
            }}
          />
        )}
        <OptionSelect
          aria-label="Sort"
          defaultValue="updated"
          options={[
            ["updated", "Recently updated"],
            ["views", "Most viewed"],
            ["likes", "Most liked"],
          ]}
          onChange={(v) => {
            go(0);
            sort(v);
          }}
        />
        <button onClick={download} disabled={!rows.length}>
          <Download />
          Export
        </button>
      </div>
      {!p ? (
        <section className="card">
          {items.length
            ? "No matching articles."
            : "No articles yet. Create a draft or import Markdown to get started."}
        </section>
      ) : (
        <div className="split">
          <section className="card records">
            <h2>Blogs ({rows.length})</h2>
            {list.map((r) => (
              <div className="row" key={r.id}>
                <button
                  className="pick"
                  aria-pressed={p.id === r.id}
                  onClick={() => {
                    select(r.id);
                    if (matchMedia("(max-width: 1100px)").matches)
                      document.getElementById("detail")?.scrollIntoView();
                  }}
                >
                  <Banner base={base} item={r} />
                  <span>
                    <b>{r.title}</b>
                    <small>{r.summary}</small>
                  </span>
                  <mark>{state(r)}</mark>
                  <span>
                    {r.views} views
                    <small>{date.format(r.updated).split(",")[0]}</small>
                  </span>
                </button>
                <Toggle
                  locked={!canPublish}
                  toggle={actions.toggle}
                  item={r}
                  compact
                />
              </div>
            ))}
            {rows.length > 8 && (
              <div className="actions">
                <button disabled={!page} onClick={() => go(page - 1)}>
                  Previous
                </button>
                {page + 1} / {Math.ceil(rows.length / 8)}
                <button
                  disabled={(page + 1) * 8 >= rows.length}
                  onClick={() => go(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </section>
          <section className="card detail" key={p.id} id="detail">
            <div className="identity">
              <Banner base={base} item={p} />
              <div>
                <h2>{p.title}</h2>
                <mark>{state(p)}</mark>
              </div>
            </div>
            <div className="brief">
              <b>{p.author}</b>
              <p>Updated {date.format(p.updated)}</p>
              {!!p.published && (
                <p>
                  {p.scheduled ? "Scheduled" : "Published"}{" "}
                  {date.format(p.published)}
                </p>
              )}
              <Publisher item={p} />
              <p>Slug · {p.id}</p>
            </div>
            <div className="actions">
              <Eye />
              {p.views} views <Heart />
              {p.likes} likes
            </div>
            <div className="brief">
              <b>Excerpt</b>
              <p>{p.summary}</p>
            </div>
            <div className="actions">
              <a className="primary" href={"?tab=blogs&edit=" + p.id}>
                <Pencil />
                Edit blog
              </a>
              <Toggle locked={!canPublish} toggle={actions.toggle} item={p} />
              {!!p.published && !p.scheduled && (
                <a href={"/blogs/" + p.id} target="_blank" rel="noreferrer">
                  <ArrowUpRight />
                  View live
                </a>
              )}
              <form action={actions.duplicate.bind(null, p.id)}>
                <button>
                  <Copy />
                  Duplicate
                </button>
              </form>
              <form
                action={actions.remove.bind(null, p.id)}
                onSubmit={(e) => {
                  if (
                    !confirm("Permanently delete this article and its stats?")
                  )
                    e.preventDefault();
                }}
              >
                <button>
                  <Trash2 />
                  Delete
                </button>
              </form>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
