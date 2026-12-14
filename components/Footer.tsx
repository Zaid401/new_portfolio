import Vortex from "./Vortex";
import { ArrowUp } from "lucide-react";

import { profile, socials } from "../content/portfolio";
import { Action, Brand, Roll } from "./Links";

function SocialIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      {name === "Instagram" ? (
        <>
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="12"
            cy="12"
            r="4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="18" cy="6.5" r="1.25" />
        </>
      ) : name === "X" ? (
        <path d="M18.9 2H22l-7.6 8.7L23.3 22h-7l-5.5-7.2L4.5 22H1.4l8-9.2L.9 2h7.2l5 6.6L18.9 2ZM17 20h2L7 3.9H4.8Z" />
      ) : (
        <path d="M5.4 8H1.6v14h3.8zM3.5 1.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6ZM8.5 8v14h4v-7.2c0-2.3 1-3.5 3-3.5s2.7 1.4 2.7 3.6V22h4v-8.4c0-4.1-2-6-5.3-6-2.1 0-3.5.9-4.5 2.3V8Z" />
      )}
    </svg>
  );
}

export function SocialLinks() {
  return (
    <div className="socials">
      {socials.map(({ name, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name}
        >
          <SocialIcon name={name} />
        </a>
      ))}
    </div>
  );
}
export default function Footer() {
  return (
    <footer id="contact">
      <Vortex />
      <div className="glass contact-panel">
        <Brand />
        <div className="invitation">
          <h2>What would you like to build?</h2>
          <div className="invitation-actions">
            <Action text="Start a project" href="/contact" />
            <Action text="Write with us" href="/blogs/apply" outline />
          </div>
        </div>
        <div className="reach">
          <span>Reach out</span>
          <a href={"mailto:" + profile.email} aria-label={profile.email}>
            <Roll text={profile.email} />
          </a>
        </div>
        <SocialLinks />
      </div>
      <div className="footer-base">
        <span>Kota, Rajasthan, India</span>
        <a href="#home" aria-label="Back to top">
          <Roll text="Back to top" />
          <ArrowUp size={17} />
        </a>
      </div>
    </footer>
  );
}
