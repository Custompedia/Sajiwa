"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { isClientNavigation } from "@/components/providers/SmoothScroll";
import { linesIn, READ } from "./About.kit";

/**
 * Opened from a link, the page arrives: the poster rises and its image
 * settles, the title lines rise out of their masks, then the facts and panels
 * follow one by one. Loaded directly (a shared link) it stays as the server
 * painted it, readable at once.
 */
export const EventDetailMotion = scoped(
  (root) => {
    if (prefersReducedMotion() || !isClientNavigation()) return;
    gsap.from(".ed-poster", { opacity: 0, y: "1.5rem", duration: 1.1, delay: 0.1, ease: READ });
    gsap.fromTo(".ed-poster img", { scale: 1.08 }, { scale: 1, duration: 1.8, delay: 0.1, ease: "power2.out" });
    linesIn(root.querySelector(".ed-title"), { start: "top bottom", delay: 0.15 });
    gsap.from(".ed-rise", { opacity: 0, y: "0.75rem", duration: 0.8, stagger: 0.06, delay: 0.3, ease: READ });
  },
  { immediate: true },
);
