"use client";

import {
  useId,
  useState,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  type MouseEvent,
} from "react";

import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Filter,
  ListChecks,
  Search,
  Users,
  Bell,
  ChevronRight,
  LayoutDashboard,
  Moon,
  Sun,
  X,
  Inbox,
  BookOpen,
  MousePointerClick,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";
import "./glassy-dashboard.css";

import { useGSAP } from "@gsap/react";

import { gsap } from "gsap";

import "@fontsource-variable/manrope";

export interface GlassyDashboardProps {
  backgroundImage?: string;
  backgroundCredit?: { label: string; href: string };
  workspaceName?: string;
  panelFrost?: number;
  initialTheme?: "light" | "dark";
}
const periods = ["7 days", "30 days", "90 days"] as const;
const number = new Intl.NumberFormat("en-US");
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
}).format;
const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
}).format;

type ChartTone = "coral" | "ink" | "teal" | "ochre";
type CountFormat = "number" | "usd" | "compact" | "percent";

const formatCount: Record<CountFormat, (value: number) => string> = {
  number: (value) => number.format(Math.round(value)),
  usd,
  compact: usdCompact,
  percent: (value) => `${value.toFixed(1)}%`,
};

function Counter({
  value,
  format = "number",
}: {
  value: number;
  format?: CountFormat;
}) {
  const text = formatCount[format](value);
  return (
    <>
      <span data-gd-count={value} data-format={format} aria-hidden="true">
        {text}
      </span>
      <span className="gd-sr">{text}</span>
    </>
  );
}

function Legend({
  entries,
}: {
  entries: { label: string; tone: ChartTone }[];
}) {
  return (
    <div className="gd-legend">
      {entries.map(({ label, tone }) => (
        <span key={label}>
          <i data-tone={tone} aria-hidden="true" />
          {label}
        </span>
      ))}
    </div>
  );
}

type Stack = { label: string; lower: number; upper: number };

