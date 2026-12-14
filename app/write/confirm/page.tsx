import AuthShell from "../AuthShell";
import { consume } from "@/lib/writers";
import { database } from "@/lib/db";

export const metadata = {
  title: "Confirm your email · Field Notes",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  const pid = token ? await consume(token, "confirm") : null;
  if (pid)
    await (
      await database()
    ).execute({
      sql: "UPDATE accounts SET confirmed=coalesce(confirmed,?) WHERE pid=?",
      args: [Date.now(), pid],
    });
  return (
    <AuthShell single switchTo={["Writer studio", "Open", "/write"]}>
      <div className="auth-form" role="status">
        <div className="text-title-2-medium">
          {pid ? "Email confirmed" : "This link has expired"}
        </div>
        <p className="text-body-regular text-text-secondary">
          {pid
            ? "Thanks. You can now publish articles from your writer studio."
            : "Confirmation links work once and last 48 hours. Sign in and use “Resend email” in your studio to get a new one."}
        </p>
        <a className="text-body-regular link" href="/write">
          Go to your studio
        </a>
      </div>
    </AuthShell>
  );
}
