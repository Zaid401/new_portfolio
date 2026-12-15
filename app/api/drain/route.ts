import { createHmac, timingSafeEqual } from "node:crypto";
import { database, digest } from "@/lib/db";
export async function POST(req: Request) {
  const raw = Buffer.from(await req.arrayBuffer());
  const signature = Buffer.from(
    req.headers.get("x-vercel-signature") || "",
    "hex",
  );
  const keys = [
    process.env.ANALYTICS_DRAIN_SECRET,
    process.env.SPEED_DRAIN_SECRET,
  ];
  if (
    signature.length !== 20 ||
    !keys.some(
      (k) =>
        k &&
        timingSafeEqual(signature, createHmac("sha1", k).update(raw).digest()),
    )
  )
    return new Response(null, { status: 403 });
  const records = JSON.parse(raw.toString());
  if (!Array.isArray(records)) return new Response(null, { status: 400 });
  const queries = [];
  for (const r of records) {
    if (
      (!["/", "/contact", "/blogs", "/blogs/apply"].includes(r.path) &&
        !/^\/blogs\/[a-z0-9-]{1,100}$/.test(r.path)) ||
      r.projectId !== process.env.VERCEL_PROJECT_ID ||
      !r.projectId
    )
      continue;
    const view =
      r.schema === "vercel.analytics.v2" && r.eventType === "pageview";
    const speed =
      r.schema === "vercel.speed_insights.v1" &&
      ["LCP", "INP", "CLS", "TTFB", "FCP"].includes(r.metricType) &&
      Number.isFinite(r.value);
    const time = new Date(r.timestamp).getTime();
    if (!(view || speed) || !Number.isFinite(time)) continue;
    let source = "direct";
    try {
      if (r.referrer) source = new URL(r.referrer).hostname;
    } catch {}
    const utm = new URLSearchParams(r.queryParams).get("utm_source");
    if (utm && /^[\w.-]{1,80}$/.test(utm)) source = utm;
    queries.push({
      sql: "INSERT INTO events VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING",
      args: [
        digest(JSON.stringify(r)),
        time,
        "vercel",
        digest(String(r.deviceId ?? JSON.stringify(r))),
        r.path,
        source,
        view ? "view" : "speed",
        view ? "" : String(r.metricType),
        view ? 0 : Number(r.value),
      ],
    });
  }
  if (queries.length) await (await database()).batch(queries, "write");
  return new Response(null, { status: 204 });
}
