"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/** The quote rises line by line; the next-chapter title's words rise while its photo opens out of a sliver and settles. */
export const AboutClosingMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  const quote = root.querySelector(".cl-quote")!;
  linesIn(quote, { start: "top 85%", delay: 0.3 });
  gsap.from(".cl-mark", { opacity: 0, duration: 1.2, delay: 0.3, ease: "power1.out", scrollTrigger: { trigger: quote, start: "top 85%" } });

  const next = root.querySelector(".cl-next")!;
  gsap
    .timeline({ scrollTrigger: { trigger: next, start: "top 90%" } })
    .from(root.querySelectorAll(".cl-fade"), { opacity: 0, y: "0.75rem", duration: 0.8, stagger: 0.15, ease: "power2.out" }, 0)
    .from(root.querySelectorAll(".cl-word"), { opacity: 0, y: "0.4em", duration: 1.1, stagger: 0.15, ease: READ, clearProps: "transform" }, 0.1)
    .from(".cl-thumb", { width: 0, marginInline: 0, duration: 1.2, ease: READ, clearProps: "width,marginInline" }, 0.3)
    .from(".cl-thumb img", { scale: 1.3, duration: 1.6, ease: "power2.out", clearProps: "transform" }, 0.3);
});
