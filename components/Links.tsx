import { ArrowUpRight } from "lucide-react";
import { profile, sections } from "../content/portfolio";

export function Roll({ text }: { text: string }) {
  return (
    <span className="roll" aria-hidden>
      {[...text].map((c, i) => (
        <span
          key={i}
          aria-hidden
          style={{ transitionDelay: i * 16 + "ms" }}
          data-letter={c}
        >
          {c}
        </span>
      ))}
    </span>
  );
}
export function Brand() {
  return (
    <a className="brand" href="#home" aria-label={profile.name + " home"}>
      <svg
        width="52"
        height="40"
        viewBox="0 0 52 40"
        fill="currentColor"
        aria-hidden
      >
        <path d="M11 4H21L12 28H21L18 36H0ZM27 4H52L49 12H30L29 16H47L40 36H21L24 28H33L35 24H19Z" />
      </svg>
      <span>{profile.name}</span>
    </a>
  );
}
/** `dock`: the phone version, fixed to the bottom of the screen. */
export function Navigation({ dock }: { dock?: boolean }) {
  return (
    <nav
      className={dock ? "glass dock" : "glass"}
      aria-label={dock ? "Sections (bottom bar)" : "Sections"}
    >
      {sections.map((s) => (
        <a
          key={s}
          aria-label={s}
          href={s === "Blogs" ? "/blogs" : "#" + s.toLowerCase()}
        >
          <Roll text={s} />
        </a>
      ))}
    </nav>
  );
}
export function Action({
  text,
  href,
  label,
  outline,
}: {
  text: string;
  href: string;
  label?: string;
  /** Transparent background, for a secondary action next to a primary one. */
  outline?: boolean;
}) {
  return (
    <a
      className={outline ? "glass action outline" : "glass action"}
      aria-label={label ?? text}
      href={href}
      target={href.startsWith("https://") ? "_blank" : undefined}
      rel={href.startsWith("https://") ? "noopener noreferrer" : undefined}
    >
      <Roll text={text} />
      <ArrowUpRight size={19} />
    </a>
  );
}
