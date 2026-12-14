import BlogDesk from "./BlogDesk";
import "@fontsource-variable/inter";
import { Button } from "@/components/base/buttons/button";

import { Input } from "@/components/base/input/input";

import { DirectionProvider } from "@/components/foundations/direction/direction";
import { database } from "@/lib/db";
import { authenticated, login, logout, toggle } from "./actions";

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
  Search,
  Check,
  RotateCcw,
  Mail,
  Phone,
} from "lucide-react";
import "./desk.css";

export const metadata = {
  title: "Private workspace",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
const panel = "card";
const date = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "short",
});
const dayMs = 86400000;
const offset = 19800000;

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
      {rows.map((row) => (
        <div className="grid gap-2" key={row.label}>
          <div className="flex flex-wrap justify-between gap-2">
            <span>{row.label}</span>
            <span className="whitespace-nowrap">
              {row.n} unique · {row.total} total
            </span>
          </div>
          <meter min={0} max={rows[0].n} value={row.n} aria-label={row.label} />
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
          "SELECT date(created/1000,'unixepoch','+330 minutes') AS day,count(distinct visitor) AS visitors,count(*) AS views" +
          filter +
          " GROUP BY day",
        args,
      }),
      ranking("page"),
      ranking("source"),
      ranking("page || ' · ' || label || ' · ' || source", true),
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
          <p>Portfolio activity · India time</p>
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
      <div className="metrics-row">
        {metrics.map(([Icon, label, value, info]) => (
          <section className="card stat" key={label}>
            <h2>
              {label}
              <Icon />
            </h2>
            <strong>{value}</strong>
            <p>{info}</p>
          </section>
        ))}
      </div>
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
async function Enquiries({
  slug,
  skip,
  search,
}: {
  slug: string;
  skip: number;
  search: string;
}) {
  const db = await database();
  const match =
    " WHERE instr(lower(name||' '||subject||' '||phone||' '||email||' '||company),lower(?))>0";
  const [inbox, count] = await Promise.all([
    db.execute({
      sql:
        "SELECT * FROM enquiries" +
        match +
        " ORDER BY created DESC LIMIT 20 OFFSET ?",
      args: [search, skip],
    }),
    db.execute({
      sql: "SELECT count(*) AS n FROM enquiries" + match,
      args: [search],
    }),
  ]);
  const total = Number(count.rows[0].n);
  const query = "?tab=enquiries&search=" + encodeURIComponent(search);
  return (
    <div id="inbox" className="mail">
      <form action="#inbox" className="tools">
        <input type="hidden" name="tab" value="enquiries" />
        <b>Enquiries · {total}</b>
        <Input
          aria-label="Search enquiries"
          name="search"
          id="lookup"
          defaultValue={search}
          placeholder="Search enquiries"
          size="small"
        />
        <Button type="submit" size="small">
          <Search />
          Search
        </Button>
      </form>
      {!total &&
        (search ? "No matching enquiries." : "New enquiries will appear here.")}
      {inbox.rows.map((r) => (
        <article
          key={Number(r.id)}
          className="grid gap-3 border-t border-separator-border pt-5"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <strong>
              {String(r.name)} {r.company ? "· " + r.company : ""}
            </strong>
            {date.format(Number(r.created))}
          </div>
          <div className="flex flex-wrap gap-4">
            {!!r.email && (
              <a href={"mailto:" + r.email}>
                <Mail />
                {String(r.email)}
              </a>
            )}
            {!!r.phone && (
              <a href={"tel:" + r.phone}>
                <Phone />
                {String(r.phone)}
              </a>
            )}
          </div>
          <strong>{String(r.subject)}</strong>
          <p className="whitespace-pre-wrap">{String(r.message)}</p>
          <form action={toggle.bind(null, slug, Number(r.id))}>
            <Button type="submit" variant="secondary" size="small">
              {r.handled ? <RotateCcw /> : <Check />}
              {r.handled ? "Reopen" : "Mark as handled"}
            </Button>
          </form>
        </article>
      ))}
      {skip > 0 && (
        <a href={query + "&skip=" + (skip - 20) + "#inbox"}>Newer enquiries</a>
      )}
      {total > skip + 20 && (
        <a href={query + "&skip=" + (skip + 20) + "#inbox"}>Older enquiries</a>
      )}
    </div>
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
  const ok = await authenticated(vault);
  const q = await searchParams;
  const tab =
    q.tab === "blogs"
      ? "blogs"
      : q.tab === "enquiries"
        ? "enquiries"
        : "overview";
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
  return (
    <DirectionProvider locale="en-IN">
      {ok ? (
        <DashboardShell
          view={tab}

          reviewCount={pending}
          signOut={logout.bind(null, vault)}
        >
          {tab === "blogs" ? (
            <BlogDesk slug={vault} edit={q.edit} />
          ) : (
            tab === "overview" && (
              <Dashboard days={days} provider={provider} pending={pending} />
            )
          )}
          {tab === "enquiries" && (
            <Enquiries
              slug={vault}
              search={
                typeof q.search === "string" ? q.search.slice(0, 100) : ""
              }
              skip={Math.max(0, parseInt(q.skip) || 0)}
            />
          )}
        </DashboardShell>
      ) : (
        <main className="desk dark login">
          <div className="mx-auto max-w-sm pt-24">
            <form className={panel} action={login.bind(null, vault)}>
              <div className="text-title-2-medium">Portfolio sign in</div>
              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="username"
                isRequired
              />
              <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                isRequired
              />
              {q.error && (
                <p role="alert">
                  {q.error === "limit"
                    ? "Try again in ten minutes."
                    : "Invalid email or password."}
                </p>
              )}
              <Button type="submit">Sign in</Button>
            </form>
          </div>
        </main>
      )}
    </DirectionProvider>
  );
}
