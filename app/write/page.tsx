import "@fontsource-variable/inter";
import { redirect, notFound } from "next/navigation";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import DashboardShell from "@/app/[vault]/DashboardShell";
import Library from "@/app/[vault]/Library";
import Editor from "@/app/[vault]/Editor";
import ProfileForm from "@/app/[vault]/ProfileForm";
import "@/app/[vault]/desk.css";
import "@/app/[vault]/workspace.css";
import { currentWriter } from "@/lib/writers";
import { posts, post } from "@/lib/posts";
import { profile, avatarUrl } from "@/lib/profiles";
import { signOut } from "./auth";
import ConfirmNotice from "./Notice";
import { save, toggle, remove, duplicate, saveProfile } from "./studio";

export const metadata = {
  title: "Writer studio · Field Notes",
  robots: { index: false, follow: false },
};

export default async function WriterStudio({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const writer = await currentWriter();
  if (!writer) redirect("/write/signin");
  const q = await searchParams;
  const tab = q.tab === "profile" ? "profile" : "blogs";
  const me = await profile(writer.pid);
  if (!me) redirect("/write/signin");

  let body;
  if (tab === "profile")
    body = (
      <ProfileForm
        action={saveProfile}
        profile={me}
        avatar={me.hasAvatar ? avatarUrl(me.pid, me.edited) : null}
      />
    );
  else if (q.edit) {
    const item =
      q.edit === "new" ? undefined : await post(q.edit, true, writer.pid);
    if (q.edit !== "new" && !item) notFound();
    body = <Editor save={save} item={item} author={me.name} />;
  } else
    body = (
      <Library
        writer
        canPublish={writer.confirmed}
        base="/write"
        items={await posts(true, writer.pid)}
        actions={{ toggle, remove, duplicate }}
      />
    );

  return (
    <DirectionProvider locale="en-IN">
      <DashboardShell
        view={tab}
        reviewCount={0}
        signOut={signOut}
        writer={{ name: me.name }}
      >
        {!writer.confirmed && <ConfirmNotice email={writer.email!} />}
        {q.reset && (
          <section className="card notice" role="status">
            <div>
              <b>Password updated</b>
              <p>You’re signed in, and other devices have been signed out.</p>
            </div>
          </section>
        )}
        {body}
      </DashboardShell>
    </DirectionProvider>
  );
}
