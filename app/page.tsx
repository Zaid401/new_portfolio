import Activity from "../components/Activity";
import Image from "next/image";
import { ArrowDown, Globe2 } from "lucide-react";
import portrait from "../public/hero-section-portrait.png";
import side from "../public/Wavy-Haired Man in Glasses Cutout.png";
import Footer from "../components/Footer";
import Platforms from "../components/Platforms";
import Accordion from "../components/Accordion";
import "../components/sections.css";
import { profile, faqs } from "../content/portfolio";
import { Action, Brand, Navigation } from "../components/Links";
import { Motion, Clock } from "../components/Motion";
import Expertise from "../components/Expertise";
import Work from "../components/Work";
import Aurora from "../components/Aurora";

function Hero() {
  return (
    <section id="home" className="hero">
      <Aurora />
      <header>
        <Brand />
        <Navigation />
      </header>
      <div className="poster" aria-hidden>
        PORTFOLIO
      </div>
      <div className="portrait">
        <Image
          src={portrait}
          alt={profile.name}
          preload
          sizes="(max-width: 700px) 86vw, 48vw"
          quality={90}
        />
      </div>
      <div className="intro">
        <div className="hello">
          Hello, I’m{" "}
          <svg
            width="100"
            height="55"
            viewBox="0 0 100 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M3 36Q35 -11 86 33 M69 32L90 37L85 16" />
          </svg>
        </div>
        <h1>
          {profile.name.split(" ").map((s) => (
            <span key={s}>{s}</span>
          ))}
        </h1>
      </div>
      <div className="role">
        <svg className="star" viewBox="0 0 50 50" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 30 + " 25 25)"}
              d="M25 1V49"
              stroke="currentColor"
              strokeWidth="5"
            />
          ))}
        </svg>
        <p>
          Full Stack Developer
          <br />
          <span>
            &amp; AI Automation
            <br />
            Specialist
          </span>
        </p>
        <Action text="View work" href="#work" />
      </div>
      <div className="status">
        <i />
        Available for work
      </div>
      <a href="#work" className="glass down" aria-label="Scroll to projects">
        <ArrowDown />
      </a>
      <div className="location">
        <Globe2 size={18} /> Kota, Rajasthan, India <Clock />
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <Motion>
      <Activity />
      <div className="talk">
        <Action href="#contact" text="Let's talk" />
      </div>
      <main>
        <Hero />
        <Work />
        <Expertise />
        <Platforms />
        <section id="about" className="section">
          <div data-rise>
            <h2>
              Meet Lakshay<span>.</span>
            </h2>
            <p>
              I’m Lakshay, a freelance developer based in Kota, Rajasthan,
              India. I build web apps and connect them to the tools teams use
              every day.
            </p>
            <p>
              I like starting with a simple question. What did you have to copy,
              paste or chase down twice this week?
            </p>
            <Action text="Get in touch" href="#contact" />
          </div>
          <Image
            src={side}
            alt="Lakshay in profile"
            sizes="(max-width:700px) 88vw, 40vw"
          />
        </section>
        <Accordion id="faq" title="Before we start" items={faqs} />
      </main>
      <Footer />
    </Motion>
  );
}
