"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn } from "./About.kit";

/** Kicker and title like the board above; the collage brings its photos in itself, the source link fades up last. */
export const EventsDocsMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".ed-title"), { delay: 0.15 });
  const source = root.querySelector(".ed-source");
  gsap.from(source, { opacity: 0, y: "1rem", duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: source, start: "top 95%" } });
});
