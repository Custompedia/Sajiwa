"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/**
 * Time-based, played once as the grid comes into view: the hairline cross
 * draws out from the centre, then the quadrants arrive 01 to 04. In each, the
 * word's letters settle from a soft blur one after another and the number
 * and line rise after it. On phones the blocks arrive one by one as each
 * scrolls in.
 */
export const AboutPurposeMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".pp-title"), { delay: 0.2 });

  const grid = root.querySelector<HTMLElement>(".pp-grid")!;
  const ruleV = root.querySelector(".pp-rule-v");
  const ruleH = root.querySelector(".pp-rule-h");
  const items = gsap.utils.toArray<HTMLElement>(".pp-item", root);
  const parts = items.map((item) => ({
    chars: SplitText.create(item.querySelector(".pp-word"), { type: "chars" }).chars,
    rest: item.querySelectorAll(".pp-fade, .pp-text"),
  }));
  const soft = { yPercent: 35, opacity: 0, filter: "blur(6px)" };
  const sharp = { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1, ease: READ, clearProps: "filter" };
  const word = (k: number, at: number, tl: gsap.core.Timeline) =>
    tl
      .to(parts[k].chars, { ...sharp, stagger: 0.4 / parts[k].chars.length }, at)
      .to(parts[k].rest, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: READ }, at + 0.35);

  parts.forEach((p) => {
    gsap.set(p.chars, soft);
    gsap.set(p.rest, { opacity: 0, y: "0.75rem" });
  });

  const mm = gsap.matchMedia();
  mm.add("(min-width: 768px)", () => {
    gsap.set(ruleV, { scaleY: 0 });
    gsap.set(ruleH, { scaleX: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 75%" } });
    tl.to(ruleV, { scaleY: 1, duration: 1.2, ease: READ }, 0).to(ruleH, { scaleX: 1, duration: 1.2, ease: READ }, 0);
    items.forEach((_, k) => word(k, 0.3 + k * 0.3, tl));
  });
  mm.add("(max-width: 767.98px)", () => {
    items.forEach((item, k) => word(k, 0, gsap.timeline({ scrollTrigger: { trigger: item, start: "top 82%" } })));
  });
  return () => mm.revert();
});
