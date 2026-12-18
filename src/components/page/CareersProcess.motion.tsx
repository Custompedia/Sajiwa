"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn } from "./About.kit";

/**
 * Kicker, title and lead as on About; then the line grows along the steps with
 * the scroll (scaleX across from 1024px, scaleY down below it), and each step
 * fades up as the line reaches it.
 */
export const CareersProcessMotion = scoped((root) => {
  if (prefersReducedMotion()) return;

  kickerIn(root);
  root.querySelectorAll(".ab-title").forEach((el) => linesIn(el, { delay: 0.15 }));
  root.querySelectorAll(".ab-lines").forEach((el) => linesIn(el, { delay: 0.3, start: "top 90%" }));

  const line = root.querySelector(".cp-line");
  const list = root.querySelector("ol");
  const steps = gsap.utils.toArray<HTMLElement>(".cp-step", root);
  if (!line || !list) return;

  const mm = gsap.matchMedia();
  mm.add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023.98px)" }, ({ conditions }) => {
    const wide = conditions?.wide;
    gsap.fromTo(
      line,
      wide ? { scaleX: 0 } : { scaleY: 0 },
      {
        ...(wide ? { scaleX: 1 } : { scaleY: 1 }),
        ease: "none",
        scrollTrigger: { trigger: list, start: wide ? "top 75%" : "top 70%", end: wide ? "top 35%" : "bottom 60%", scrub: true },
      },
    );
    steps.forEach((step, i) =>
      gsap.from(step, {
        opacity: 0,
        y: "1rem",
        duration: 0.8,
        ease: "power2.out",
        // across, the steps follow the line from left to right; down, each arrives on its own
        delay: wide ? i * 0.12 : 0,
        scrollTrigger: { trigger: wide ? list : step, start: wide ? "top 75%" : "top 85%" },
      }),
    );
  });
  return () => mm.revert();
});
