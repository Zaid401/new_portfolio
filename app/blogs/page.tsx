import { meta, pageNode, Schema, trail, absolute } from "@/lib/search";
export const metadata = meta(
  "/blogs",
  "Field Notes | AI Automation, Development & Business Growth",
  "Read practical guides from Lakshay Saxena on AI workflows, building software and growing a small business, with examples from India.",
);
import { posts } from "@/lib/posts";
import { Action } from "@/components/Links";
import { BookOpen, Eye, Heart } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Blogs() {
  const list = await posts();
  return (
    <>
      <Schema
        nodes={[
          {
            ...pageNode("Blog", "/blogs", "Field Notes"),
            blogPost: list.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: absolute("/blogs/" + p.id),
            })),
          },
          trail(["Field Notes", "/blogs"]),
        ]}
      />
      <div className="journal-intro">
        <small>LAKSHAY SAXENA　/　BLOGS</small>
        <h1>
          Field notes<span>.</span>
        </h1>
        <p>
          Practical lessons from building web apps, automating work and running
          projects from Kota.
        </p>
      </div>
      {list.map((p) => (
        <a className="story-line" key={p.id} href={"/blogs/" + p.id}>
          <div>
            <small>
              {p.author}　·　
              {new Date(p.published!).toLocaleDateString("en-IN", {
                dateStyle: "medium",
                timeZone: "Asia/Kolkata",
              })}
            </small>
            <h2>{p.title}</h2>
            <p>{p.summary}</p>
            <small className="metrics">
              {p.minutes} min read <Eye size={16} />
              {p.views}
              <Heart size={16} />
              {p.likes}
            </small>
          </div>
          {!!p.cover && (
            <img alt="" src={"/blogs/" + p.id + "/cover?v=" + p.updated} />
          )}
        </a>
      ))}
      {!list.length && (
        <section className="first-note">
          <BookOpen size={36} />
          <h2>Have a story to share?</h2>
          <p>
            The first issue is in the works. I’m looking for developers and
            founders who can walk readers through a real project, including what
            went wrong.
          </p>
          <Action text="Apply to write" href="/blogs/apply" />
        </section>
      )}
    </>
  );
}
