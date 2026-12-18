"use client";

import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn } from "./About.kit";

/** Opacity of the rows away from the reading line. */
const DIM = 0.28;

/**
 * Kicker, title and lead as on About; then the value rows dim, and the one
 * crossing the reading line (55% down the screen) lights up. Opacity only, so
 * scrolling stays cheap. The last row stays lit once the list is read.
 */
export const CareersValuesMotion = scoped((root) => {
  if (prefersReducedMotion()) return;

  kickerIn(root);
  root.querySelectorAll(".ab-title").forEach((el) => linesIn(el, { delay: 0.15 }));
  root.querySelectorAll(".ab-lines").forEach((el) => linesIn(el, { delay: 0.3, start: "top 90%" }));

  const rows = gsap.utils.toArray<HTMLElement>(".cv-row", root);
  // the row's content dims, not the row: its hairline stays even with the others
  const content = (row: HTMLElement) => Array.from(row.children);
  gsap.set(rows.flatMap(content), { opacity: DIM });
  const light = (row: HTMLElement, on: boolean) => gsap.to(content(row), { opacity: on ? 1 : DIM, duration: 0.6, ease: "power2.out", overwrite: true });

  rows.forEach((row, i) => {
    const last = i === rows.length - 1;
    ScrollTrigger.create({
      trigger: row,
      start: "top 55%",
      // the last row has no successor to hand over to: it stays lit until the list scrolls back above it
      end: last ? "max" : "bottom 55%",
      onToggle: (self) => light(row, self.isActive),
    });
  });
});
