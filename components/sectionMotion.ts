import gsap from "gsap";

export function animateSections() {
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
  gsap.from("#about img", {
    yPercent: 12,
    opacity: 0.2,
    scale: 0.94,
    ease: "none",
    scrollTrigger: {
      trigger: "#about img",
      start: "top 96%",
      end: "center 60%",
      scrub: 0.45,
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

export function swipeExpertise() {
  const section = document.querySelector<HTMLElement>(".service-scroll")!;
  const track = section.querySelector<HTMLElement>(".service-track")!;
  const cards = Array.from(track.querySelectorAll<HTMLElement>(".service"));
  section.classList.add("sliding");
  gsap.fromTo(
    ".service-entry",
    { xPercent: -100 },
    {
      xPercent: 0,
      ease: "power2.out",
      scrollTrigger: {
        trigger: section,
        start: "top bottom",
        end: "top top",
        scrub: 0.3,
      },
    },
  );
  const travel = () => cards.at(-1)!.offsetLeft - cards[0].offsetLeft;
  const highlight = (index: number) =>
    cards.forEach((card, i) => card.classList.toggle("current", index === i));
  highlight(0);
  const tween = gsap.fromTo(
    track,
    {
      x: () =>
        (section.clientWidth - cards[0].offsetWidth) / 2 - cards[0].offsetLeft,
    },
    {
      x: () =>
        (section.clientWidth - cards[0].offsetWidth) / 2 -
        cards[0].offsetLeft -
        travel(),
      ease: "none",
      onUpdate() {
        highlight(Math.round(this.progress() * (cards.length - 1)));
      },
      scrollTrigger: {
        trigger: section,
        start: "top top",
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
    window.scrollTo({
      top:
        trigger.start +
        ((trigger.end - trigger.start) * i) / (cards.length - 1),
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
