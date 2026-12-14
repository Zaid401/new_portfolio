import "@fontsource-variable/inter";
import "./auth.css";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import type { RemixiconComponentType } from "@remixicon/react";

/** Top bar + glowing background shared by every writer auth page. */
export default function AuthShell({
  switchTo,
  single,
  children,
}: {
  /** Link in the top-right corner, e.g. ["Already a writer?", "Sign in", "/write/signin"]. */
  switchTo?: [string, string, string];
  /** A single narrow card (recovery pages) instead of the two-column layout. */
  single?: boolean;
  children: React.ReactNode;
}) {
  return (
    <DirectionProvider locale="en-IN">
      <div className="dark auth-page">
        <header className="auth-top">
          <a className="auth-brand" href="/blogs" aria-label="Field Notes home">
            <span aria-hidden>
              <svg viewBox="0 0 52 40" fill="currentColor">
                <path d="M11 4H21L12 28H21L18 36H0ZM27 4H52L49 12H30L29 16H47L40 36H21L24 28H33L35 24H19Z" />
              </svg>
            </span>
            <span className="text-headline-semibold">Lakshay Saxena</span>
          </a>
          {switchTo && (
            <p className="auth-switch text-body-regular">
              <span>{switchTo[0]} </span>
              <a href={switchTo[2]}>{switchTo[1]}</a>
            </p>
          )}
        </header>
        <main className={single ? "auth-card single" : "auth-card"}>
          {children}
        </main>
      </div>
    </DirectionProvider>
  );
}

/** The left-hand pitch: icon, heading, benefits and three quick facts. */
export function AuthIntro({
  Icon,
  title,
  text,
  features,
  stats,
}: {
  Icon: RemixiconComponentType;
  title: string;
  text: string;
  features: [RemixiconComponentType, string, string][];
  stats: [RemixiconComponentType, string, string][];
}) {
  return (
    <section className="auth-intro">
      <span className="auth-tile big" aria-hidden>
        <Icon />
      </span>
      <div>
        <h1 className="text-large-title-bold">{title}</h1>
        <p className="text-headline-regular text-text-secondary">{text}</p>
      </div>
      <ul className="auth-features">
        {features.map(([FeatureIcon, heading, body]) => (
          <li key={heading}>
            <span className="auth-tile small" aria-hidden>
              <FeatureIcon />
            </span>
            <div>
              <h2 className="text-headline-semibold">{heading}</h2>
              <p className="text-body-regular text-text-secondary">{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="auth-stats">
        {stats.map(([StatIcon, value, label]) => (
          <div key={label}>
            <StatIcon aria-hidden />
            <b className="text-title-2-bold">{value}</b>
            <span className="text-body-2-regular text-text-secondary">
              {label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
