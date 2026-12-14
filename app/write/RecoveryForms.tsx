"use client";
import { useActionState, startTransition, type FormEvent } from "react";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { requestReset, resetPassword } from "./auth";

// Submit manually so typed values survive a validation error.
function submitWith(submit: (d: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => submit(data));
  };
}
function Heading({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <div className="text-title-2-medium">{title}</div>
      <p className="text-body-regular text-text-secondary">{text}</p>
    </div>
  );
}
function Alert({ message }: { message: string }) {
  return (
    <p role="alert" className="text-body-regular text-text-error-primary">
      {message}
    </p>
  );
}

export function ForgotForm() {
  const [status, submit, pending] = useActionState(requestReset, "");
  if (status === "sent")
    return (
      <div className="auth-form" role="status">
        <Heading
          title="Check your email"
          text="If a writer account uses that address, we’ve sent a link to reset your password. It expires in 1 hour."
        />
        <a className="text-body-regular link" href="/write/signin">
          Back to sign in
        </a>
      </div>
    );
  return (
    <form className="auth-form" onSubmit={submitWith(submit)}>
      <Heading
        title="Forgot your password?"
        text="Enter your account email and we’ll send you a link to choose a new one."
      />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputDir="ltr"
        isRequired
      />
      {status && <Alert message={status} />}
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [error, submit, pending] = useActionState(resetPassword, "");
  return (
    <form className="auth-form" onSubmit={submitWith(submit)}>
      <Heading
        title="Choose a new password"
        text="This signs you out on every other device."
      />
      <input type="hidden" name="token" value={token} />
      <Input
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={10}
        hint="At least 10 characters"
        isRequired
      />
      <Input
        label="Confirm new password"
        name="confirm"
        type="password"
        autoComplete="new-password"
        minLength={10}
        isRequired
      />
      {error && <Alert message={error} />}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
