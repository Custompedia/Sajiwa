"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { FRAME_TALL, FRAME_WIDE } from "./Values.frames";

const SHAPES = { wide: FRAME_WIDE, tall: FRAME_TALL };

export const ValuesMotion = scoped((root) => {
  // reduced motion: the word, statement, frames and values simply stand
  if (prefersReducedMotion()) return;
  const huge = SplitText.create(".vl-huge", { type: "chars" });
  const statement = SplitText.create(".vl-statement", { type: "words" });

  // the letters wait until the section's opening (HomeTransitions: its card is full width once its top is at 12%)
  // has finished, so they fly in across the whole screen instead of behind the card's clipped edge
  gsap.from(huge.chars, { x: "100vw", stagger: 0.1, duration: 1.7, ease: "power2.inOut", scrollTrigger: { trigger: root, start: "top 12%" } });
  gsap.from(statement.words, {
    opacity: 0, y: "1.5rem", stagger: 0.035, duration: 0.8, ease: "power2.out",
    scrollTrigger: { trigger: ".vl-statement", start: "top 90%" },
  });
  gsap.from(".vl-cta", { opacity: 0, y: "1rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: ".vl-cta", start: "top 95%" } });
  gsap.from(".vl-item", { opacity: 0, y: "1.5rem", stagger: 0.08, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: ".vl-list", start: "top 90%" } });
  gsap.fromTo(".vl-kicker", { y: "-3rem" }, { y: "3rem", ease: "none", scrollTrigger: { trigger: ".vl-stage", scrub: true } });

  // Each frame opens upwards out of its bottom edge, the photo settling inside it;
  // then the two drift at different speeds (rem per data-depth unit) while the section scrolls past.
  gsap.utils.toArray<HTMLElement>(".vl-frame", root).forEach((f, i) => {
    const shape = SHAPES[f.dataset.frame as keyof typeof SHAPES];
    const reveal = { trigger: f, start: "top 85%" };
    gsap.fromTo(f, { clipPath: shape.from }, { clipPath: shape.a, duration: 1.4, delay: i * 0.35, ease: "power2.inOut", scrollTrigger: reveal });
    gsap.fromTo(f.querySelector(".vl-img"), { scale: 1.2 }, { scale: 1, duration: 2, delay: i * 0.35, ease: "power2.out", scrollTrigger: reveal });
    const d = Number(f.dataset.depth);
    gsap.fromTo(f, { y: `${-d}rem` }, { y: `${d}rem`, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
  });
});
