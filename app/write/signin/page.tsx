import { redirect } from "next/navigation";
import {
  RiQuillPenLine,
  RiFolderOpenLine,
  RiBarChartLine,
  RiSendPlaneLine,
  RiGiftLine,
  RiFlashlightLine,
  RiUserStarLine,
} from "@remixicon/react";
import { currentWriter } from "@/lib/writers";
import AuthShell, { AuthIntro } from "../AuthShell";
import { SigninForm } from "../AuthForm";
import { signIn } from "../auth";

export const metadata = {
  title: "Writer sign in · Field Notes",
  robots: { index: false, follow: true },
};

export default async function Page() {
  if (await currentWriter()) redirect("/write");
  return (
    <AuthShell switchTo={["New writer?", "Join now", "/write/signup"]}>
      <AuthIntro
        Icon={RiQuillPenLine}
        title="Welcome back, writer"
        text="Sign in to keep writing, publishing and tracking how your articles are doing."
        features={[
          [
            RiFolderOpenLine,
            "Manage your drafts",
            "Pick up where you left off and refine your articles anytime.",
          ],
          [
            RiBarChartLine,
            "Track your articles",
            "See views and likes for everything you’ve published.",
          ],
          [
            RiSendPlaneLine,
            "Publish anytime",
            "Publish instantly or schedule articles for later.",
          ],
        ]}
        stats={[
          [RiGiftLine, "Free", "To join"],
          [RiFlashlightLine, "Instant", "Publishing"],
          [RiUserStarLine, "Yours", "Byline & profile"],
        ]}
      />
      <SigninForm action={signIn} />
    </AuthShell>
  );
}
