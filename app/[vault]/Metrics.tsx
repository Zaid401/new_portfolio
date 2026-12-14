import type { LucideIcon } from "lucide-react";
export function Metrics({
  items,
  series = [],
}: {
  items: readonly (readonly [
    LucideIcon,
    string,
    number | undefined,
    string?,
  ])[];
  series?: number[][];
}) {
  return (
    <div className="metrics-row">
      {items.map(([Icon, label, value, info], i) => {
        const points = series[i],
          max = points && Math.max(...points);
        return (
          <section className="card stat" key={label}>
            <Icon />
            <div>
              <h2>{label}</h2>
              <strong>{value}</strong>
            </div>
            {info && <p>{info}</p>}
            {max > 0 && (
              <svg aria-hidden viewBox="0 0 90 27">
                <polyline
                  points={points
                    .map(
                      (v, j) =>
                        (j * 88) / (points.length - 1) +
                        "," +
                        (25 - (23 * v) / max),
                    )
                    .join(" ")}
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            )}
          </section>
        );
      })}
    </div>
  );
}
export const date = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "short",
});
