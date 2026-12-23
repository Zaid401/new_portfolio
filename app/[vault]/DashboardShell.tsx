"use client";
import {
  useRef,
  useState,
  useEffect,
  useTransition,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Skeleton from "./Skeleton";
import {
  LayoutDashboard,
  Inbox,
  BookOpen,
  LogOut,
  Search,
  PanelLeft,
  Menu,
  X,
  ChevronRight,
  ArrowUpRight,
  UserRound,
  BadgeCheck,
} from "lucide-react";
import Notifications, { type Alert } from "./Notifications";
const tabs = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "enquiries", label: "Enquiries", Icon: Inbox },
  { id: "blogs", label: "Blogs", Icon: BookOpen },
  { id: "writers", label: "Writers", Icon: BadgeCheck },
  { id: "profile", label: "Profile", Icon: UserRound },
] as const;
type Tab = (typeof tabs)[number]["id"];
const writerTabs: readonly Tab[] = ["blogs", "profile"];
export default function DashboardShell({
  view,
  reviewCount,
  signOut,
  writer,
  alerts = [],
  children,
}: {
  /** Recent items for the bell's dropdown (admin only). */
  alerts?: Alert[];
  view: Tab;
  reviewCount: number;
  /** Writer studio: only their blogs and profile, no enquiries. */
  writer?: { name: string };
  signOut: () => Promise<void>;
  children: ReactNode;
}) {
  const [compact, setCompact] = useState(false);
  const visible = writer ? tabs.filter((t) => writerTabs.includes(t.id)) : tabs;
  const drawer = useRef<HTMLDialogElement>(null),
    confirm = useRef<HTMLDialogElement>(null),
    searchDialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  // Tabs, filters and paging are all "?…" links or GET forms. Navigating on the
  // client lets a skeleton stand in while the server renders the next view.
  const router = useRouter();
  const [loading, startLoading] = useTransition();
  const [target, setTarget] = useState<Tab>(view);
  const current = loading ? target : view;
  function open(search: string) {
    const next = new URLSearchParams(search).get("tab");
    setTarget(
      tabs.find((t) => t.id === next)?.id ?? (writer ? "blogs" : "overview"),
    );
    for (const dialog of [drawer, confirm, searchDialog]) dialog.current?.close();
    startLoading(() => router.push(location.pathname + search));
  }
  function followLink(e: MouseEvent) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    const href = (e.target as Element).closest("a")?.getAttribute("href");
    if (!href?.startsWith("?")) return;
    e.preventDefault();
    open(href);
  }
  function followForm(e: FormEvent) {
    const form = e.target as HTMLFormElement;
    // Server action and onSubmit forms are left alone.
    if (
      e.defaultPrevented ||
      form.getAttribute("action") ||
      form.method !== "get"
    )
      return;
    e.preventDefault();
    const fields = new FormData(form) as unknown as Record<string, string>;
    open("?" + new URLSearchParams(fields));
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !writer &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        searchDialog.current?.showModal();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [writer]);
  const sidebar = (
    <div className="side-inner">
      <div className="desk-brand">
        <svg viewBox="0 0 52 40" aria-hidden>
          <path d="M11 4H21L12 28H21L18 36H0ZM27 4H52L49 12H30L29 16H47L40 36H21L24 28H33L35 24H19Z" />
        </svg>
        <div>
          {writer ? writer.name : "Lakshay Saxena"}
          <small>{writer ? "Writer studio" : "Admin dashboard"}</small>
        </div>
        <button
          className="phone-only"
          aria-label="Close sidebar"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
      </div>
      <nav aria-label="Dashboard">
        <small>Workspace</small>
        {visible.map(({ id, label, Icon }) => (
          <a
            key={id}
            aria-current={current === id ? "page" : undefined}
            aria-label={label}
            title={label}
            href={"?tab=" + id}
          >
            <Icon />
            <span>{label}</span>
            {id === "enquiries" && reviewCount > 0 && <b>{reviewCount}</b>}
          </a>
        ))}
      </nav>
      <button
        className="exit"
        aria-label="Sign out"
        title="Sign out"
        onClick={() => {
          drawer.current?.close();
          confirm.current?.showModal();
        }}
      >
        <LogOut />
        <span>Sign out</span>
      </button>
    </div>
  );
  return (
    <div
      className="desk dark"
      data-compact={compact}
      onClick={followLink}
      onSubmit={followForm}
    >
      <aside>{sidebar}</aside>
      <dialog
        ref={drawer}
        className="drawer"
        aria-label="Sidebar"
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close();
        }}
      >
        {sidebar}
      </dialog>
      <main>
        <div className="desk-top">
          <button
            className="wide-only"
            aria-label="Toggle sidebar"
            aria-expanded={!compact}
            onClick={() => setCompact(!compact)}
          >
            <PanelLeft />
          </button>
          <button
            className="phone-only"
            aria-label="Open sidebar"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu />
          </button>
          <span>Portfolio</span>
          <ChevronRight size={14} />
          <b>{tabs.find((t) => t.id === current)?.label}</b>
          {!writer && (
            <>
              <button
                className="finder"
                aria-label="Search workspace"
                onClick={() => searchDialog.current?.showModal()}
              >
                <Search />
                <span>Search workspace</span>
                <kbd>Ctrl K</kbd>
              </button>
              <Notifications alerts={alerts} openCount={reviewCount} />
            </>
          )}
        </div>
        <div className="desk-body" aria-busy={loading}>
          {loading ? <Skeleton view={current} /> : children}
        </div>
      </main>
      <dialog ref={confirm} className="popup" aria-labelledby="exit-title">
        <LogOut />
        <h2 id="exit-title">Sign out of your dashboard?</h2>
        <p>You’ll need to sign in again to continue.</p>
        <form action={signOut}>
          <button
            autoFocus
            type="button"
            onClick={() => confirm.current?.close()}
          >
            Cancel
          </button>
          <button className="accent" type="submit">
            Sign out
          </button>
        </form>
      </dialog>
      <dialog ref={searchDialog} className="popup" aria-label="Search workspace">
        <form method="get">
          <input type="hidden" name="tab" value="enquiries" />
          <input
            autoFocus
            type="search"
            name="search"
            aria-label="Search"
            placeholder="Find a page or search enquiries"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={() => searchDialog.current?.close()}
          >
            <X />
          </button>
        </form>
        {tabs
          .filter((t) =>
            t.label.toLowerCase().includes(query.trim().toLowerCase()),
          )
          .map(({ id, label, Icon }) => (
            <a href={"?tab=" + id} key={id}>
              <Icon />
              {label}
            </a>
          ))}
        {query.trim() && (
          <a href={"?tab=enquiries&search=" + encodeURIComponent(query)}>
            <ArrowUpRight />
            Search enquiries for “{query}”
          </a>
        )}
      </dialog>
    </div>
  );
}
