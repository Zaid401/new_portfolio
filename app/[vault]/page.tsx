import BlogDesk from "./BlogDesk";
import "@fontsource-variable/inter";
import {
  RiBarChartLine,
  RiInboxLine,
  RiLockLine,
  RiQuillPenLine,
  RiShieldCheckLine,
  RiShieldKeyholeLine,
  RiTimeLine,
} from "@remixicon/react";
import AuthShell, { AuthIntro } from "@/app/write/AuthShell";
import { AdminSigninForm } from "@/app/write/AuthForm";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { database } from "@/lib/db";
import { signedIn, login, logout } from "./actions";
import ProfileForm from "./ProfileForm";
import Writers from "./Writers";
import type { Alert } from "./Notifications";
import { saveProfile } from "./profile";
import { profile, avatarUrl } from "@/lib/profiles";

import { Plot, Export } from "./Charts";
import DashboardShell from "./DashboardShell";
import {
  Users,
  Eye,
  MousePointerClick,
  Inbox,
  Globe,
  Files,
  Clock,
  Gauge,
  CalendarDays,
  ChevronDown,
  ArrowUpRight,
  Check,
  RotateCcw,
} from "lucide-react";
import "./desk.css";
import "./workspace.css";
import Enquiries from "./Enquiries";
import { Metrics } from "./Metrics";

