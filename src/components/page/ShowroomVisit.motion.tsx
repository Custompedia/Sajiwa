"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

/** The list rises in line by line while the map fades up beside it. */
export const ShowroomVisitMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  gsap.set(".sv-fade", { opacity: 0, y: "1rem" });
  gsap.set(".sv-map", { opacity: 0 });
  gsap
    .timeline({ scrollTrigger: { trigger: root, start: "top 65%" } })
    .to(".sv-fade", { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: "power2.out" }, 0)
    .to(".sv-map", { opacity: 1, duration: 1.4, ease: "power2.out" }, 0.2);
});
