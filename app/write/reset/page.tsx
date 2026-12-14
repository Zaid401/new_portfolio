import AuthShell from "../AuthShell";
import { ResetForm } from "../RecoveryForms";
import { peek } from "@/lib/writers";

export const metadata = {
  title: "Choose a new password · Field Notes",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  const valid = !!token && (await peek(token, "reset"));
  return (
    <AuthShell single switchTo={["Remembered it?", "Sign in", "/write/signin"]}>
      {valid ? (
        <ResetForm token={token} />
      ) : (
        <div className="auth-form">
          <div className="text-title-2-medium">This link has expired</div>
          <p className="text-body-regular text-text-secondary">
            Reset links work once and last 1 hour. Request a new one and use the
            latest email.
          </p>
          <a className="text-body-regular link" href="/write/forgot">
            Send a new reset link
          </a>
        </div>
      )}
    </AuthShell>
  );
}
