import { Schema, meta, person, pageNode, absolute } from "@/lib/search";
import { services } from "@/content/portfolio";
import { projects } from "@/content/projects";
export const metadata = meta(
  "/",
  "Zaid Khan | Full Stack Developer & AI Automation in Kota",
  "Hire Zaid Khan, a freelance developer in Kota, Rajasthan, for AI automation, custom web apps, React Native development and technology consulting.",
);
import Activity from "../components/Activity";
import Image from "next/image";
import { ArrowDown, Globe2 } from "lucide-react";
import portrait from "../public/hero-section-portrait.png";
import side from "../public/about-portrait.png";
import Footer from "../components/Footer";
import Platforms from "../components/Platforms";
import Accordion from "../components/Accordion";
import "../components/sections.css";
import { profile, faqs } from "../content/portfolio";
import { Action, Brand, Navigation } from "../components/Links";
import { Motion, Clock } from "../components/Motion";
import Expertise from "../components/Expertise";
import MobileApps from "../components/MobileApps";
import Work from "../components/Work";
import Aurora from "../components/Aurora";
import claude from "../public/claude-ai-logo.png";
import localFont from "next/font/local";

// Only the hero's "Hello, I'm" uses Caveat, so it is preloaded on this page alone.
const caveat = localFont({
  src: "../node_modules/@fontsource/caveat/files/caveat-latin-500-normal.woff2",
  weight: "500",
  variable: "--font-caveat",
  fallback: ["cursive"],
});

function Hero() {
  return (
    <section id="home" className={"hero " + caveat.variable}>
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
          fetchPriority="high"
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
            <span key={s}>{s} </span>
          ))}
        </h1>
      </div>
      <div className="role">
        <div className="marks" aria-hidden>
          <Image className="star" src={claude} alt="" sizes="64px" />
          <span className="openai" />
        </div>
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
      <Schema
        nodes={[
          {
            ...pageNode("ProfilePage", "/", profile.name),
            mainEntity: { "@id": person["@id"] },
          },
          ...services.map(([name, description]) => ({
            "@type": "Service",
            name,
            description,
            provider: { "@id": person["@id"] },
            url: absolute("/#expertise"),
          })),
          {
            "@type": "ItemList",
            name: "Selected projects",
            itemListElement: projects.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "CreativeWork",
                name: p.title,
                description: p.description,
                url: absolute("/#" + p.slug),
              },
            })),
          },
        ]}
      />
      <Activity />
      <div className="talk">
        <Action href="#contact" text="Let's talk" />
      </div>
      <main>
        <Hero />
        <Work />
        <Expertise />
        <MobileApps />
        <Platforms />
        <section id="about" className="section">
          <div>
            <h2>
              Meet Zaid<span>.</span>
            </h2>
            <p>
              I’m Zaid Khan, a freelance full stack developer in Kota,
              Rajasthan, India. I build web and mobile apps and automate work
              like routing enquiries, following up on quotes and scheduling
              posts.
            </p>
            <p>
              I like starting with a simple question. What did you have to copy,
              paste or chase down twice this week?
            </p>
            <Action text="Get in touch" href="#contact" />
          </div>
          <Image
            src={side}
            alt="Portrait of Zaid Khan"
            sizes="(max-width:700px) 88vw, 40vw"
          />
        </section>
        <Accordion id="faq" title="Before we start" items={faqs} />
      </main>
      <Footer />
      <Navigation dock />
    </Motion>
  );
}
