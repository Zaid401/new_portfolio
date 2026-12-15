import "server-only";
import { database } from "./db";
export type Profile = {
  pid: string;
  role: "admin" | "writer";
  name: string;
  username: string;
  bio: string | null;
  followers: number;
  website: string | null;
  location: string | null;
  niche: string | null;
  verified: number;
  edited: number;
  hasAvatar: number;
};
export async function profile(pid: string) {
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT pid,role,name,username::text username,bio,followers,website,location,niche,verified,coalesce(edited,0) edited,(avatar IS NOT NULL)::int \"hasAvatar\" FROM profiles WHERE pid=?",
    args: [pid],
  });
  // Spread to a plain object so it can cross into client components.
  return rows[0] ? ({ ...rows[0] } as unknown as Profile) : undefined;
}
/** Public avatar URL, cache-busted by the profile's last edit. */
export function avatarUrl(pid: string, edited: number) {
  return "/avatars/" + encodeURIComponent(pid) + "?v=" + edited;
}
