"use client";
// GSAP is the largest script on the landing page, so it is not part of the
// first download. It loads on the visitor's first scroll, tap or key press,
// 6 seconds after the page loads, or straight away for a deep link
// (e.g. /#about). Everything scroll-driven waits for it through whenMotion().

export type Motion = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};

let library: Promise<Motion> | undefined;
let wake: (() => void) | undefined;
const woken = new Promise<void>((resolve) => (wake = resolve));

function arm() {
  const cues = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"];
  let fallback: ReturnType<typeof setTimeout> | undefined;
  const go = () => {
    cues.forEach((c) => removeEventListener(c, go));
    clearTimeout(fallback);
    wake?.();
  };
  cues.forEach((c) => addEventListener(c, go, { passive: true }));
  const later = () => (fallback = setTimeout(go, 6000));
  if (document.readyState === "complete") later();
  else addEventListener("load", later, { once: true });
  if (location.hash || scrollY > 0) go();
}

export function whenMotion() {
  if (!library) {
    arm();
    library = woken
      .then(() => Promise.all([import("gsap"), import("gsap/ScrollTrigger")]))
      .then(([{ gsap }, { ScrollTrigger }]) => {
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      });
  }
  return library;
}
