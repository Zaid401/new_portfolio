"use client";
import { useEffect, useState } from "react";
import { track } from "./track";
import { Heart, Eye, Share2 } from "lucide-react";
import Toast from "@/components/Toast";
export default function Engage({
  id,
  title,
  likes,
  views,
}: {
  id: string;
  title: string;
  likes: number;
  views: number;
}) {
  const [stats, set] = useState({ likes, views, mine: false }),
    [key, identify] = useState(""),
    [busy, wait] = useState(false),
    [message, notify] = useState("");
  useEffect(() => {
    let token = Array.from(crypto.getRandomValues(new Uint8Array(18)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    try {
      token = localStorage.readerId || token;
      localStorage.readerId = token;
    } catch {}

    track(id, token)
      .then((result) => {
        set(result);
        identify(token);
      })
      .catch(() => notify("Couldn’t refresh the counts."));
  }, [id]);
  async function toggle() {
    wait(true);
    try {
      set(await track(id, key, !stats.mine));
    } catch {
      notify("Couldn’t save your like. Try again.");
    } finally {
      wait(false);
    }
  }
  async function share() {
    notify("");
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ url, title });
      else {
        await navigator.clipboard.writeText(url);
        notify("Article link copied.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        prompt("Copy the article link", url);
    }
  }
  return (
    <div className="metrics engage">
      <button
        aria-pressed={stats.mine}
        disabled={!key || busy}
        onClick={toggle}
      >
        <Heart size={19} fill={stats.mine ? "currentColor" : "none"} />
        {stats.likes} {stats.mine ? "Liked" : "Like"}
      </button>
      <Eye size={19} />
      {stats.views} {stats.views === 1 ? "view" : "views"}
      <button onClick={share}>
        <Share2 size={18} /> Share
      </button>
      {message && <Toast key={message} message={message} />}
    </div>
  );
}
