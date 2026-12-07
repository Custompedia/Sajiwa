"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { drift, inkIn, kickerIn, linesIn, READ, settleIn } from "./About.kit";

/**
 * The entrance shared by the About chapters without a held stage (story,
 * concept, audience, closing), driven by class names in their markup:
 * .ab-title and .ab-lines rise line by line, .ab-ink inks in with the scroll,
 * .ab-rule draws from the left, .ab-rise fades up, .ab-img settles into its
 * frame, and frames with data-depth drift while the chapter scrolls past.
 */
export const AboutMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

  kickerIn(root);
  all(".ab-title").forEach((el) => linesIn(el, { delay: 0.15 }));
  all(".ab-lines").forEach((el) => linesIn(el, { delay: 0.3, start: "top 90%" }));
  all(".ab-ink").forEach((el) => inkIn(el));
  all(".ab-rule").forEach((el) =>
    gsap.from(el, { scaleX: 0, duration: 1.2, ease: READ, scrollTrigger: { trigger: el, start: "top 90%" } }),
  );
  all(".ab-rise").forEach((el) =>
    gsap.from(el, { opacity: 0, y: "1rem", duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" } }),
  );
  all(".ab-img").forEach((img) => settleIn([img], { start: "top 88%" }));
  drift(all("[data-depth]"), root);
});
