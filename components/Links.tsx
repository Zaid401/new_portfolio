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
/** The ZK monogram; colour and size come from the surrounding styles. */
export function Monogram() {
  return (
    <svg
      width="72"
      height="26"
      viewBox="201 296 1082 391"
      fill="currentColor"
      aria-hidden
    >
      <path d="M355 296L787 297L740 407L725 416L465 560L396 591L455 589H671L631 687H201L242 586L260 574L425 478L505 428L592 394H314ZM823 297H948L885 447L1089 297H1283L1004 496L1172 687H985L852 537L791 687H666Z" />
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="#home" aria-label={profile.name + " home"}>
      <Monogram />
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
