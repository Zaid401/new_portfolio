"use client";
import { useRef, useState, useEffect } from "react";
import { animateSections, swipeExpertise } from "./sectionMotion";
import { whenMotion } from "./motionLoader";
export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    // Creating a time-zone formatter is slow on phones; do it after load.
    const begin = setTimeout(() => {
      const format = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
      });
      const tick = () => setTime(format.format(new Date()));
      tick();
      timer = setInterval(tick, 10000);
    }, 3000);
    return () => {
      clearTimeout(begin);
      clearInterval(timer);
    };
  }, []);
  return <time>{time}</time>;
}

export function Motion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The hero's entrance, ribbon drift and logo spin are CSS animations
    // (globals.css); everything scroll-driven is wired up once GSAP arrives.
    let stopped = false;
    let cleanup = () => {};
    whenMotion().then(({ gsap, ScrollTrigger }) => {
      if (stopped) return;
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference) and (min-height: 620px)",
        () => swipeExpertise(gsap),
      );
      media.add("(prefers-reduced-motion: no-preference)", () => {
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
        animateSections(gsap);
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
      ScrollTrigger.refresh();
      // Recalculate scroll positions after the native accordions finish
      // resizing (the observer's first, initial callback is skipped).
      let first = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const observer = new ResizeObserver(() => {
        if (first) return void (first = false);
        clearTimeout(timer);
        timer = setTimeout(() => ScrollTrigger.refresh(), 100);
      });
      root.current
        ?.querySelectorAll(".accordion")
        .forEach((section) => observer.observe(section));
      cleanup = () => {
        observer.disconnect();
        clearTimeout(timer);
        media.revert();
      };
    });
    return () => {
      stopped = true;
      cleanup();
    };
  }, []);
  return <div ref={root}>{children}</div>;
}