export const metadata = {
  title: "Private workspace",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
const panel = "card";
const dayMs = 86400000;
const offset = 19800000;

function Sources({ rows }: { rows: { label: string; total: number }[] }) {
  const total = rows.reduce((sum, r) => sum + r.total, 0);
  const parts = rows.slice(0, 4);
  if (rows.length > 4)
    parts.push({
      label: "Other sources",
      total: rows.slice(4).reduce((sum, r) => sum + r.total, 0),
    });
  const colors = ["#ed7648", "#f6b58c", "#b0806b", "#908883", "#59524f"];
  let end = 0;
  const stops = parts.map((r, i) => {
    const start = end;
    end += (100 * r.total) / total;
    return colors[i] + " " + start + "% " + end + "%";
  });
  return (
    <div className="sources">
      <div style={{ background: "conic-gradient(" + stops.join(",") + ")" }}>
        <span>
          <b>{total}</b>Views
        </span>
      </div>
      <ul>
        {parts.map((r, i) => (
          <li key={i}>
            <i style={{ background: colors[i] }} />
            {r.label}
            <b>{Math.round((r.total / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
function Ranking({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; n: number; total: number }[];
}) {
  return (
    <section className={panel}>
      <h2>
        {title === "Pages" ? (
          <Files />
        ) : title === "Traffic sources" ? (
          <Globe />
        ) : (
          <MousePointerClick />
        )}
        {title}
      </h2>
      {rows.length === 0 && <span>No activity yet</span>}
      {title === "Traffic sources" && rows.length > 0 && (
        <Sources rows={rows} />
      )}
      {title.startsWith("Button clicks") &&
        rows.map((row) => {
          // Built with a unit-separator so labels containing "·" stay intact.
          const [page, label, source] = row.label.split("\u001f");
          return (
            <div className="click-row" key={row.label}>
              <div>
                <b title={label}>{label}</b>
                <small>
                  {page} · {source}
                </small>
              </div>
              <span>
                <b>{row.total}</b> total
                <small>{row.n} unique</small>
              </span>
              <meter
                min={0}
                max={rows[0].n}
                value={row.n}
                aria-label={label + " on " + page}
              />
            </div>
          );
        })}
      {title !== "Traffic sources" &&
        !title.startsWith("Button clicks") &&
        rows.map((row) => (
          <div className="grid gap-2" key={row.label}>
            <div className="flex flex-wrap justify-between gap-2">
              <span>{row.label}</span>
              <span className="whitespace-nowrap">
                {row.n} unique · {row.total} total
              </span>
            </div>
            <meter
              min={0}
              max={rows[0].n}
              value={row.n}
              aria-label={row.label}
            />
          </div>
        ))}
    </section>
  );
}
async function Dashboard({
  days,
  provider,
  pending,
}: {
  days: number;
  provider: string;
  pending: number;
}) {
  const db = await database();
  const start =
    Math.floor((Date.now() + offset) / dayMs) * dayMs -
    offset -
    (days - 1) * dayMs;
  const filter = " FROM events WHERE kind='view' AND created>=? AND provider=?";
  const args = [start, provider];
  const ranking = async (expression: string, click = false) => {
    const { rows } = await db.execute({
      sql:
        "SELECT " +
        expression +
        " AS category,count(distinct visitor) AS n,count(*) AS total " +
        (click ? filter.replace("'view'", "'click'") : filter) +
        " GROUP BY category ORDER BY n DESC,total DESC LIMIT 100",
      args: click ? [start, "site"] : args,
    });
    return rows.map((r) => ({
      label: String(r.category),
      n: Number(r.n),
      total: Number(r.total),
    }));
  };

  const [clicks, daily, pages, sources, buttons, speed, prior, recent, total] =
    await Promise.all([
      db.execute({
        sql: "SELECT count(*) n FROM events WHERE kind='click' AND created>=?",
        args: [start],
      }),
      db.execute({
        sql:
          "SELECT to_char(to_timestamp(created/1000.0) AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD') AS day,count(distinct visitor) AS visitors,count(*) AS views" +
          filter +
          " GROUP BY day",
        args,
      }),
      ranking("page"),
      ranking("source"),
      ranking("page || chr(31) || label || chr(31) || source", true),
      db.execute({
        sql: "SELECT label,page,avg(value) AS mean,count(*) AS n FROM events WHERE kind='speed' AND created>=? GROUP BY label,page",
        args: [start],
      }),

      db.execute({
        sql: "SELECT count(*) n FROM events WHERE kind='view' AND provider=? AND created>=? AND created<?",
        args: [provider, start - days * dayMs, start],
      }),
      db.execute(
        "SELECT id,subject,created,handled,name FROM enquiries ORDER BY created DESC LIMIT 5",
      ),
      db.execute("SELECT count(*) n FROM enquiries"),
    ]);
  const rows = Array.from({ length: days }, (_, i) => {
    const day = new Date(start + offset + i * dayMs).toISOString().slice(0, 10);
    const row = daily.rows.find((r) => r.day === day);
    return {
      day,
      views: Number(row?.views || 0),
      visitors: Number(row?.visitors || 0),
    };
  });

  const views = rows.reduce((sum, r) => sum + r.views, 0);
  const previous = Number(prior.rows[0].n);
  const metrics = [
    [
      Users,
      "Visitors today",
      rows.at(-1)?.visitors,
      provider === "site" ? "Unique browser tabs" : "Unique devices",
    ],
    [
      Eye,
      "Page views",
      views,
      previous
        ? new Intl.NumberFormat("en", {
            style: "percent",
            signDisplay: "always",
          }).format((views - previous) / previous) + " vs prior period"
        : "Last " + days + " days",
    ],
    [
      MousePointerClick,
      "Button clicks",
      Number(clicks.rows[0].n),
      "Site activity · " + days + " days",
    ],
    [
      Inbox,
      "Open enquiries",
      pending,
      Number(total.rows[0].n) + " received all time",
    ],
  ] as const;
  return (
    <>
      <div className="tools filters">
        <div>
          <h1>Overview</h1>
          <p>Portfolio traffic and enquiries at a glance · IST</p>
        </div>
        <a
          href={
            "?days=" +
            days +
            "&feed=" +
            (provider === "site" ? "vercel" : "site")
          }
          title="Switch analytics source"
        >
          <Globe />
          {provider === "site" ? "Site activity" : "Vercel Analytics"}
          <RotateCcw />
        </a>
        <details>
          <summary>
            <CalendarDays />
            {days} days
            <ChevronDown />
          </summary>
          <div>
            {[7, 30, 90].map((n) => (
              <a key={n} href={"?days=" + n + "&feed=" + provider}>
                {n} days {n === days && <Check />}
              </a>
            ))}
          </div>
        </details>
        <Export rows={rows} />
      </div>
      <Metrics
        items={metrics}
        series={[rows.map((r) => r.visitors), rows.map((r) => r.views)]}
      />
      <div className="plots" key={days + provider}>
        <Plot rows={rows} />
        <Plot rows={rows} bars />
      </div>
      <div className="breakdown">
        <Ranking title="Traffic sources" rows={sources} />
        <Ranking title="Pages" rows={pages} />
        <section className="card">
          <h2>
            <Clock />
            Recent enquiries
            <a href="?tab=enquiries" aria-label="View enquiries">
              <ArrowUpRight />
            </a>
          </h2>
          {!recent.rows.length && <p>No enquiries yet.</p>}
          {recent.rows.map((r) => (
            <div key={Number(r.id)} className="lead">
              <div>
                <b>{String(r.name)}</b>
                <p>{String(r.subject)}</p>
              </div>
              <small>{r.handled ? "Handled" : "Open"}</small>
            </div>
          ))}
        </section>
      </div>
      <Ranking
        title="Button clicks by page and source · site activity"
        rows={buttons}
      />
      <section className="card">
        <h2>
          <Gauge />
          Vercel Speed Insights
        </h2>
        {!speed.rows.length && (
          <p>No performance samples received for this period.</p>
        )}
        {speed.rows.map((r) => (
          <div key={String(r.label) + r.page}>
            {String(r.page)} · {String(r.label)} ·{" "}
            {Number(r.mean).toFixed(r.label === "CLS" ? 3 : 0)}
            {r.label === "CLS" ? "" : " ms"} average · {Number(r.n)} samples
          </div>
        ))}
      </section>
    </>
  );
}
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ vault: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { vault } = await params;
  const pid = await signedIn(vault);
  const ok = !!pid;
  const q = await searchParams;
  const tab =
    q.tab === "blogs" ||
    q.tab === "enquiries" ||
    q.tab === "profile" ||
    q.tab === "writers"
      ? q.tab
      : "overview";
  const me = ok ? await profile(pid) : undefined;
  const days = q.days === "90" ? 90 : q.days === "30" ? 30 : 7;
  const provider = q.feed === "vercel" ? "vercel" : "site";
  const pending = ok
    ? Number(
        (
          await (
            await database()
          ).execute("SELECT count(*) n FROM enquiries WHERE handled=0")
        ).rows[0].n,
      )
    : 0;
  // Bell dropdown: open enquiries plus writers who joined this week.
  const alerts: Alert[] = [];
  if (ok) {
    const db = await database();
    const [leads, joined] = await Promise.all([
      db.execute(
        "SELECT id,name,subject,created FROM enquiries WHERE handled=0 ORDER BY created DESC LIMIT 6",
      ),
      db.execute({
        sql: "SELECT p.pid,name,username,created FROM profiles p JOIN accounts a ON a.pid=p.pid WHERE role='writer' AND created>? ORDER BY created DESC LIMIT 4",
        args: [Date.now() - 7 * 86400000],
      }),
    ]);
    for (const r of leads.rows)
      alerts.push({
        kind: "enquiry",
        key: "e" + r.id,
        title: String(r.name),
        detail: String(r.subject),
        created: Number(r.created),
        href: "?tab=enquiries&lead=" + r.id,
      });
    for (const r of joined.rows)
      alerts.push({
        kind: "writer",
        key: "w" + r.pid,
        title: String(r.name) + " joined as a writer",
        detail: "@" + String(r.username),
        created: Number(r.created),
        href: "?tab=writers",
      });
    alerts.sort((a, b) => b.created - a.created);
  }
  return (
    <DirectionProvider locale="en-IN">
      {ok ? (
        <DashboardShell
          view={tab}

          reviewCount={pending}
          alerts={alerts}
          signOut={logout.bind(null, vault)}
        >
          {tab === "blogs" ? (
            <BlogDesk slug={vault} edit={q.edit} />
          ) : (
            tab === "overview" && (
              <Dashboard days={days} provider={provider} pending={pending} />
            )
          )}
          {tab === "enquiries" && <Enquiries slug={vault} query={q} />}
          {tab === "writers" && <Writers slug={vault} />}
          {tab === "profile" && me && (
            <ProfileForm
              action={saveProfile.bind(null, vault)}
              profile={me}
              avatar={me.hasAvatar ? avatarUrl(me.pid, me.edited) : null}
            />
          )}
        </DashboardShell>
      ) : (
        <AuthShell>
          <AuthIntro
            Icon={RiShieldKeyholeLine}
            title="Welcome back"
            text="Sign in to your private desk to review traffic, enquiries, writers and articles."
            features={[
              [
                RiBarChartLine,
                "Watch your traffic",
                "Visitors, page views, sources and button clicks at a glance.",
              ],
              [
                RiInboxLine,
                "Handle enquiries",
                "Triage new leads, add notes and set follow-up reminders.",
              ],
              [
                RiQuillPenLine,
                "Run the blog",
                "Publish your own articles and manage the writers who join.",
              ],
            ]}
            stats={[
              [RiLockLine, "Private", "Owner only"],
              [RiTimeLine, "8 hours", "Per session"],
              [RiShieldCheckLine, "Limited", "Sign-in attempts"],
            ]}
          />
          <AdminSigninForm action={login.bind(null, vault)} />
        </AuthShell>
      )}
    </DirectionProvider>
  );
}
