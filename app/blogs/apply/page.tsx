"use client";
import { useActionState, startTransition } from "react";
import { apply } from "./send";
import Toast from "@/components/Toast";
import { Roll } from "@/components/Links";
export default function Apply() {
  const [status, submit, pending] = useActionState(apply, "");
  return (
    <div className="pitch">
      <a href="/blogs">← All stories</a>
      <h1>
        Write with me<span>.</span>
      </h1>
      {status === "sent" ? (
        <>
          <Toast message="Application received." />
          <p>
            Thank you for sharing your idea. I’ll review it and follow up by
            email.
          </p>
        </>
      ) : (
        <>
          <p>
            Pitch a lesson from your own work. What did you build, and what
            could someone else learn from it?
          </p>
          <form
            className="glass"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              startTransition(() => submit(data));
            }}
          >
            <label>
              Your name
              <input name="name" required maxLength={100} />
            </label>
            <label>
              Email
              <input type="email" name="email" required maxLength={254} />
            </label>
            <label>
              Story idea
              <textarea rows={5} required maxLength={4000} name="pitch" />
            </label>
            <label>
              Writing sample URL (optional)
              <input type="url" name="sample" maxLength={500} />
            </label>
            {status && <span role="alert">{status}</span>}
            <button
              className="glass action"
              aria-label="Send application"
              disabled={pending}
            >
              <Roll text={pending ? "Sending…" : "Send application"} />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
