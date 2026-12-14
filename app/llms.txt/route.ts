import { absolute } from "@/lib/search";
import { services, profile } from "@/content/portfolio";
import { posts } from "@/lib/posts";
export const dynamic = "force-dynamic";
export async function GET() {
  const link = (title: string, path: string) =>
    "- [" + title.replace(/[\[\]\r\n]/g, " ") + "](" + absolute(path) + ")";
  return new Response(
    [
      "# " + profile.name,
      "",
      "> Freelance full stack developer and AI automation specialist based in Kota, Rajasthan, India.",
      "",
      "## Portfolio",
      link("Projects and case studies", "/#work"),
      link("Services", "/#expertise") +
        " — " +
        services.map(([title]) => title).join(", "),
      link("Project questions", "/#faq"),
      link("Contact", "/contact"),
      "",
      "## Field Notes",
      link("Blog", "/blogs"),
      ...(await posts()).map((p) => link(p.title, "/blogs/" + p.id)),
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
