import { signedIn } from "../../actions";
import { ownCover } from "@/lib/studio";

// Admin banner preview: serves covers for drafts and scheduled posts too.
export async function GET(
  _: Request,
  { params }: { params: Promise<{ vault: string; id: string }> },
) {
  const { vault, id } = await params;
  const pid = await signedIn(vault);
  if (!pid) return new Response(null, { status: 404 });
  return ownCover({ pid, admin: true, name: "Admin" }, id);
}
