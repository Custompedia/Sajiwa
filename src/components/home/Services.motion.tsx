"use client";

import { gsap, reveal, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const ServicesMotion = scoped(() => {
  // reduced motion: photo, heading and list simply stand (the list's entrance left it invisible there)
  if (prefersReducedMotion()) return;
  const small = window.matchMedia("(max-width: 600px)").matches;
  gsap
    .timeline({ scrollTrigger: { trigger: ".sv-trigger", start: "top 70%" } })
    .fromTo(".sv-image", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
    .fromTo(".sv-content", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
    .fromTo(".sv-zoom", { scale: 1.1 }, { scale: 1, ...reveal.rise }, 0);
  const h = SplitText.create(".sv-heading", { type: "words" });
  gsap.from(h.words, {
    opacity: 0, y: "2rem", duration: 0.8, stagger: 0.05, ease: "power2.out",
    scrollTrigger: { trigger: ".sv-heading", start: "top 85%" },
  });
  gsap.from(".sv-item", {
    opacity: 0, x: "-1rem", duration: 0.6, stagger: 0.06, ease: "power2.out",
    scrollTrigger: { trigger: ".sv-list", start: "top 85%" },
  });
  gsap.fromTo(".sv-parallax", { yPercent: small ? -3 : -6 }, { yPercent: small ? 3 : 6, ease: "none", scrollTrigger: { trigger: ".sv-trigger", scrub: true } });
});
