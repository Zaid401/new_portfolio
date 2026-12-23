const Bar = ({ className }: { className: string }) => (
  <span
    className={
      "block animate-pulse rounded-lg bg-white/10 motion-reduce:animate-none " +
      className
    }
  />
);
const Card = ({ lines, height }: { lines: number; height?: string }) => (
  <section className={"card grid content-start gap-4 " + (height ?? "")}>
    <Bar className="h-4 w-36" />
    {Array.from({ length: lines }, (_, i) => (
      <Bar key={i} className={i % 2 ? "h-4 w-3/4" : "h-4 w-full"} />
    ))}
  </section>
);

/** Placeholder shaped like the view being loaded. */
export default function Skeleton({ view }: { view: string }) {
  const stats = view === "overview" || view === "enquiries";
  return (
    <>
      <span className="sr-only" role="status">
        Loading…
      </span>
      <div className="grid gap-2" aria-hidden>
        <Bar className="h-8 w-44" />
        <Bar className="h-4 w-72 max-w-full" />
      </div>
      {stats && (
        <div className="metrics-row" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <Card key={i} lines={2} />
          ))}
        </div>
      )}
      {view === "overview" ? (
        <>
          <div className="plots" aria-hidden>
            <Card lines={0} height="min-h-96" />
            <Card lines={0} height="min-h-96" />
          </div>
          <div className="breakdown" aria-hidden>
            <Card lines={5} />
            <Card lines={5} />
            <Card lines={5} />
          </div>
        </>
      ) : (
        <div aria-hidden>
          <Card lines={8} />
        </div>
      )}
    </>
  );
}
