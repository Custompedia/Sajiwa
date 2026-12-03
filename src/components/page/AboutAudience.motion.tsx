"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/** How far each mosaic column drifts across the section's pass, in rem (from, to). */
const DRIFT: [number, number][] = [
  [1.5, -1.5],
  [3.5, -3],
  [6, -4.5],
];

const ROUND = "round 1.25rem";

/**
 * Header lines rise in. Each card opens out of a smaller inset as it enters
 * (a beat after the card to its left) while its photo settles from a zoom and
 * its text rises. From 1280px (the mosaic) the three columns drift at
 * different speeds while the section scrolls past. One tween per target and
 * property.
 */
export const AboutAudienceMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".au-title"), { delay: 0.3 });
  linesIn(root.querySelector(".au-intro"), { delay: 0.5 });

  const grid = root.querySelector<HTMLElement>(".au-grid")!;
  const cards = gsap.utils.toArray<HTMLElement>(".au-card", root);
  const perRow = Math.max(1, Math.round(grid.clientWidth / cards[0].offsetWidth));
  cards.forEach((card, i) => {
    const delay = (i % Math.min(perRow, 3)) * 0.15;
    const scrollTrigger = { trigger: card, start: "top 90%" };
    gsap.fromTo(
      card,
      { clipPath: `inset(9% 7% 9% 7% ${ROUND})` },
      { clipPath: `inset(0% 0% 0% 0% ${ROUND})`, duration: 1.4, delay, ease: READ, scrollTrigger },
    );
    gsap.from(card.querySelector(".au-media"), { scale: 1.18, duration: 1.9, delay, ease: "power2.out", scrollTrigger });
    gsap.from(card.querySelector(".au-copy"), { opacity: 0, y: "1.5rem", duration: 1, delay: delay + 0.45, ease: READ, scrollTrigger });
  });

  const mm = gsap.matchMedia();
  mm.add("(min-width: 1280px)", () => {
    cards.forEach((card) => {
      const [from, to] = DRIFT[Number(card.dataset.col)];
      gsap.fromTo(card, { y: `${from}rem` }, { y: `${to}rem`, ease: "none", scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
  return () => mm.revert();
});
