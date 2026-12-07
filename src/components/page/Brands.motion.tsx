"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { linesIn, READ } from "./About.kit";

/*
 * Brands & Materials and the brand pages move as little as the page says:
 * the title rises by lines, what is under it fades in, and each block lower
 * down rises a little as it reaches the screen.
 */

/** The page's title block, at the top of the screen: plays at once. */
export const BrandsTitleMotion = scoped(
  (root) => {
    if (prefersReducedMotion()) return;
    linesIn(root.querySelector(".br-title"), { start: "top bottom", delay: 0.1 });
    gsap.from(root.querySelectorAll(".br-in"), { opacity: 0, y: "0.75rem", duration: 0.9, stagger: 0.12, delay: 0.3, ease: "power2.out" });
  },
  { immediate: true },
);

/** Each `.br-row` rises as it arrives; its photos settle from a slight close-up. */
export const BrandsRowsMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  gsap.utils.toArray<HTMLElement>(".br-row", root).forEach((row) => {
    const scrollTrigger = { trigger: row, start: "top 90%" };
    gsap.from(row, { opacity: 0, y: "1.5rem", duration: 1.1, ease: READ, clearProps: "transform", scrollTrigger });
    const photos = row.querySelectorAll(".pc-img");
    if (photos.length) gsap.from(photos, { scale: 1.08, duration: 1.6, ease: "power2.out", clearProps: "transform", scrollTrigger });
  });
});
