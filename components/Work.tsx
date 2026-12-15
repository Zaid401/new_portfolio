"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { whenMotion } from "./motionLoader";
import { projects, type Project } from "../content/projects";
import { Action } from "./Links";
import Workflow from "./Workflow";
import "./work.css";

function Banner({ project }: { project: Project }) {
  return (
    <Image
      src={project.banner}
      alt={project.title + " preview"}
      sizes="(max-width: 800px) 90vw, 59vw"
      quality={90}
    />
  );
}

function Details({ project }: { project: Project }) {
  const { title, description, slug, url, steps } = project;
  return (
    <>
      <p>{description}</p>
      <div className="project-actions">
        <Action
          text="Want something similar?"
          label={"Want something similar? Enquire about " + title}
          href={"/contact?project=" + slug}
        />
        {url && (
          <Action
            text="Visit site"
            href={url}
            label={"Visit site for " + title}
          />
        )}
        {steps && <Workflow title={title} steps={steps} />}
      </div>
    </>
  );
}

function Name({ project }: { project: Project }) {
  return (
    <>
      <strong>{project.title}</strong>
      <span>{project.type}</span>
    </>
  );
}

function ProjectList() {
  return (
    <div className="work-list">
      {projects.map((project) => (
        <article key={project.slug} id={project.slug}>
          <h3>
            <Name project={project} />
          </h3>
          <Banner project={project} />
          <Details project={project} />
        </article>
      ))}
    </div>
  );
}

const heightFor = ({ banner: { width: w, height: h } }: Project) =>
  (100 * h) / w + "cqw";

function Timeline() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    let stopped = false;
    let revert = () => {};
    whenMotion().then(({ gsap }) => {
      if (stopped || !track.current) return;
      const ctx = gsap.context(() => {
        const space =
          track.current!.querySelector<HTMLElement>(".scroll-distance")!;
        const slides = gsap.utils.toArray<HTMLDivElement>(
          ".banners > div",
          track.current!,
        );
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: track.current,
            start: "top top",
            end: () => "+=" + space.offsetHeight,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (trigger) =>
              setActive(Math.round(trigger.progress * (projects.length - 1))),
          },
        });
        // Each unit of scroll has a short pause either side of the banner wipe.
        timeline.to({}, { duration: projects.length - 1 }, 0);
        slides.slice(1).forEach((image, i) => {
          timeline.fromTo(
            image,
            { y: 0, yPercent: 100 },
            { yPercent: 0, duration: 0.62 },
            i + 0.19,
          );
          timeline.fromTo(
            ".banners",
            { height: heightFor(projects[i]) },
            {
              height: heightFor(projects[i + 1]),
              duration: 0.62,
              immediateRender: false,
            },
            i + 0.19,
          );
        });
      }, track.current);
      revert = () => ctx.revert();
    });
    return () => {
      stopped = true;
      revert();
    };
  }, []);
  const current = projects[active];
  return (
    <div
      className="work-track"
      ref={track}
      style={{ "--last": projects.length - 1 } as CSSProperties}
    >
      {projects.map(({ slug }, i) => (
        <span
          key={slug}
          className="work-anchor"
          id={slug}
          style={{ top: "calc(" + i + " * var(--step))" }}
        />
      ))}
      <div className="work-stage">
        <ol className="timeline" aria-label="Project timeline">
          {projects.map((project, i) => (
            <li key={project.slug} className={i <= active ? "reached" : ""}>
              <a
                href={"#" + project.slug}
                aria-current={active === i ? "step" : undefined}
                aria-label={project.title}
              >
                <span className="number">{String(i + 1).padStart(2, "0")}</span>
                <span className="project-name">
                  <Name project={project} />
                </span>
              </a>
            </li>
          ))}
        </ol>
        <div className="showcase">
          <h3>
            <Name project={current} />
          </h3>
          <div className="banners" style={{ height: heightFor(projects[0]) }}>
            {projects.map((p, i) => (
              <div key={p.slug} aria-hidden={i !== active}>
                <Banner project={p} />
              </div>
            ))}
          </div>
          <div className="work-info" key={current.slug}>
            <Details project={current} />
          </div>
        </div>
      </div>
      <div className="scroll-distance" />
    </div>
  );
}

export default function Work() {
  const [animated, setAnimated] = useState<boolean | null>(null);
  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 600px)",
    );
    const sync = () => setAnimated(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (animated === null) return;
    // Resolve deep links after the interactive layout has replaced the static list.
    let frame = 0;
    let stopped = false;
    whenMotion().then(({ ScrollTrigger }) => {
      if (stopped) return;
      frame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const anchor = projects.find((p) => "#" + p.slug === location.hash);
        if (anchor) {
          document
            .getElementById(anchor.slug)
            ?.scrollIntoView({ behavior: "instant" });
          ScrollTrigger.update();
        }
      });
    });
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
  }, [animated]);
  return (
    <section id="work" className="section">
      <div className="curve" aria-hidden />
      <h2 data-rise>What I’ve built</h2>
      {animated ? <Timeline /> : <ProjectList />}
    </section>
  );
}
