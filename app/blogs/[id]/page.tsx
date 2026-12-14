import { cache } from "react";
import { post } from "@/lib/posts";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import Engage from "./Engage";
const read = cache(async (id: string) => (await post(id)) ?? notFound());
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const p = await read((await params).id);
  return { title: p.title + " · Field notes", description: p.summary };
}
export default async function Article({ params }: Props) {
  const p = await read((await params).id);
  return (
    <article className="reading">
      <a href="/blogs">← All stories</a>
      <h1>{p.title}</h1>
      <p className="deck">{p.summary}</p>
      <div className="byline">
        <i>{p.author[0]}</i>
        <div>
          {p.author}
          <br />
          <small>
            {p.minutes} min read　·　
            {new Date(p.published!).toLocaleDateString("en-IN", {
              dateStyle: "long",
              timeZone: "Asia/Kolkata",
            })}
          </small>
        </div>
      </div>
      <Engage id={p.id} likes={p.likes} views={p.views} title={p.title} />
      {!!p.cover && (
        <img
          className="cover"
          alt=""
          src={"/blogs/" + p.id + "/cover?v=" + p.updated}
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
      <a className="glass action" href="/blogs/apply">
        Apply to write ↗
      </a>
    </article>
  );
}
