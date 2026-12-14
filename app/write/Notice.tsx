"use client";
import { useActionState, startTransition } from "react";
import { MailCheck } from "lucide-react";
import { resendConfirmation } from "./auth";

/** Shown in the studio until the writer confirms their email. */
export default function ConfirmNotice({ email }: { email: string }) {
  const [status, resend, pending] = useActionState(resendConfirmation, "");
  return (
    <section className="card notice" role="status">
      <MailCheck />
      <div>
        <b>Confirm your email to publish</b>
        <p>
          {status === "sent"
            ? "Sent. Check your inbox for the newest link."
            : status ||
              "We sent a link to " +
                email +
                ". You can write drafts now; publishing unlocks once you confirm."}
        </p>
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => resend())}
      >
        {pending ? "Sending…" : "Resend email"}
      </button>
    </section>
  );
}
