"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { FRAME_BIG, FRAME_WIDE } from "@/components/page/About.frames";

export const ValuesMotion = scoped((root) => {
  // reduced motion: the word, statement, list and frames simply stand (the list's entrance left it invisible there)
  if (prefersReducedMotion()) return;
  const huge = SplitText.create(".roots-huge", { type: "chars" });
  const statement = SplitText.create(".roots-statement", { type: "words" });
  const trig = { trigger: ".roots-stage", start: "top 65%" };

  gsap.from(huge.chars, { x: "100vw", stagger: 0.1, duration: 1.7, ease: "power2.inOut", scrollTrigger: trig });
  gsap.from(statement.words, {
    opacity: 0, y: "1.5rem", stagger: 0.035, duration: 0.8, ease: "power2.out",
    scrollTrigger: { trigger: ".roots-statement", start: "top 90%" },
  });
  gsap.from(".roots-cta, .roots-item", {
    opacity: 0, y: "1rem", stagger: 0.07, duration: 0.7, ease: "power2.out",
    scrollTrigger: { trigger: ".roots-list", start: "top 92%" },
  });
  gsap.fromTo(".roots-kicker", { y: "-3rem" }, { y: "3rem", ease: "none", scrollTrigger: { trigger: ".roots-stage", scrub: true } });

  // Each frame opens upwards out of its bottom edge, then the two drift at
  // different speeds (rem per data-depth unit) while the section scrolls past.
  const shapes = [FRAME_WIDE, FRAME_BIG];
  gsap.utils.toArray<HTMLElement>(".roots-frame", root).forEach((f, i) => {
    const reveal = { trigger: f, start: "top 85%" };
    gsap.fromTo(f, { clipPath: shapes[i].from }, { clipPath: shapes[i].a, duration: 1.4, delay: i * 0.35, ease: "power2.inOut", scrollTrigger: reveal });
    gsap.fromTo(f.querySelector(".roots-img"), { scale: 1.2 }, { scale: 1, duration: 2, delay: i * 0.35, ease: "power2.out", scrollTrigger: reveal });
    const d = Number(f.dataset.depth);
    gsap.fromTo(f, { y: `${-d}rem` }, { y: `${d}rem`, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
  });
});
