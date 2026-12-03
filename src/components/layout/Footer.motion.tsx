"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const FooterMotion = scoped(() => {
  if (prefersReducedMotion()) return;
  const h = SplitText.create(".foot-heading", { type: "words" });
  gsap.from(h.words, {
    opacity: 0, y: "2rem", duration: 0.8, stagger: 0.04, ease: "power2.out",
    scrollTrigger: { trigger: ".foot-heading", start: "top 85%" },
  });
  gsap.fromTo(
    ".foot-photo",
    { yPercent: -12, scale: 1.08 },
    { yPercent: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".foot-stage", start: "top bottom", end: "bottom bottom", scrub: true } },
  );
  const name = SplitText.create(".foot-name", { type: "chars" });
  gsap.from(name.chars, {
    opacity: 0, y: "2rem", duration: 0.9, stagger: 0.08, ease: "power2.out",
    scrollTrigger: { trigger: ".foot-stage", start: "top 40%" },
  });
});
