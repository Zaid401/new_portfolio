import { meta, Schema, pageNode, trail } from "@/lib/search";
export const metadata = meta(
  "/blogs/apply",
  "Join as a Blog Writer | Field Notes Writer Program",
  "Join the Field Notes writer program. Create a writer account and publish practical articles on business, career growth or self growth under your own name.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Schema
        nodes={[
          pageNode("WebPage", "/blogs/apply", "Join as a blog writer"),
          trail(
            ["Field Notes", "/blogs"],
            ["Join as a writer", "/blogs/apply"],
          ),
        ]}
      />
      {children}
    </>
  );
}
