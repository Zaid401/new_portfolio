"use client";
import Toast from "@/components/Toast";
import { startTransition, useActionState } from "react";
import { send } from "./send";
import { Roll } from "@/components/Links";
import { ArrowUpRight } from "lucide-react";
export default function Enquiry({
  title,
  brief,
  service,
}: {
  title?: string;
  brief?: string;
  service?: string;
}) {
  const [state, action, pending] = useActionState(send, "");
  const message = title
    ? "I’d like to build something similar to " +
      title +
      ". " +
      brief +
      "\n\nWhat would the timeline and budget look like?"
    : service
      ? "I’d like your help with " + service + ". "
      : "";
  if (state === "sent")
    return (
      <div className="glass enquiry">
        <Toast message="Enquiry sent. I’ll be in touch soon." />
        <h3>Thanks for reaching out.</h3>I’ve received your project details and
        will be in touch soon.<a href="/">Return to portfolio ↗</a>
      </div>
    );
  return (
    <form
      className="glass enquiry"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <div className="pair">
        <label>
          Your name
          <input name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Email address (optional)
          <input
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
          />
        </label>
      </div>
      <div className="pair">
        <label>
          Phone number
          <input
            type="tel"
            required
            name="phone"
            autoComplete="tel"
            maxLength={32}
            minLength={7}
            pattern={String.raw`(?=(?:\D*\d){7,15}\D*$)\+?[0-9\(\) .\-]+`}
            title="Enter 7 to 15 digits, including your country code if needed"
          />
        </label>
        <label>
          Company (optional)
          <input name="company" autoComplete="organization" maxLength={120} />
        </label>
      </div>
      <label>
        What do you need help with?
        <input
          name="subject"
          required
          maxLength={150}
          defaultValue={title || service}
          placeholder="A booking app, a sales workflow…"
        />
      </label>
      <label>
        Tell me about the project
        <textarea
          name="message"
          rows={5}
          required
          maxLength={4000}
          defaultValue={message}
          placeholder="Who’s it for? What should it do? Include a budget or launch date if you have one."
        />
      </label>
      {state && (
        <>
          <Toast message={state} error />
          <span role="alert">{state}</span>
        </>
      )}
      <button
        className="glass action"
        type="submit"
        disabled={pending}
        aria-label="Send enquiry"
      >
        <Roll text={pending ? "Sending…" : "Send enquiry"} />
        <ArrowUpRight size={19} />
      </button>
      <small>I’ll use your details to follow up about this project.</small>
    </form>
  );
}
