import { currentWriter } from "@/lib/writers";
import { ownCover } from "@/lib/studio";

// A writer's own banner previews, drafts included.
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const writer = await currentWriter();
  if (!writer) return new Response(null, { status: 404 });
  return ownCover(writer, (await params).id);
}
