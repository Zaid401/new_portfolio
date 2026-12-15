"use client";
import { useState } from "react";
import OptionSelect from "@/components/OptionSelect";
import {
  Mail,
  Phone,
  Download,
  CalendarClock,
  Check,
  Archive,
  Save,
  RotateCcw,
} from "lucide-react";
import { exportCsv } from "./exportCsv";
import { updateLead } from "./actions";
import { statuses, priorities } from "./options";
import { date } from "./Metrics";
export type Lead = {
  id: number;
  name: string;
  company: string;
  subject: string;
  message: string;
  email: string;
  phone: string;
  created: number;
  handled: number;
  priority: string;
  status: string;
  notes: string | null;
  reminder: string | null;
};
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}
export default function Inbox({
  rows,
  slug,
  count,
  previous,
  next,
  initial,
}: {
  rows: Lead[];
  slug: string;
  count: number;
  previous: string;
  next: string;
  /** Enquiry to open first, e.g. from a notification. */
  initial?: number;
}) {
  const [selected, select] = useState<number | undefined>(initial),
    [feedback, set] = useState(""),
    [busy, wait] = useState(false);
  const lead = rows.find((r) => r.id === selected) || rows[0];
  if (!lead)
    return (
      <section className="card">
        <h2>No enquiries found</h2>
        <p>
          New messages and writer applications will appear here. Clear any
          filters to see the full inbox.
        </p>
      </section>
    );
  return (
    <div className="split">
      <section className="card records">
        <h2>
          Enquiries ({count})
          <button
            title="Download the visible enquiries"
            onClick={() =>
              exportCsv("enquiries.csv", [
                [
                  "Received (IST)",
                  "Name",
                  "Company",
                  "Email",
                  "Phone",
                  "Subject",
                  "Message",
                  "Status",
                  "Priority",
                  "Follow-up (IST)",
                  "Notes",
                ],
                ...rows.map((r) => [
                  date.format(r.created),
                  r.name,
                  r.company,
                  r.email,
                  r.phone,
                  r.subject,
                  r.message,
                  r.status,
                  r.priority,
                  r.reminder || "",
                  r.notes || "",
                ]),
              ])
            }
          >
            <Download />
            Export {previous || next ? "page" : ""}
          </button>
        </h2>
        {rows.map((r) => (
          <button
            key={r.id}
            disabled={busy}
            aria-pressed={r.id === lead.id}
            onClick={() => {
              if (
                r.id !== lead.id &&
                feedback === "Unsaved changes" &&
                !confirm("Discard unsaved changes?")
              )
                return;
              if (r.id !== lead.id) {
                select(r.id);
                set("");
              }
              if (matchMedia("(max-width: 1100px)").matches)
                document.getElementById("detail")?.scrollIntoView();
            }}
          >
            <span className="initial">{initials(r.name)}</span>
            <span>
              <b>{r.name}</b>
              <small>{r.company || date.format(r.created)}</small>
            </span>
            <span>
              <b>{r.subject}</b>
              <small>{r.message}</small>
            </span>
            <span>
              <mark>{r.status}</mark>
              <small>{r.priority}</small>
            </span>
          </button>
        ))}
        <div className="actions">
          {previous && <a href={previous}>Previous</a>}
          {next && <a href={next}>Next</a>}
        </div>
      </section>
      <form
        id="detail"
        className="card detail"
        key={lead.id + lead.status}
        onChange={() => set("Unsaved changes")}
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const intent = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
            "value",
          );
          if (intent) data.set("status", intent);
          wait(true);
          try {
            await updateLead(slug, lead.id, data);
            set("Changes saved");
          } catch {
            set("Could not save. Try again.");
          } finally {
            wait(false);
          }
        }}
      >
        <div className="identity">
          <span className="initial">{initials(lead.name)}</span>
          <div>
            <h2>{lead.name}</h2>
            <p>{lead.company}</p>
          </div>
        </div>
        <p>Received {date.format(lead.created)} IST</p>
        <div className="actions">
          <OptionSelect
            aria-label="Status"
            name="status"
            defaultValue={lead.status}
            options={statuses}
            onChange={() => set("Unsaved changes")}
          />
          <OptionSelect
            aria-label="Priority"
            name="priority"
            defaultValue={lead.priority}
            options={priorities}
            onChange={() => set("Unsaved changes")}
          />
        </div>
        {lead.email && (
          <a href={"mailto:" + lead.email}>
            <Mail />
            {lead.email}
          </a>
        )}
        {lead.phone && (
          <a href={"tel:" + lead.phone}>
            <Phone />
            {lead.phone}
          </a>
        )}
        <div className="brief">
          <b>{lead.subject}</b>
          <p>{lead.message}</p>
        </div>
        <label>
          <CalendarClock /> Follow-up (IST)
          <input
            name="reminder"
            type="datetime-local"
            defaultValue={lead.reminder || ""}
          />
        </label>
        <label>
          Internal notes
          <textarea
            rows={3}
            name="notes"
            maxLength={4000}
            defaultValue={lead.notes || ""}
          />
        </label>
        <fieldset className="actions" disabled={busy}>
          <button className="primary">
            <Save />
            Save
          </button>
          {lead.email && (
            <a
              href={
                "mailto:" +
                lead.email +
                "?subject=" +
                encodeURIComponent("Re: " + lead.subject)
              }
            >
              <Mail />
              Reply
            </a>
          )}
          <button value={lead.handled ? "New" : "Handled"}>
            {lead.handled ? <RotateCcw /> : <Check />}
            {lead.handled ? "Reopen" : "Mark as handled"}
          </button>
          {lead.status !== "Archived" && (
            <button value="Archived">
              <Archive />
              Archive
            </button>
          )}
        </fieldset>
        <p role="status">{busy ? "Saving…" : feedback}</p>
      </form>
    </div>
  );
}
