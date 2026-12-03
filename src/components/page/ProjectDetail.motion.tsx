"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/** The label fades in; each row of photos rises as it reaches the screen while its photos settle from a close-up, side by side one after the other. */
export const ProjectGalleryMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const label = root.querySelector(".pd-label");
  gsap.from(label, { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: label, start: "top 90%" } });
  gsap.utils.toArray<HTMLElement>(".pd-row", root).forEach((row) => {
    const scrollTrigger = { trigger: row, start: "top 90%" };
    gsap.from(row, { opacity: 0, y: "2.5rem", duration: 1.3, ease: READ, scrollTrigger });
    gsap.from(row.querySelectorAll(".pd-shot"), { scale: 1.12, duration: 1.9, stagger: 0.15, ease: "power2.out", clearProps: "transform", scrollTrigger });
  });
});

/** The kicker slides in, each brand's name rises by lines, its line and link follow. */
export const ProjectBrandMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  gsap.utils.toArray<HTMLElement>(".pd-brand", root).forEach((b) => {
    linesIn(b.querySelector(".pd-brand-name"), { trigger: b, delay: 0.15 });
  });
  gsap.utils.toArray<HTMLElement>(".pd-fade", root).forEach((el) =>
    gsap.from(el, { opacity: 0, y: "0.75rem", duration: 0.9, delay: 0.3, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" } }),
  );
});
