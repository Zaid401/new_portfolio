import { redirect } from "next/navigation";
import {
  RiQuillPenLine,
  RiUserLine,
  RiGroupLine,
  RiSendPlaneLine,
  RiVerifiedBadgeLine,
  RiGiftLine,
  RiFlashlightLine,
  RiUserStarLine,
} from "@remixicon/react";
import { currentWriter } from "@/lib/writers";
import AuthShell, { AuthIntro } from "../AuthShell";
import { SignupForm } from "../AuthForm";
import { signUp } from "../auth";
import { niches } from "../niches";

export const metadata = {
  title: "Join as a writer · Field Notes",
  description:
    "Create a Field Notes writer account and publish practical articles on business, career growth and self growth under your own name.",
  robots: { index: false, follow: true },
};

export default async function Page() {
  if (await currentWriter()) redirect("/write");
  return (
    <AuthShell switchTo={["Already a writer?", "Sign in", "/write/signin"]}>
      <AuthIntro
        Icon={RiQuillPenLine}
        title="Join as a writer"
        text="Share what you’ve learned about business, careers and growing as a person with readers who want practical advice."
        features={[
          [
            RiUserLine,
            "Build your personal brand",
            "Your name, avatar, bio and link appear on every article you publish.",
          ],
          [
            RiGroupLine,
            "Reach curious readers",
            "Business owners, professionals and people working on themselves.",
          ],
          [
            RiSendPlaneLine,
            "Publish on your schedule",
            "Write in your own studio, then publish right away or schedule it.",
          ],
          [
            RiVerifiedBadgeLine,
            "Earn the verified badge",
            "Regular contributors get the verified seal beside their name.",
          ],
        ]}
        stats={[
          [RiGiftLine, "Free", "To join"],
          [RiFlashlightLine, "Instant", "Publishing"],
          [RiUserStarLine, "Yours", "Byline & profile"],
        ]}
      />
      <SignupForm action={signUp} niches={niches} />
    </AuthShell>
  );
}
