"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/**
 * Kicker, heading by lines, the line under it; then each figure's rule draws,
 * its number rises out of its mask and counts up from 00 (tabular figures,
 * so the width holds), and its label follows.
 */
export const MaterialsOpeningMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".op-title"), { delay: 0.3 });
  linesIn(root.querySelector(".op-text"), { delay: 0.6 });

  const figures = gsap.utils.toArray<HTMLElement>(".op-figure", root);
  const tl = gsap.timeline({ scrollTrigger: { trigger: figures[0], start: "top 88%" } });
  figures.forEach((f, i) => {
    const count = f.querySelector<HTMLElement>(".op-count")!;
    const n = { v: 0 };
    count.textContent = "00";
    tl.from(f.querySelector(".op-rule"), { scaleX: 0, duration: 1.2, ease: READ }, i * 0.15)
      .from(count, { yPercent: 110, duration: 1.1, ease: READ }, i * 0.15 + 0.2)
      .to(n, { v: Number(count.dataset.value), duration: 1.4, ease: READ, onUpdate: () => (count.textContent = String(Math.round(n.v)).padStart(2, "0")) }, i * 0.15 + 0.2)
      .from(f.querySelector("dt"), { opacity: 0, y: "0.5rem", duration: 0.8, ease: "power2.out" }, i * 0.15 + 0.45);
  });
});
