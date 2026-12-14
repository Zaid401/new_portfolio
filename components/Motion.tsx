"use client";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { animateSections, swipeExpertise } from "./sectionMotion";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, useGSAP);
export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 10000);
    return () => clearInterval(timer);
  }, []);
  return <time>{time}</time>;
}

export function Motion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference) and (min-height: 620px)",
        swipeExpertise,
      );
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".poster", {
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
        });
        gsap.from(".portrait,.intro,.role", {
          opacity: 0,
          y: 28,
          stagger: 0.09,
          duration: 0.85,
          ease: "power3.out",
        });
        const waves = gsap.to(".wave", {
          xPercent: (i) => (i % 2 ? 4 : -4),
          yPercent: (i) => (i % 2 ? -6 : 6),
          duration: 4,
          stagger: 0.65,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        const spin = gsap.to(".star", {
          rotation: 360,
          duration: 22,
          repeat: -1,
          ease: "none",
        });
        ScrollTrigger.create({
          trigger: ".hero",
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            waves.paused(!self.isActive);
            spin.paused(!self.isActive);
          },
        });
        gsap.to(".portrait", {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.to(".curve", {
          scaleY: 1,
          transformOrigin: "bottom",
          ease: "none",
          scrollTrigger: {
            trigger: "#work",
            start: "clamp(top bottom)",
            end: "top top",
            scrub: true,
          },
        });
        animateSections();
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) =>
          gsap.from(el, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 96%" },
          }),
        );
      });
      const scope = root.current!;
      // Recalculate scroll positions after the native accordions finish resizing.
      const observer = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => ScrollTrigger.refresh(), 100);
      });
      let timer: ReturnType<typeof setTimeout>;
      scope
        .querySelectorAll(".accordion")
        .forEach((section) => observer.observe(section));
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => {
        observer.disconnect();
        clearTimeout(timer);
        media.revert();
      };
    },
    { scope: root },
  );
  return <div ref={root}>{children}</div>;
}
