"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn } from "./About.kit";

export const EventsFollowMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".ef-title"), { delay: 0.1 });
  const actions = root.querySelector(".ef-actions");
  gsap.from(actions, { opacity: 0, y: "1rem", duration: 0.9, delay: 0.3, ease: "power2.out", scrollTrigger: { trigger: actions, start: "top 92%" } });
});
