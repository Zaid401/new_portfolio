import { database } from "@/lib/db";
import OptionSelect from "@/components/OptionSelect";
import { Search, Mail, CalendarDays, Layers, Clock } from "lucide-react";
import { Metrics } from "./Metrics";
import Inbox, { type Lead } from "./Inbox";
import { statuses, priorities } from "./options";
export default async function Enquiries({
  slug,
  query,
}: {
  slug: string;
  query: Record<string, string>;
}) {
  const db = await database();
  const from = " FROM enquiries e LEFT JOIN lead_details d ON e.id=d.id";
  const status =
    "coalesce(d.status,CASE WHEN handled<>0 THEN 'Handled' ELSE 'New' END)";
  const priority = "coalesce(d.priority,'Medium')";
  const start =
    Math.floor((Date.now() + 19800000) / 86400000) * 86400000 - 19800000;
  const search = String(query.search || "")
    .trim()
    .slice(0, 100);
  const filters = [
    "strpos(lower(concat_ws(' ',name,subject,phone,email,company,message)),lower(?::text))>0",
  ];
  const args: (string | number)[] = [search];
  for (const [field, value] of [
    [status, query.status],
    [priority, query.priority],
    ["subject", query.service],
  ])
    if (value) {
      filters.push(field + "=?");
      args.push(String(value));
    }
  if (query.days === "7" || query.days === "30") {
    filters.push("created>=?");
    args.push(start - (Number(query.days) - 1) * 86400000);
  }
  const where = from + " WHERE " + filters.join(" AND ");
  const [stats, subjects, count] = await Promise.all([
    db.execute({
      sql:
        "SELECT count(*) total,count(CASE WHEN created>=? THEN 1 END) today,count(CASE WHEN status='Qualified' THEN 1 END) qualified,count(CASE WHEN handled=0 AND (status='Follow-up' OR reminder!='') THEN 1 END) pending" +
        from,
      args: [start],
    }),
    db.execute("SELECT DISTINCT subject FROM enquiries ORDER BY subject"),
    db.execute({ sql: "SELECT count(*) n" + where, args }),
  ]);
  const { total, today, qualified, pending } = stats.rows[0],
    n = Number(count.rows[0].n);
  const skip = Math.min(
    Math.max(0, parseInt(query.skip) || 0),
    Math.max(0, Math.floor((n - 1) / 10) * 10),
  );
  const result = await db.execute({
    sql:
      "SELECT e.*," +
      status +
      " status," +
      priority +
      " priority,notes,reminder" +
      where +
      " ORDER BY created " +
      (query.sort === "oldest" ? "ASC" : "DESC") +
      ",e.id DESC LIMIT 10 OFFSET ?",
    args: [...args, skip],
  });
  const url = (offset: number) =>
    "?" + new URLSearchParams({ ...query, skip: String(offset) });
  return (
    <>
      <div id="inbox">
        <h1>
          Enquiries <em>{Number(total)}</em>
        </h1>
        <p>Review requests, reply to clients and plan your next follow-up.</p>
      </div>
      <Metrics
        items={[
          [Mail, "Total enquiries", Number(total)],
          [CalendarDays, "New today", Number(today)],
          [Layers, "Qualified leads", Number(qualified)],
          [Clock, "Follow-ups pending", Number(pending)],
        ]}
      />
      <form className="controls">
        <input type="hidden" name="tab" value="enquiries" />
        <label>
          <Search />
          <input
            name="search"
            defaultValue={search}
            type="search"
            aria-label="Search enquiries"
            placeholder="Search enquiries…"
          />
        </label>
        {(
          [
            ["status", "All statuses", statuses],
            [
              "service",
              "All services",
              subjects.rows.map((r) => String(r.subject)),
            ],
            ["priority", "All priorities", priorities],
          ] as const
        ).map(([key, label, options]) => (
          <OptionSelect
            key={key}
            name={key}
            aria-label={label}
            defaultValue={query[key] ?? ""}
            options={[["", label], ...options]}
          />
        ))}
        <OptionSelect
          name="sort"
          aria-label="Order"
          defaultValue={query.sort ?? "newest"}
          options={[
            ["newest", "Newest first"],
            ["oldest", "Oldest first"],
          ]}
        />
        <OptionSelect
          name="days"
          aria-label="Period"
          defaultValue={query.days ?? ""}
          options={[
            ["", "All time"],
            ["7", "Last 7 days"],
            ["30", "Last 30 days"],
          ]}
        />
        <button>Apply</button>
        <a href="?tab=enquiries">Reset</a>
      </form>
      <Inbox
        slug={slug}
        rows={result.rows.map((r) => ({ ...r })) as unknown as Lead[]}
        count={n}
        initial={Number(query.lead) || undefined}
        previous={skip ? url(skip - 10) : ""}
        next={skip + 10 < n ? url(skip + 10) : ""}
      />
    </>
  );
}