function StackChart({
  items,
  labels,
  tones,
  format,
  title,
}: {
  items: Stack[];
  labels: [string, string];
  tones: [ChartTone, ChartTone];
  format: (value: number) => string;
  title: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max =
    Math.max(1, ...items.map((item) => item.lower + item.upper)) * 1.11;
  const selected = active === null ? undefined : items[active];

  return (
    <figure className="gd-stack" aria-label={title}>
      <div className="gd-stack-meta">
        <Legend
          entries={labels.map((label, index) => ({
            label,
            tone: tones[index],
          }))}
        />
        {selected && (
          <span className="gd-chart-readout">
            {selected.label} · {format(selected.lower + selected.upper)}
          </span>
        )}
      </div>
      <div
        className="gd-stack-plot"
        style={{ "--gd-series-count": items.length } as CSSProperties}
        onMouseLeave={() => setActive(null)}
      >
        {items.map((item, index) => (
          <button
            type="button"
            className="gd-stack-column"
            key={item.label}
            aria-label={`${item.label}: ${format(item.lower)} ${labels[0]}, ${format(item.upper)} ${labels[1]}`}
            aria-pressed={active === index}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            onMouseEnter={() => setActive(index)}
            onClick={() => setActive(index)}
          >
            <span className="gd-stack-track" aria-hidden="true">
              <span
                className="gd-stack-bar"
                style={{
                  height: `${((item.lower + item.upper) / max) * 100}%`,
                }}
              >
                <i data-tone={tones[1]} style={{ flexGrow: item.upper }} />
                <i data-tone={tones[0]} style={{ flexGrow: item.lower }} />
              </span>
            </span>
            <span className="gd-stack-label" aria-hidden="true">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </figure>
  );
}

function Panel({
  title,
  subtitle,
  action,
  className = "",
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`gd-panel ${className}`} data-gd-enter>
      <header className="gd-panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

type MetricProps = {
  title: string;
  icon: ReactNode;
  value: number;
  format?: CountFormat;
  change?: string;
  detail?: string;
  tone?: "teal" | "coral";
};

function Metric({
  title,
  icon,
  value,
  format,
  change,
  detail,
  tone,
}: MetricProps) {
  return (
    <article className="gd-metric" data-tone={tone} data-gd-enter>
      <div className="gd-metric-head">
        <span>{title}</span>
        <span className="gd-metric-icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <strong className="gd-metric-value">
        <Counter value={value} format={format} />
      </strong>
      <div className="gd-metric-caption">
        {change && (
          <span className="gd-delta" data-attention={tone === "coral"}>
            {change.startsWith("−") ? (
              <ArrowDownRight aria-hidden="true" />
            ) : (
              <ArrowUpRight aria-hidden="true" />
            )}
            {change}
          </span>
        )}
        <span>{detail ?? "vs prior period"}</span>
      </div>
    </article>
  );
}

function Badge({ status }: { status: string }) {
  const color =
    status === "Complete" || status === "Running"
      ? "teal"
      : status === "Needs review" || status === "Exceptions"
        ? "coral"
        : "ink";
  return (
    <span className="gd-status" data-state={color}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}

function Activity({ recentActivity }: { recentActivity: Entry[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const show = recentActivity.filter(
    (item) =>
      [item.event, item.source, item.status]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (status === "All statuses" || item.status === status),
  );

  return (
    <Panel
      title="Recent enquiries"
      className="gd-activity"
      action={
        <div className="gd-table-tools">
          <label className="gd-search">
            <Search aria-hidden="true" />
            <input
              type="search"
              placeholder="Search enquiries"
              aria-label="Search enquiries"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="gd-filter">
            <Filter aria-hidden="true" />
            <select
              aria-label="Filter activity"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {["All statuses", "Complete", "Needs review"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
      }
    >
      <div className="gd-table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Subject</th>
              <th scope="col">From</th>
              <th scope="col">Status</th>
              <th scope="col">Time</th>
            </tr>
          </thead>
          <tbody>
            {show.map((item) => (
              <tr key={item.id}>
                <td>{item.event}</td>
                <td>{item.source}</td>
                <td>
                  <Badge status={item.status} />
                </td>
                <td>{item.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {show.length === 0 && (
        <p className="gd-empty" role="status">
          No matching activity.
        </p>
      )}
    </Panel>
  );
}

type Day = { day: string; visitors: number; views: number };
type Entry = {
  event: string;
  source: string;
  status: string;
  time: string;
  id: number;
};
export function PortfolioSummary({
  rows,
  clicks,
  total,
  pending,
  previous,
  streams,
  recent,
  provider,
}: {
  rows: Day[];
  clicks: number;
  total: number;
  pending: number;
  previous: number;
  streams: number[];
  recent: Entry[];
  provider: string;
}) {
  const views = rows.reduce((n, r) => n + r.views, 0);
  const change = previous
    ? Math.round((100 * (views - previous)) / previous)
    : null;
  const activity = rows.map((row) => ({
    label: row.day.slice(5),
    lower: row.visitors,
    upper: row.views - row.visitors,
  }));
  const stride = Math.ceil(rows.length / 8);
  const bars = Array.from(
    { length: Math.ceil(rows.length / stride) },
    (_, i) => {
      const group = activity.slice(i * stride, (i + 1) * stride);
      return {
        label: group[0].label,
        lower: group.reduce((n, r) => n + r.lower, 0),
        upper: group.reduce((n, r) => n + r.upper, 0),
      };
    },
  );
  return (
    <div className="gd-command-grid">
      <Panel
        title="Page views"
        className="gd-balance"
        action={
          <span className="gd-unit">
            {provider === "site" ? "Site" : "Vercel"}
          </span>
        }
      >
        <div className="gd-balance-number">
          <Counter value={views} />
        </div>
        <div className="gd-balance-change">
          {change === null ? (
            "No views in the previous period"
          ) : (
            <>
              <span className="gd-delta" data-attention={change < 0}>
                {change < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
                {change}%
              </span>{" "}
              vs prior period
            </>
          )}
        </div>
        <div className="gd-balance-actions">
          <a className="gd-primary" href="#traffic">
            View sources <ArrowUpRight />
          </a>
          <button
            className="gd-secondary"
            onClick={() =>
              saveCsv("portfolio-traffic.csv", [
                ["Date (IST)", "Views", "Visitors"],
                ...rows.map((r) => [r.day, r.views, r.visitors]),
              ])
            }
          >
            Export CSV <Download />
          </button>
        </div>
        <div className="gd-streams">
          {["Home", "Contact", "Blogs"].map((name, i) => (
            <div key={name}>
              <span>{name}</span>
              <strong>{number.format(streams[i])}</strong>
            </div>
          ))}
        </div>
      </Panel>
      <div className="gd-summary">
        <Metric
          title="Visitors today"
          value={rows.at(-1)?.visitors || 0}
          icon={<Users />}
          tone="teal"
          detail={provider === "site" ? "Unique tabs" : "Unique devices"}
        />
        <Metric
          title="Site clicks"
          value={clicks}
          icon={<MousePointerClick />}
          detail={"Last " + rows.length + " days"}
        />
        <Metric
          title="Enquiries"
          value={total}
          icon={<Inbox />}
          tone="coral"
          detail="All time"
        />
        <Metric
          title="Open"
          value={pending}
          icon={<ListChecks />}
          detail="Awaiting review"
        />
      </div>
      <Panel
        title="Traffic activity"
        subtitle={
          (stride === 1 ? "Daily" : stride + "-day intervals") + " · India time"
        }
        className="gd-command-chart"
      >
        <StackChart
          items={bars}
          labels={["First daily views", "Repeat"]}
          tones={["ink", "teal"]}
          format={number.format}
          title="Traffic by date"
        />
      </Panel>
      <div className="gd-command-side">
        <Panel title="Enquiries handled" className="gd-capacity">
          <div className="gd-capacity-track">
            <span
              className="gd-fill"
              style={{
                width: (total ? ((total - pending) * 100) / total : 0) + "%",
              }}
            />
          </div>
          <div className="gd-capacity-label">
            <span>
              <strong>{total - pending}</strong> handled
            </span>
            <span>{total} received</span>
          </div>
        </Panel>
        <Panel
          title="Inbox"
          subtitle="Projects and writer applications"
          className="gd-approvals"
        >
          <div className="gd-approval-content">
            <span className="gd-list-icon">
              <Inbox />
            </span>
            <div>
              <strong>
                {pending ? pending + " awaiting review" : "All caught up"}
              </strong>
              <small>Manage enquiries</small>
            </div>
            <a
              className="gd-icon-button"
              href="?tab=enquiries"
              aria-label="Open inbox"
            >
              <ArrowUpRight />
            </a>
          </div>
        </Panel>
      </div>
      <Activity recentActivity={recent} />
    </div>
  );
}
function useNavigationReducedMotion(motion: boolean) {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced || !motion;
}

gsap.registerPlugin(useGSAP);

const views = [
  {
    id: "overview",
    label: "Overview",
    short: "Overview",
    icon: LayoutDashboard,
    description: "Traffic, sources and enquiries at a glance.",
    prompt: "Search your workspace",
  },
  {
    id: "enquiries",
    label: "Enquiries",
    short: "Enquiries",
    icon: Inbox,
    description: "Client briefs and writer applications.",
    prompt: "Find a view or report",
  },
  {
    id: "blogs",
    label: "Blogs",
    short: "Blogs",
    icon: BookOpen,
    description: "Write, edit and publish your articles.",
    prompt: "Find a view or report",
  },
] as const;
type View = (typeof views)[number]["id"];
function saveCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function Dock({
  active,
  side = false,
  select,
}: {
  active: View;
  side?: boolean;
  select: (view: View) => void;
}) {
  const nav = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = nav.current;
    const indicator = marker.current;
    if (!container || !indicator) return;
    const adjust = () => {
      const current = container.querySelector<HTMLElement>(
        '[aria-current="page"]',
      );
      if (!current) return;
      indicator.style.width = `${current.offsetWidth}px`;
      indicator.style.height = `${current.offsetHeight}px`;
      indicator.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
      indicator.dataset.ready = "true";
    };
    const observer = new ResizeObserver(adjust);
    observer.observe(container);
    container.querySelectorAll("a").forEach((link) => observer.observe(link));
    adjust();
    return () => observer.disconnect();
  }, [active]);

  const onSelect = (event: MouseEvent<HTMLAnchorElement>, id: View) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    event.preventDefault();
    select(id);
  };

  return (
    <nav
      ref={nav}
      className={side ? "gd-dock gd-dock-side" : "gd-dock gd-dock-bottom"}
      aria-label={side ? "Workspace shortcuts" : "Workspace views"}
    >
      <span ref={marker} className="gd-dock-indicator" aria-hidden="true" />
      {views.map(({ id, label, short, icon: Icon }) => (
        <a
          href={`?tab=${id}`}
          key={id}
          aria-label={label}
          aria-current={active === id ? "page" : undefined}
          onClick={(event) => onSelect(event, id)}
        >
          <Icon aria-hidden="true" />
          <span className="gd-dock-text" aria-hidden="true">
            {label}
          </span>
          <span className="gd-dock-short" aria-hidden="true">
            {short}
          </span>
          {side && (
            <span className="gd-dock-tip" aria-hidden="true">
              {label}
            </span>
          )}
        </a>
      ))}
    </nav>
  );
}

function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const label = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.querySelector("input")?.focus();
  }, []);
  return (
    <dialog
      className="gd-dialog"
      ref={ref}
      aria-labelledby={label}
      onClose={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <section className="gd-dialog-inner">
        <header>
          <h2 id={label}>{title}</h2>
          <button
            type="button"
            className="gd-icon-button"
            aria-label="Close dialog"
            onClick={() => ref.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  );
}

function QuickActions({
  workspaceName,
  select,
  close,
}: {
  workspaceName: string;
  select: (view: View) => void;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const exact = views.find((v) => v.id === query.trim().toLowerCase());
  const results = exact
    ? [exact]
    : views.filter((view) =>
        terms.every((term) =>
          `${view.label} ${view.description} ${view.prompt}`
            .toLowerCase()
            .includes(term),
        ),
      );
  return (
    <Dialog title={"Search " + workspaceName} close={close}>
      <label className="gd-search gd-command-input">
        <Search aria-hidden="true" />
        <input
          type="search"
          aria-label="Find a dashboard view"
          placeholder="Find a view or report"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="gd-quick-list">
        {results.map(({ label, id, description, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              close();
              select(id);
            }}
          >
            <Icon aria-hidden="true" />
            <div>
              <strong>{label}</strong>
              <small>{description}</small>
            </div>
            <ChevronRight aria-hidden="true" />
          </button>
        ))}
        {results.length === 0 && (
          <p className="gd-empty" role="status">
            No matching views.
          </p>
        )}
      </div>
    </Dialog>
  );
}

export default function GlassyDashboard({
  view,
  days,
  provider,
  reviewCount,
  signOut,
  children,
  workspaceName = "LAKSHAY",
  panelFrost = 12,
  initialTheme = "light",
  backgroundImage = "/studio.webp",
  backgroundCredit = {
    label: "Photo by GoodLifeConstruction",
    href: "https://unsplash.com/photos/e0oJLc5FYsg",
  },
}: GlassyDashboardProps & {
  view: View;
  days: number;
  provider: string;
  reviewCount: number;
  signOut: () => Promise<void>;
  children: ReactNode;
}) {
  const router = useRouter();
  const period = days + " days";
  const [theme, setTheme] = useState(initialTheme);
  const [modal, setModal] = useState<"search" | "notifications" | null>(null);
  const [readNotices, setReadNotices] = useState(false);
  const selectView = (next: View) => router.push("?tab=" + next);
  const close = () => setModal(null);
  useEffect(() => {
    let stored;
    try {
      stored = localStorage.getItem("desk-theme");
    } catch {}
    if (stored === "dark" || stored === "light") setTheme(stored);
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setModal("search");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const root = useRef<HTMLDivElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const reduced = useNavigationReducedMotion(true);
  useEffect(() => {
    scrollArea.current?.scrollTo({ top: 0 });
    if (root.current && root.current.getBoundingClientRect().top < -20)
      root.current.scrollIntoView({ block: "start" });
  }, [view, days, provider]);

  useGSAP(
    () => {
      const layer = content.current;
      if (!layer) return;
      const counts = layer.querySelectorAll<HTMLElement>("[data-gd-count]");
      gsap.set(layer, { clearProps: "opacity,filter" });
      if (reduced) {
        counts.forEach((el) => {
          el.textContent = formatCount[el.dataset.format as CountFormat](
            Number(el.dataset.gdCount),
          );
        });
        return;
      }
      const animate = gsap.timeline({ defaults: { ease: "power3.out" } });
      animate.fromTo(
        layer,
        { opacity: 0.55, filter: "blur(5px)" },
        {
          opacity: 1,
          filter: "blur(0px)",
          clearProps: "opacity,filter",
          duration: 0.32,
        },
        0,
      );
      animate.from(
        "[data-gd-enter]",
        {
          y: 18,
          opacity: 0,
          stagger: 0.045,
          duration: 0.5,
          clearProps: "transform,opacity",
        },
        0.035,
      );
      const bars = layer.querySelectorAll(".gd-stack-bar");
      const line = layer.querySelector(".gd-line-reveal");
      const ring = layer.querySelector(".gd-donut-draw");
      const meters = layer.querySelectorAll(".gd-fill");
      if (bars.length)
        animate.from(
          bars,
          {
            scaleY: 0,
            stagger: 0.034,
            duration: 0.46,
            clearProps: "transform",
          },
          0.17,
        );
      if (line)
        animate.fromTo(
          line,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.74,
            clearProps: "clipPath",
          },
          0.14,
        );
      if (ring)
        animate.fromTo(
          ring,
          { attr: { "stroke-dasharray": "0 100" } },
          { attr: { "stroke-dasharray": "100 0" }, duration: 0.76 },
          0.16,
        );
      if (meters.length)
        animate.from(
          meters,
          {
            scaleX: 0,
            duration: 0.58,
            stagger: 0.045,
            clearProps: "transform",
          },
          0.18,
        );
      counts.forEach((el, index) => {
        const value = Number(el.dataset.gdCount);
        const format = formatCount[el.dataset.format as CountFormat];
        const counter = { value: 0 };
        animate.to(
          counter,
          {
            value,
            duration: 0.75,
            onUpdate: () => {
              el.textContent = format(counter.value);
            },
          },
          0.09 + index * 0.02,
        );
      });
    },
    {
      scope: content,
      dependencies: [view, period, provider, reduced],
      revertOnUpdate: true,
    },
  );

  const current = views.find((item) => item.id === view)!;
  return (
    <div
      className={theme === "dark" ? "gd-app dark" : "gd-app"}
      data-theme={theme}
      ref={root}
      style={
        {
          "--gd-panel-frost": Math.max(0, Math.min(36, panelFrost)) + "px",
        } as CSSProperties
      }
    >
      <img
        className="gd-background"
        src={backgroundImage}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
      />
      <div className="gd-surround">
        <header className="gd-top">
          <div className="gd-brand">
            <span className="gd-logo" aria-hidden="true">
              <svg viewBox="0 0 52 40" fill="currentColor">
                <path d="M11 4H21L12 28H21L18 36H0ZM27 4H52L49 12H30L29 16H47L40 36H21L24 28H33L35 24H19Z" />
              </svg>
            </span>
            <div>
              <strong>{workspaceName}</strong>
              <small>Workspace</small>
            </div>
          </div>
          <button
            type="button"
            className="gd-ask"
            aria-label={"Search " + workspaceName + " views"}
            onClick={() => setModal("search")}
          >
            <span className="gd-orb" aria-hidden="true" />
            <span className="gd-prompt" key={view}>
              {current.prompt}
            </span>
            <Search aria-hidden="true" className="gd-ask-search" />
          </button>
          <div className="gd-top-actions">
            <button
              title={
                theme === "light"
                  ? "Switch to dark theme"
                  : "Switch to light theme"
              }
              type="button"
              className="gd-icon-button"
              aria-label={
                theme === "light"
                  ? "Switch to dark theme"
                  : "Switch to light theme"
              }
              onClick={() => {
                const next = theme === "light" ? "dark" : "light";
                try {
                  localStorage.setItem("desk-theme", next);
                } catch {}
                setTheme(next);
              }}
            >
              {theme === "light" ? (
                <Moon aria-hidden="true" />
              ) : (
                <Sun aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="gd-icon-button gd-notices"
              aria-label="Notifications"
              onClick={() => {
                setReadNotices(true);
                setModal("notifications");
              }}
            >
              <Bell aria-hidden="true" />
              {!readNotices && reviewCount > 0 && <i aria-hidden="true" />}
            </button>
            <form action={signOut}>
              <button
                type="submit"
                className="gd-icon-button"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut />
              </button>
            </form>
          </div>
        </header>

        <div className="gd-stage-wrap">
          <Dock active={view} side select={selectView} />
          <main className="gd-stage">
            <div className="gd-stage-scroll" ref={scrollArea}>
              <header className="gd-view-head">
                <div>
                  <h1>{current.label}</h1>
                  <p>{current.description}</p>
                </div>
                <div className="gd-view-actions">
                  {view === "overview" && (
                    <>
                      <button
                        className="gd-secondary"
                        onClick={() =>
                          router.push(
                            "?days=" +
                              days +
                              "&feed=" +
                              (provider === "site" ? "vercel" : "site"),
                          )
                        }
                      >
                        {provider === "site"
                          ? "Vercel Analytics"
                          : "Site activity"}
                      </button>
                      <div
                        className="gd-period"
                        role="group"
                        aria-label="Reporting period"
                      >
                        {periods.map((item) => (
                          <button
                            type="button"
                            key={item}
                            aria-pressed={item === period}
                            onClick={() =>
                              router.push(
                                "?days=" + parseInt(item) + "&feed=" + provider,
                              )
                            }
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </>
                  )}{" "}
                </div>
              </header>
              <div
                className="gd-content"
                ref={content}
                key={view}
                data-view={view}
              >
                {children}{" "}
              </div>
            </div>
          </main>
          <Dock active={view} select={selectView} />
        </div>
        <footer className="gd-footer">
          <span>Kota · IST</span>
          {backgroundCredit && (
            <a href={backgroundCredit.href} target="_blank" rel="noreferrer">
              {backgroundCredit.label}
              <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </footer>
      </div>

      {modal === "search" && (
        <QuickActions
          workspaceName={workspaceName}
          select={selectView}
          close={close}
        />
      )}
      {modal === "notifications" && (
        <Dialog title="Notifications" close={close}>
          <div className="gd-quick-list">
            <button
              onClick={() => {
                close();
                selectView("enquiries");
              }}
            >
              <Inbox />
              <div>
                <strong>
                  {reviewCount
                    ? reviewCount + " open enquiries"
                    : "No open enquiries"}
                </strong>
                <small>View inbox</small>
              </div>
              <ChevronRight />
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
