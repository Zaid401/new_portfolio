"use client";
import { useEffect, useRef, useState } from "react";
import { Bell, Inbox, UserPlus, ArrowUpRight, CheckCheck } from "lucide-react";

export type Alert = {
  kind: "enquiry" | "writer";
  key: string;
  title: string;
  detail: string;
  created: number;
  href: string;
};

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
function ago(time: number) {
  const minutes = Math.round((time - Date.now()) / 60000);
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, "hour");
  return relative.format(Math.round(hours / 24), "day");
}

/** Bell that opens a glass dropdown of open enquiries and new writers. */
export default function Notifications({
  alerts,
  openCount,
}: {
  alerts: Alert[];
  openCount: number;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const label =
    openCount === 1 ? "1 open enquiry" : openCount + " open enquiries";
  return (
    <div className="notify" ref={wrap}>
      <button
        ref={button}
        type="button"
        className="alerts"
        aria-label={"Notifications, " + label}
        aria-expanded={open}
        aria-controls="notify-panel"
        title="Notifications"
        onClick={() => setOpen(!open)}
      >
        <Bell />
        {alerts.length > 0 && <i />}
      </button>
      {open && (
        <div
          id="notify-panel"
          className="notify-panel"
          role="dialog"
          aria-label="Notifications"
        >
          <header>
            <b>Notifications</b>
            <small>{label}</small>
          </header>
          {alerts.length ? (
            <ul>
              {alerts.map((a) => (
                <li key={a.key}>
                  <a href={a.href} onClick={() => setOpen(false)}>
                    <span className="notify-icon" aria-hidden>
                      {a.kind === "enquiry" ? <Inbox /> : <UserPlus />}
                    </span>
                    <span>
                      <b>{a.title}</b>
                      <small>{a.detail}</small>
                    </span>
                    <time dateTime={new Date(a.created).toISOString()}>
                      {ago(a.created)}
                    </time>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="notify-empty">
              <CheckCheck aria-hidden />
              You’re all caught up.
            </p>
          )}
          <a className="notify-all" href="?tab=enquiries">
            View all enquiries <ArrowUpRight />
          </a>
        </div>
      )}
    </div>
  );
}
