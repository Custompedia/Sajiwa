"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/** Kicker, heading by lines, the line under it; then the index: each brand's hairline draws and its entry rises after it. */
export const ProjectsOpeningMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".po-title"), { delay: 0.3 });
  linesIn(root.querySelector(".po-text"), { delay: 0.6 });

  const label = root.querySelector(".po-label");
  gsap.from(label, { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: label, start: "top 90%" } });
  const brands = gsap.utils.toArray<HTMLElement>(".po-brand", root);
  const tl = gsap.timeline({ scrollTrigger: { trigger: brands[0], start: "top 90%" } });
  brands.forEach((b, i) => {
    // the words only: the two rules are hairlines, not text
    const words = [...b.querySelector("a")!.children].filter((el) => !el.hasAttribute("aria-hidden"));
    tl.from(b.querySelector(".po-rule"), { scaleX: 0, duration: 1.2, ease: READ }, i * 0.12).from(
      words,
      { opacity: 0, y: "1rem", duration: 1, stagger: 0.06, ease: READ },
      i * 0.12 + 0.2,
    );
  });
});
