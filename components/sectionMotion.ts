import type { Motion } from "./motionLoader";

type Gsap = Motion["gsap"];

export function animateSections(gsap: Gsap) {
  gsap.to("#expertise", {
    "--crest": 1,
    ease: "none",
    scrollTrigger: {
      trigger: "#expertise",
      start: "top bottom",
      end: "top 35%",
      scrub: true,
    },
  });
  gsap.utils
    .toArray<HTMLDetailsElement>(".accordion details")
    .forEach((row) => {
      gsap.from(row, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: { trigger: row, start: "top 96%", once: true },
      });
    });

  const stage = document.querySelector<HTMLElement>(".platform-stage")!;
  const logos = gsap.utils.toArray<HTMLLIElement>("li", stage);
  const sequence = gsap.timeline({
    scrollTrigger: {
      trigger: "#platforms",
      start: "top 10%",
      end: "bottom bottom",
      scrub: 0.4,
      invalidateOnRefresh: true,
    },
  });
  // Work from each logo's final CSS position so resizing preserves the composition.
  logos.forEach((logo, index) => {
    sequence.from(
      logo.querySelector("img")!,
      {
        x: () => (stage.clientWidth / 2 - logo.offsetLeft) * 0.8,
        y: () => (stage.clientHeight / 2 - logo.offsetTop) * 0.8,
        opacity: 0,
        scale: 0.42,
        filter: "blur(10px)",
        duration: 1.45,
        ease: "power2.out",
      },
      index * 0.33,
    );
  });
  // Meet Lakshay: copy rises line by line, the CTA pops, and the portrait is
  // revealed bottom-up, then drifts slightly as the section scrolls past.
  const about = gsap.timeline({
    scrollTrigger: { trigger: "#about", start: "top 70%", once: true },
  });
  about
    .from("#about h2", {
      yPercent: 60,
      opacity: 0,
      clipPath: "inset(0 0 100% 0)",
      duration: 0.9,
      ease: "power4.out",
    })
    .from(
      "#about p",
      { y: 32, opacity: 0, duration: 0.75, stagger: 0.14, ease: "power3.out" },
      "-=0.55",
    )
    .from(
      "#about .action",
      { y: 20, scale: 0.9, opacity: 0, duration: 0.6, ease: "back.out(2)" },
      "-=0.4",
    )
    .from(
      "#about img",
      {
        clipPath: "inset(100% 0 0 0)",
        scale: 1.12,
        duration: 1.3,
        ease: "power3.inOut",
      },
      0.1,
    );
  gsap.to("#about img", {
    yPercent: -6,
    ease: "none",
    scrollTrigger: {
      trigger: "#about",
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });
  gsap.from(".contact-panel", {
    y: 65,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: { trigger: ".contact-panel", start: "top 95%", once: true },
  });
}

export function swipeExpertise(gsap: Gsap) {
  const section = document.querySelector<HTMLElement>(".service-scroll")!;
  const track = section.querySelector<HTMLElement>(".service-track")!;
  const cards = Array.from(track.querySelectorAll<HTMLElement>(".service"));
  section.classList.add("sliding");
  const width = () => section.clientWidth;
  // Track offset that centres card i in the viewport.
  const centred = (i: number) =>
    (width() - cards[i].offsetWidth) / 2 - cards[i].offsetLeft;
  // Start with card 01 peeking 15% in from the right edge, then slide the row
  // leftward until the last card is centred.
  const start = () =>
    width() - cards[0].offsetLeft - cards[0].offsetWidth * 0.15;
  const end = () => centred(cards.length - 1);
  const highlight = (index: number) =>
    cards.forEach((card, i) => card.classList.toggle("current", index === i));
  const nearest = () => {
    const x = Number(gsap.getProperty(track, "x"));
    let best = -1,
      gap = Infinity;
    cards.forEach((card, i) => {
      const d = Math.abs(
        x + card.offsetLeft + card.offsetWidth / 2 - width() / 2,
      );
      if (d < gap && d < width() / 2) [best, gap] = [i, d];
    });
    return best;
  };
  const tween = gsap.fromTo(
    track,
    { x: start },
    {
      x: end,
      ease: "none",
      onUpdate: () => highlight(nearest()),
      scrollTrigger: {
        trigger: section,
        // Begin while the row is still rising into view, not once it pins.
        start: "top bottom",
        end: "bottom bottom",
        scrub: 0.35,
        invalidateOnRefresh: true,
      },
    },
  );
  function focus(event: FocusEvent) {
    const i = cards.findIndex((card) => card.contains(event.target as Node));
    if (i < 0 || !(event.target as HTMLElement).matches(":focus-visible"))
      return;
    const trigger = tween.scrollTrigger!;
    const progress = (start() - centred(i)) / (start() - end());
    window.scrollTo({
      top: trigger.start + (trigger.end - trigger.start) * progress,
      behavior: "instant",
    });
  }
  track.addEventListener("focusin", focus);
  return () => {
    section.classList.remove("sliding");
    highlight(-1);
    track.removeEventListener("focusin", focus);
  };
}
