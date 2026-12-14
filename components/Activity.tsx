"use client";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { useEffect } from "react";
export default function Activity() {
  useEffect(() => {
    const page = location.pathname;
    let visitor = Array.from(crypto.getRandomValues(new Uint8Array(18)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    let source =
      new URLSearchParams(location.search).get("utm_source") ||
      (document.referrer ? new URL(document.referrer).hostname : "direct");
    if (source === location.hostname) source = "direct";
    try {
      visitor = sessionStorage.visitor || visitor;
      sessionStorage.visitor = visitor;
      source = sessionStorage.source || source;
      sessionStorage.source = source;
    } catch {}
    function record(label = "") {
      fetch("/api/activity", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor,
          page,
          source: source.slice(0, 80),
          label: label.slice(0, 120),
        }),
      }).catch(() => {});
    }
    const timer = setTimeout(() => record(), 0);
    function click(event: MouseEvent) {
      const item =
        event.target instanceof Element &&
        event.target.closest("a,button,summary");
      if (item)
        // Prefer a label, then a card's heading, then its visible text with
        // the spacing between elements kept (textContent runs them together).
        record(
          item.getAttribute("aria-label") ||
            (
              item.querySelector("h1,h2,h3") as HTMLElement | null
            )?.innerText.trim() ||
            (item as HTMLElement).innerText.replace(/\s+/g, " ").trim() ||
            "Link",
        );
    }
    document.addEventListener("click", click, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", click, true);
    };
  }, []);
  if (process.env.NEXT_PUBLIC_HOSTED !== "yes") return null;
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
