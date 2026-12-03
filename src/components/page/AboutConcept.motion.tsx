"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/** Title column by lines; each ledger row draws its rule, then its name rises by line and the number and toggle fade in. */
export const AboutConceptMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".cc-title"), { delay: 0.3 });
  linesIn(root.querySelector(".cc-intro"), { delay: 0.5 });

  gsap.utils.toArray<HTMLElement>(".cr-row", root).forEach((row) => {
    const start = "top 88%";
    gsap.from(row.querySelector(".cr-rule"), { scaleX: 0, duration: 1.2, ease: READ, scrollTrigger: { trigger: row, start } });
    gsap.from(row.querySelectorAll(".cr-fade"), { opacity: 0, y: "0.75rem", duration: 0.8, stagger: 0.1, delay: 0.3, ease: "power2.out", scrollTrigger: { trigger: row, start } });
    linesIn(row.querySelector(".cr-title"), { trigger: row, start, delay: 0.15 });
  });
});
