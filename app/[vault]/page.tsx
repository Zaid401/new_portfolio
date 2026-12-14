import BlogDesk from "./BlogDesk";
import "@fontsource-variable/inter";
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { Input } from "@/components/base/input/input";
import { ProgressTrack } from "@/components/base/progress/progress";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { database } from "@/lib/db";
import { authenticated, login, logout, toggle } from "./actions";
import { FlowChart, MiniCharts } from "./Charts";
import {
  RiArticleLine,
  RiBarChartBoxLine,
  RiCursorLine,
  RiInboxLine,
  RiUserLine,
  RiPagesLine,
  RiLogoutBoxLine,
} from "@remixicon/react";
import "./desk.css";

export const metadata = {
  title: "Private workspace",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
const panel =
  "rounded-2xl bg-background-secondary-default p-4 grid gap-4 min-w-0 content-start";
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
      <div className="text-headline-medium">{title}</div>
      {rows.length === 0 && <span>No activity yet</span>}
      {rows.map((row) => (
        <div className="grid gap-2" key={row.label}>
          <div className="flex flex-wrap justify-between gap-2">
            <span>{row.label}</span>
            <span className="whitespace-nowrap">
              {row.n} unique · {row.total} total
            </span>
          </div>
          <ProgressTrack percentage={(100 * row.n) / rows[0].n} />
        </div>
      ))}
    </section>
  );
}
async function Dashboard({
  enquiries,
  slug,
  days,
  provider,
  skip,
  search,
}: {
  enquiries: boolean;
  slug: string;
  days: number;
  provider: string;
  skip: number;
  search: string;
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
  const match =
    " WHERE instr(lower(name||' '||subject||' '||phone||' '||email||' '||company),lower(?))>0";
  const [
    flows,
    bins,
    clicks,
    daily,
    pages,
    sources,
    buttons,
    speed,
    inbox,
    count,
  ] = await Promise.all([
    db.execute({
      sql:
        "SELECT source,CASE WHEN page LIKE '/blogs%' THEN '/blogs' ELSE page END AS destination,count(*) n" +
        filter +
        " GROUP BY source,destination",
      args,
    }),
    db.execute({
      sql:
        "SELECT ((cast(strftime('%w',created/1000,'unixepoch','+330 minutes') as integer)+6)%7)*12+cast(strftime('%H',created/1000,'unixepoch','+330 minutes') as integer)/2 slot,count(*) n" +
        filter +
        " GROUP BY slot",
      args,
    }),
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
  const rows = Array.from({ length: days }, (_, i) => {
    const day = new Date(start + offset + i * dayMs).toISOString().slice(0, 10);
    const row = daily.rows.find((r) => r.day === day);
    return {
      day,
      views: Number(row?.views || 0),
      visitors: Number(row?.visitors || 0),
    };
  });
  const total = Number(count.rows[0].n);
  const query =
    "?tab=enquiries&days=" +
    days +
    "&feed=" +
    provider +
    "&search=" +
    encodeURIComponent(search);

  const links = flows.rows.map((r) => ({
    source: String(r.source),
    page: String(r.destination),
    n: Number(r.n),
  }));
  const hours = Array(84).fill(0);
  for (const r of bins.rows) hours[Number(r.slot)] = Number(r.n);
  const views = rows.reduce((sum, row) => sum + row.views, 0);
  const kpis = [
    [RiUserLine, "Visitors today", rows.at(-1)?.visitors],
    [RiPagesLine, "Page views", views],
    [RiCursorLine, "Site clicks", Number(clicks.rows[0].n)],
    [
      RiInboxLine,
      search ? "Matching enquiries" : "Enquiries · all time",
      total,
    ],
  ] as const;
  return (
    <>
      {" "}
      {!enquiries && (
        <>
          {" "}
          <div className="tools">
            <strong>Portfolio overview</strong>
            <a
              href={
                "?days=" +
                days +
                "&feed=" +
                (provider === "site" ? "vercel" : "site")
              }
            >
              {provider === "site" ? "Vercel Analytics" : "Site activity"}
            </a>
            <a href="?tab=enquiries">
              Enquiries <Counter>{total}</Counter>
            </a>
          </div>
          <div className="tiles">
            {kpis.map(([Icon, title, value]) => (
              <section key={title}>
                <Icon size={18} />
                <div>{title}</div>
                <strong>{value}</strong>
              </section>
            ))}
          </div>
          <section className="main-flow">
            <div className="tools">
              <b>Traffic flow</b>
              <a href={"?days=" + (days === 7 ? 30 : 7) + "&feed=" + provider}>
                Show {days === 7 ? 30 : 7} days
              </a>
            </div>
            <strong>
              {views} {views === 1 ? "view" : "views"}
            </strong>{" "}
            <small>
              {provider === "site"
                ? "Site activity · unique browser tabs"
                : "Vercel Analytics · unique devices"}{" "}
              · Last {days} days · IST
            </small>
            <FlowChart links={links} />
            <div className="axis">
              <small>Sources</small>
              <small>Pages</small>
            </div>
          </section>
          <MiniCharts rows={rows} links={links} hours={hours} />
        </>
      )}
      {enquiries && (
        <div id="inbox" className="mail">
          <form action="#inbox" className="tools">
            <input type="hidden" name="tab" value="enquiries" />
            <b>Enquiries · {total}</b>
            <input type="hidden" name="feed" value={provider} />
            <input type="hidden" name="days" value={days} />
            <Input
              aria-label="Search enquiries"
              name="search"
              id="lookup"
              defaultValue={search}
              placeholder="Search enquiries"
              size="small"
            />
            <Button type="submit" size="small">
              Search
            </Button>
          </form>
          {!total &&
            (search
              ? "No matching enquiries."
              : "New enquiries will appear here.")}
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
                  <a href={"mailto:" + r.email}>{String(r.email)}</a>
                )}
                {!!r.phone && <a href={"tel:" + r.phone}>{String(r.phone)}</a>}
              </div>
              <strong>{String(r.subject)}</strong>
              <p className="whitespace-pre-wrap">{String(r.message)}</p>
              <form action={toggle.bind(null, slug, Number(r.id))}>
                <Button type="submit" variant="secondary" size="small">
                  {r.handled ? "Reopen" : "Mark as handled"}
                </Button>
              </form>
            </article>
          ))}
          {skip > 0 && (
            <a href={query + "&skip=" + (skip - 20) + "#inbox"}>
              Newer enquiries
            </a>
          )}
          {total > skip + 20 && (
            <a href={query + "&skip=" + (skip + 20) + "#inbox"}>
              Older enquiries
            </a>
          )}
        </div>
      )}
      {!enquiries && (
        <>
          <div id="traffic" className="grid gap-3 md:grid-cols-2">
            <Ranking title="Pages" rows={pages} />
            <Ranking title="Traffic sources" rows={sources} />
          </div>
          <div id="clicks">
            <Ranking
              title="Button clicks by page and source · site activity"
              rows={buttons}
            />
          </div>
          <section id="speed" className={panel}>
            <div className="text-headline-medium">
              Vercel Speed Insights · page averages relative to the highest per
              metric
            </div>
            {!speed.rows.length &&
              "No performance samples received for this period."}
            {speed.rows.map((r) => (
              <div key={String(r.label) + r.page}>
                {String(r.page)} · {String(r.label)} ·{" "}
                {Number(r.mean).toFixed(r.label === "CLS" ? 3 : 0)}
                {r.label === "CLS" ? "" : " ms"} · {Number(r.n)} samples{" "}
                <ProgressTrack
                  percentage={
                    (100 * Number(r.mean)) /
                    Math.max(
                      0.001,
                      ...speed.rows
                        .filter((x) => x.label === r.label)
                        .map((x) => Number(x.mean)),
                    )
                  }
                />
              </div>
            ))}
          </section>
        </>
      )}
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
  const ok = await authenticated(vault);
  const q = await searchParams;
  const tab =
    q.tab === "blogs"
      ? "blogs"
      : q.tab === "enquiries"
        ? "enquiries"
        : "overview";
  return (
    <DirectionProvider locale="en-IN">
      <main className="desk min-h-screen bg-background-full text-text-primary text-body-regular p-3">
        {ok ? (
          <div className="workspace">
            <aside>
              <a
                aria-current={tab === "overview" ? "page" : undefined}
                href="?tab=overview"
              >
                <RiBarChartBoxLine size={16} />
                Overview
              </a>
              <a
                aria-current={tab === "enquiries" ? "page" : undefined}
                href="?tab=enquiries"
              >
                <RiInboxLine size={16} />
                Enquiries
              </a>
              <a
                aria-current={tab === "blogs" ? "page" : undefined}
                href="?tab=blogs"
              >
                <RiArticleLine size={16} />
                Blogs
              </a>
              <form action={logout.bind(null, vault)}>
                <Button variant="ghost" type="submit">
                  <RiLogoutBoxLine size={16} />
                  Sign out
                </Button>
              </form>
            </aside>
            <div className="report">
              {tab === "blogs" ? (
                <BlogDesk slug={vault} edit={q.edit} />
              ) : (
                <Dashboard
                  enquiries={tab === "enquiries"}
                  slug={vault}
                  days={q.days === "30" ? 30 : 7}
                  provider={q.feed === "vercel" ? "vercel" : "site"}
                  search={
                    typeof q.search === "string" ? q.search.slice(0, 100) : ""
                  }
                  skip={Math.max(0, parseInt(q.skip) || 0)}
                />
              )}
            </div>
          </div>
        ) : (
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
        )}
      </main>
    </DirectionProvider>
  );
}
