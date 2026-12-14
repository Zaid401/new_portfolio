"use client";
import { useState, useId } from "react";
import { Download, ChartSpline, ChartColumnStacked } from "lucide-react";

type Day = { day: string; visitors: number; views: number };
export function Export({ rows }: { rows: Day[] }) {
  function download() {
    const csv = [
      "Date (IST),Visitors,Views",
      ...rows.map((r) => [r.day, r.visitors, r.views].join(",")),
    ].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "portfolio-traffic.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <button onClick={download} title="Download daily traffic">
      <Download />
      Export CSV
    </button>
  );
}

export function Plot({ rows, bars = false }: { rows: Day[]; bars?: boolean }) {
  const [index, select] = useState<number | null>(null);
  const gradient = useId();
  const item = index === null ? undefined : rows[index];
  const peak = Math.max(...rows.map((r) => (bars ? r.views : r.visitors)));
  const step = Math.max(1, Math.ceil(peak / 4));
  const y = (n: number) => 100 - (100 * n) / (step * 4);
  const x = (i: number) => (100 * (i + 0.5)) / rows.length;
  const line = rows.map((r, i) => x(i) + "," + y(r.visitors)).join(" ");
  const labels = Array.from({ length: 5 }, (_, i) =>
    Math.round((i * (rows.length - 1)) / 4),
  );
  return (
    <section className="card plot">
      <h2>
        {bars ? <ChartColumnStacked /> : <ChartSpline />}
        {bars ? "Page views" : "Daily visitors"}
      </h2>
      <p>
        {bars ? "First and repeat views each day" : "Unique visitors per day"}
      </p>
      <div className="plot-area">
        {[0, 1, 2, 3, 4].map((n) => (
          <div key={n} className="gridline" style={{ top: n * 25 + "%" }}>
            <span>{(4 - n) * step}</span>
          </div>
        ))}
        {!bars && (
          <svg
            className="area"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".52" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".04" />
              </linearGradient>
            </defs>
            <polygon
              points={x(0) + ",100 " + line + " " + x(rows.length - 1) + ",100"}
              fill={"url(#" + gradient + ")"}
            />
            <polyline
              points={line}
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </svg>
        )}
        <div
          className="hitbox"
          role="slider"
          aria-label={bars ? "Page views by date" : "Visitors by date"}
          aria-valuemin={1}
          aria-valuemax={rows.length}
          aria-valuenow={(index ?? rows.length - 1) + 1}
          aria-valuetext={
            (item ?? rows.at(-1)!).day +
            " · " +
            (bars
              ? (item ?? rows.at(-1)!).views
              : (item ?? rows.at(-1)!).visitors)
          }
          tabIndex={0}
          onFocus={() => select(rows.length - 1)}
          onBlur={() => select(null)}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              select(
                Math.max(
                  0,
                  Math.min(
                    rows.length - 1,
                    (index ?? rows.length - 1) +
                      (e.key === "ArrowLeft" ? -1 : 1),
                  ),
                ),
              );
            }
          }}
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            select(
              Math.max(
                0,
                Math.min(
                  rows.length - 1,
                  Math.floor(((e.clientX - b.left) / b.width) * rows.length),
                ),
              ),
            );
          }}
          onPointerLeave={() => select(null)}
        >
          {rows.map((r, i) => (
            <div
              key={r.day}
              onClick={() => select(i)}
              data-active={index === i}
            >
              {bars ? (
                <>
                  <i style={{ height: 100 - y(r.views - r.visitors) + "%" }} />
                  <i style={{ height: 100 - y(r.visitors) + "%" }} />
                </>
              ) : (
                (rows.length <= 7 || index === i) && (
                  <b style={{ top: y(r.visitors) + "%" }} />
                )
              )}
            </div>
          ))}
        </div>
        {labels.map((i) => (
          <small key={i} style={{ left: x(i) + "%" }}>
            {rows[i].day.slice(5).replace("-", "/")}
          </small>
        ))}
        {item && (
          <output style={{ left: Math.min(74, Math.max(26, x(index!))) + "%" }}>
            {item.day}
            <br />
            {bars ? item.views + " views" : item.visitors + " visitors"}
          </output>
        )}
      </div>
      <div className="key">
        {bars ? (
          <>
            <i />
            First view
            <i />
            Repeat views
          </>
        ) : (
          <>
            <i />
            Visitors
          </>
        )}
      </div>
    </section>
  );
}
