import { meta, Schema, pageNode, trail } from "@/lib/search";
export const metadata = meta(
  "/blogs/apply",
  "Write for Field Notes | Lakshay Saxena",
  "Pitch a guest article about development, AI automation or growing a business. Share a practical lesson from a project you worked on.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Schema
        nodes={[
          pageNode("WebPage", "/blogs/apply", "Write for Field Notes"),
          trail(["Field Notes", "/blogs"], ["Write with me", "/blogs/apply"]),
        ]}
      />
      {children}
    </>
  );
}
