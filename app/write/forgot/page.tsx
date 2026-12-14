import AuthShell from "../AuthShell";
import { ForgotForm } from "../RecoveryForms";

export const metadata = {
  title: "Reset your password · Field Notes",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <AuthShell single switchTo={["Remembered it?", "Sign in", "/write/signin"]}>
      <ForgotForm />
    </AuthShell>
  );
}
