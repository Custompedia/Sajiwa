"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn } from "./About.kit";

/** Kicker, heading by lines; each detail's value rises out of its mask with its label and note; the map fades in on its own once its scene is ready. */
export const ShowroomVisitMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".sv-title"), { delay: 0.3 });
  gsap.utils.toArray<HTMLElement>(".sv-fade", root).forEach((el) => {
    const scrollTrigger = { trigger: el, start: "top 90%" };
    const value = el.querySelector(".sv-value");
    if (value) linesIn(value, scrollTrigger);
    gsap.from(el.querySelectorAll(":scope > :not(.sv-value)"), { opacity: 0, y: "0.75rem", duration: 0.8, delay: 0.2, ease: "power2.out", scrollTrigger });
  });
});
