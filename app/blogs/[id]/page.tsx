import { meta, absolute, person, Schema, pageNode, trail } from "@/lib/search";
import { cache } from "react";
import { post } from "@/lib/posts";
import { notFound } from "next/navigation";
import Image from "next/image";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import Engage from "./Engage";
import VerifiedSeal from "@/components/VerifiedSeal";
import { avatarUrl } from "@/lib/profiles";
const read = cache(async (id: string) => (await post(id)) ?? notFound());
// Rendered on first visit, then cached (see the listing page).
export const revalidate = 60;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const p = await read((await params).id);

  const path = "/blogs/" + p.id;
  const base = meta(
    path,
    p.metaTitle || p.title,
    p.metaDescription || p.summary,
    p.cover ? path + "/cover?v=" + p.updated : undefined,
  );
  return {
    ...base,
    authors: [{ name: p.author }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      authors: [p.author],
      modifiedTime: new Date(Math.max(p.updated, p.published!)).toISOString(),
      publishedTime: new Date(p.published!).toISOString(),
      section: p.category || undefined,
      tags: p.tags?.split(","),
    },
  };
}
export default async function Article({ params }: Props) {
  const p = await read((await params).id);
  // When the byline author is the publisher, show their profile inline.
  const self = !!p.publisher && p.author === p.publisherName;
  return (
    <article className="reading">
      <Schema
        nodes={[
          trail(["Field Notes", "/blogs"], [p.title, "/blogs/" + p.id]),
          {
            ...pageNode("BlogPosting", "/blogs/" + p.id, p.title),
            headline: p.title,
            description: p.metaDescription || p.summary,
            author:
              p.author === person.name
                ? { "@id": person["@id"] }
                : { "@type": "Person", name: p.author },
            publisher: { "@id": person["@id"] },
            mainEntityOfPage: absolute("/blogs/" + p.id),
            datePublished: new Date(p.published!).toISOString(),
            dateModified: new Date(
              Math.max(p.updated, p.published!),
            ).toISOString(),
            image: p.cover
              ? absolute("/blogs/" + p.id + "/cover?v=" + p.updated)
              : undefined,
            articleSection: p.category || undefined,
            keywords: p.tags?.split(","),
            wordCount: p.body.trim().split(/\s+/).length,
          },
        ]}
      />
      <a href="/blogs">← All stories</a>
      {p.category && <small>{p.category}</small>}
      <h1>{p.title}</h1>
      <p className="deck">{p.summary}</p>
      <div className="byline">
        {self && p.publisherAvatar ? (
          <Image
            className="avatar"
            alt=""
            src={avatarUrl(p.publisher!, p.publisherEdited)}
            width={44}
            height={44}
          />
        ) : (
          <i>{p.author[0]}</i>
        )}
        <div>
          {p.author === person.name ? (
            <a href="/#about" rel="author">
              {p.author}
            </a>
          ) : (
            p.author
          )}
          <br />
          <small>
            {p.minutes} min read　·　
            {new Date(p.published!).toLocaleDateString("en-IN", {
              dateStyle: "long",
              timeZone: "Asia/Kolkata",
            })}
            {p.publisher && (
              <>
                {"　·　Published by "}
                {p.publisherRole === "admin" ? "Admin" : p.publisherName}
                {!!p.publisherVerified && <VerifiedSeal />}
              </>
            )}
          </small>
        </div>
      </div>
      <Engage id={p.id} likes={p.likes} views={p.views} title={p.title} />
      {!!p.cover && (
        <Image
          className="cover"
          alt=""
          src={"/blogs/" + p.id + "/cover?v=" + p.updated}
          width={1600}
          height={900}
          sizes="(max-width: 830px) 90vw, 740px"
          loading="eager"
          fetchPriority="high"
        />
      )}
      <div className="prose">
        <Markdown
          remarkPlugins={[gfm]}
          components={{ a: (props) => <a {...props} rel="noreferrer" /> }}
        >
          {p.body}
        </Markdown>
      </div>
      {p.tags && <p>{p.tags.split(",").join(" · ")}</p>}
      <a className="glass action" href="/contact">
        Discuss a project ↗
      </a>
    </article>
  );
}
