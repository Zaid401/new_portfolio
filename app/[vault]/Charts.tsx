import { cx } from "@/utils/cx";
type Flow = { source: string; page: string; n: number };
type Row = { day: string; views: number; visitors: number };
const colors = [
  "var(--color-chart-1)",
  "var(--color-accent-500)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];
const sum = (links: Flow[]) => links.reduce((n, l) => n + l.n, 0);
export function FlowChart({ links }: { links: Flow[] }) {
  const total = sum(links);
  if (!total)
    return (
      <div className="empty-flow">
        Traffic paths will appear after the first page view.
      </div>
    );
  const sources = [...new Set(links.map((l) => l.source))].sort(
    (a, b) =>
      sum(links.filter((l) => l.source === b)) -
      sum(links.filter((l) => l.source === a)),
  );
  const groups = sources
    .slice(0, 6)
    .map((name) => ({ name, items: links.filter((l) => l.source === name) }));
  if (sources.length > 6)
    groups.push({
      name: "Other sources",
      items: links.filter((l) => !sources.slice(0, 6).includes(l.source)),
    });
  const pages = [...new Set(links.map((l) => l.page))];
  const scale = (196 - 22 * Math.max(groups.length, pages.length)) / total;
  function layout(counts: number[]) {
    let y = (224 - scale * total - 22 * (counts.length - 1)) / 2;
    return counts.map((n) => {
      const top = y;
      y += n * scale + 22;
      return { top, h: n * scale, n };
    });
  }
  const left = layout(groups.map((g) => sum(g.items)));
  const right = layout(
    pages.map((page) => sum(links.filter((l) => l.page === page))),
  );
  const cursor = right.map((r) => r.top);
  return (
    <div className="flow">
      <svg
        viewBox="0 0 700 224"
        preserveAspectRatio="none"
        role="img"
        aria-label="Page views from each traffic source"
      >
        {groups.map(({ items, name }, i) => {
          let y = left[i].top;
          return pages.map((page, j) => {
            const count = sum(items.filter((l) => l.page === page));
            if (!count) return null;
            const from = y,
              to = cursor[j],
              h = count * scale;
            y += h;
            cursor[j] += h;
            return (
              <path
                key={i + page}
                d={`M6 ${from} C320 ${from} 370 ${to} 694 ${to} v${h} C370 ${to + h} 320 ${from + h} 6 ${from + h}Z`}
                fill={colors[i % 5]}
                opacity=".37"
              >
                <title>{name + " → " + page + " · " + count}</title>
              </path>
            );
          });
        })}
        {[left, right].map((arr, side) =>
          arr.map(({ top, h }, i) => (
            <rect
              key={side + "-" + i}
              x={side ? 693 : 0}
              y={top}
              width={7}
              height={Math.max(1, h)}
              rx={2}
              fill={side ? "var(--color-text-tertiary)" : colors[i % 5]}
            />
          )),
        )}
      </svg>
      {[left, right].map((arr, side) =>
        arr.map(({ top, h, n }, i) => {
          const text = side
            ? pages[i] === "/"
              ? "Home"
              : pages[i] === "/contact"
                ? "Contact"
                : "Blogs"
            : groups[i].name;
          return (
            <div
              key={side + "-" + i}
              title={text}
              className={side ? "destination" : "origin"}
              style={{ top: ((top + h / 2) / 224) * 100 + "%" }}
            >
              <b>{text}</b>
              <small>
                {n} · {Math.round((n / total) * 100)}%
              </small>
            </div>
          );
        }),
      )}
    </div>
  );
}
export function MiniCharts({
  rows,
  links,
  hours,
}: {
  rows: Row[];
  links: Flow[];
  hours: number[];
}) {
  const total = sum(links);
  const names = [...new Set(links.map((l) => l.source))];
  const breakdown = names
    .map((name) => ({ name, n: sum(links.filter((l) => l.source === name)) }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);
  const max = Math.max(1, ...rows.map((r) => r.views));
  const peak = Math.max(1, ...hours);
  return (
    <div className="minis">
      <section>
        <b>Top sources</b>
        <strong>
          {names.length} {names.length === 1 ? "source" : "sources"}
        </strong>
        <svg viewBox="0 0 180 162" aria-label="Share of page views by source">
          {Array.from({ length: 5 }, (_, i) => {
            const item = breakdown[i],
              r = 73 - i * 10;
            return (
              <g
                key={i}
                transform="rotate(-90 90 81)"
                fill="none"
                strokeWidth="6"
              >
                <circle
                  cx="90"
                  cy="81"
                  r={r}
                  stroke="var(--color-separator-border)"
                />
                {item && (
                  <circle
                    cx="90"
                    cy="81"
                    r={r}
                    stroke={colors[(i + 3) % 5]}
                    strokeLinecap="round"
                    pathLength="100"
                    strokeDasharray={(100 * item.n) / total + " 100"}
                  >
                    <title>{item.name + " · " + item.n + " views"}</title>
                  </circle>
                )}
              </g>
            );
          })}
        </svg>
      </section>
      <section>
        <b>Daily activity</b>
        <strong>
          {total} {total === 1 ? "view" : "views"}
        </strong>
        <svg viewBox="0 0 224 162" aria-label="Daily page views and visitors">
          {[15, 50, 85, 120].map((y) => (
            <path
              key={y}
              d={"M14 " + y + "H215"}
              stroke="var(--color-border-button-default)"
              strokeDasharray="3 3"
            />
          ))}
          {rows.map((r, i) => (
            <g key={r.day}>
              {[r.views, r.visitors].map((v, k) =>
                v ? (
                  <circle
                    key={k}
                    cx={14 + (194 * i) / (rows.length - 1)}
                    cy={120 - (104 * v) / max}
                    r={k ? 4 : 7}
                    fill={colors[k]}
                    opacity=".8"
                  >
                    <title>
                      {r.day + " · " + v + (k ? " visitors" : " views")}
                    </title>
                  </circle>
                ) : null,
              )}
            </g>
          ))}
          <text y="150" x="8" fill={colors[0]}>
            ● Views
          </text>
          <text x="104" y="150" fill={colors[1]}>
            ● Visitors
          </text>
        </svg>
      </section>
      <section>
        <b>Visits by hour · IST</b>
        <strong>Peak · {Math.max(...hours)}</strong>
        <div className="heat">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
            <div key={day}>
              <small>{day}</small>
              {hours.slice(i * 12, i * 12 + 12).map((n, j) => (
                <span
                  key={j}
                  className={cx(
                    n ? "bg-accent-500" : "bg-border-button-default",
                  )}
                  style={{ opacity: n ? 0.18 + (0.82 * n) / peak : 1 }}
                  title={
                    day +
                    " " +
                    2 * j +
                    ":00–" +
                    (2 * j + 2) +
                    ":00 · " +
                    n +
                    " views"
                  }
                />
              ))}
            </div>
          ))}
          <div>
            <small />
            00
            <small />
            04
            <small />
            08
            <small />
            12
            <small />
            16
            <small />
            20
          </div>
        </div>
      </section>
    </div>
  );
}
