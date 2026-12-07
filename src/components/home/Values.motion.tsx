"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

/** The word's letters fly in from the right one after another; the column rises and the photo settles as they arrive. */
export const ValuesMotion = scoped((root) => {
  // reduced motion: everything simply stands
  if (prefersReducedMotion()) return;
  const huge = SplitText.create(".vl-huge", { type: "chars" });
  gsap.from(huge.chars, { x: "100vw", stagger: 0.1, duration: 1.7, ease: "power2.inOut", scrollTrigger: { trigger: root, start: "top 65%" } });
  gsap.from(".vl-rise", { opacity: 0, y: "1.5rem", duration: 1, ease: "power2.out", scrollTrigger: { trigger: ".vl-rise", start: "top 88%" } });
  gsap.fromTo(".vl-img", { scale: 1.12 }, { scale: 1, duration: 2, ease: "power2.out", scrollTrigger: { trigger: ".vl-img", start: "top 88%" } });
});
