import "@fontsource-variable/inter";
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { Input } from "@/components/base/input/input";
import { ProgressTrack } from "@/components/base/progress/progress";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { database } from "@/lib/db";
import { authenticated, login, logout, toggle } from "./actions";
import Daily from "./Charts";
import "./desk.css";

export const metadata = {
  title: "Private workspace",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
const panel =
  "rounded-3xl border border-border-button-default bg-background-primary-default p-6 grid gap-4 min-w-0 content-start";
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
  slug,
  days,
  provider,
  skip,
}: {
  slug: string;
  days: number;
  provider: string;
  skip: number;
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
  const [daily, pages, sources, buttons, speed, inbox, count] =
    await Promise.all([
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
        sql: "SELECT * FROM enquiries ORDER BY created DESC LIMIT 20 OFFSET ?",
        args: [skip],
      }),
      db.execute("SELECT count(*) AS n FROM enquiries"),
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
  const query = "?days=" + days + "&feed=" + provider;
  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="text-title-1-medium">Portfolio overview</div>
        <form action={logout.bind(null, slug)}>
          <Button variant="secondary" type="submit">
            Sign out
          </Button>
        </form>
      </div>
      <div className="flex flex-wrap gap-4 items-center">
        <a href={"?days=" + days + "&feed=site"}>Site activity</a>
        <a href={"?days=" + days + "&feed=vercel"}>Vercel Analytics</a>
        <a href={"?days=" + (days === 7 ? 30 : 7) + "&feed=" + provider}>
          Show {days === 7 ? 30 : 7} days
        </a>
        <a href="#inbox">
          Enquiries <Counter color="primary">{total}</Counter>
        </a>
      </div>
      <section className={panel}>
        <div className="text-headline-medium">
          {provider === "site"
            ? "Site activity · unique browser tabs"
            : "Vercel Analytics · unique devices"}{" "}
          · {days} days · IST
        </div>
        <div className="flex flex-wrap gap-6">
          <span>
            Visitors today <strong>{rows.at(-1)?.visitors}</strong>
          </span>
          <span>
            Page views <strong>{rows.reduce((n, r) => n + r.views, 0)}</strong>
          </span>
        </div>
        {daily.rows.length ? (
          <Daily rows={rows} />
        ) : (
          <p>No page views received for this period.</p>
        )}
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        <Ranking title="Pages" rows={pages} />
        <Ranking title="Traffic sources" rows={sources} />
      </div>
      <Ranking
        title="Button clicks by page and source · site activity"
        rows={buttons}
      />
      <section className={panel}>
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
      <section id="inbox" className={panel}>
        <div className="text-title-2-medium">
          Enquiries <Counter>{total}</Counter>
        </div>
        {!total && "New enquiries will appear here."}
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
              <a href={"mailto:" + r.email}>{String(r.email)}</a>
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
      </section>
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
  return (
    <DirectionProvider locale="en-IN">
      <main className="desk min-h-screen bg-background-secondary-default text-text-primary text-body-regular p-4 md:p-10">
        {ok ? (
          <Dashboard
            slug={vault}
            days={q.days === "30" ? 30 : 7}
            provider={q.feed === "vercel" ? "vercel" : "site"}
            skip={Math.max(0, parseInt(q.skip) || 0)}
          />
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
