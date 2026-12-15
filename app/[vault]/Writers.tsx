import { BadgeCheck, BadgeX, UsersRound, ArrowUpRight } from "lucide-react";
import VerifiedSeal from "@/components/VerifiedSeal";
import { database, NOW_MS } from "@/lib/db";
import { avatarUrl } from "@/lib/profiles";
import { setVerified } from "./verification";
import { date } from "./Metrics";

type Row = {
  pid: string;
  name: string;
  username: string;
  verified: number;
  hasAvatar: number;
  edited: number;
  email: string;
  confirmed: number | null;
  created: number;
  posts: number;
  live: number;
};

export default async function Writers({ slug }: { slug: string }) {
  const db = await database();
  const { rows } = await db.execute(
    "SELECT p.pid,name,username::text username,verified,(avatar IS NOT NULL)::int \"hasAvatar\",coalesce(edited,0) edited,email::text email,confirmed,created,(SELECT count(*) FROM posts WHERE owner=p.pid) posts,(SELECT count(*) FROM posts WHERE owner=p.pid AND published<=" +
      NOW_MS +
      ") live FROM profiles p JOIN accounts a ON a.pid=p.pid WHERE role='writer' ORDER BY created DESC",
  );
  const writers = rows as unknown as Row[];
  return (
    <>
      <div className="tools">
        <div>
          <h1>
            Writers <em>{writers.length}</em>
          </h1>
          <p>
            Writers who signed up through the program. Verify the ones you trust
            to show the seal beside their name.
          </p>
        </div>
        <a href="/blogs/apply" target="_blank" rel="noreferrer">
          Writer program <ArrowUpRight />
        </a>
      </div>
      <section className="card writers">
        {!writers.length && (
          <p>
            <UsersRound /> No writers yet. Share the writer program page to
            invite some.
          </p>
        )}
        {writers.map((w) => (
          <div className="writer-row" key={w.pid}>
            {w.hasAvatar ? (
              <img className="avatar" alt="" src={avatarUrl(w.pid, w.edited)} />
            ) : (
              <span className="avatar">{w.name[0]?.toUpperCase()}</span>
            )}
            <div>
              <b>
                {w.name}
                {!!w.verified && <VerifiedSeal />}
              </b>
              <small>
                @{w.username} · <bdi dir="ltr">{w.email}</bdi>
              </small>
            </div>
            <div>
              <mark data-tone={w.confirmed ? "ok" : "wait"}>
                {w.confirmed ? "Email confirmed" : "Unconfirmed"}
              </mark>
              <small>
                {w.live} live · {w.posts} total · joined{" "}
                {date.format(w.created).split(",")[0]}
              </small>
            </div>
            <form action={setVerified.bind(null, slug, w.pid, !w.verified)}>
              <button
                className={w.verified ? undefined : "primary"}
                disabled={!w.verified && !w.confirmed}
                title={
                  !w.verified && !w.confirmed
                    ? "They need to confirm their email first"
                    : undefined
                }
              >
                {w.verified ? <BadgeX /> : <BadgeCheck />}
                {w.verified ? "Remove badge" : "Verify"}
              </button>
            </form>
          </div>
        ))}
      </section>
    </>
  );
}
