"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { linesIn, settleIn } from "./About.kit";

/** The heading by lines, then the cards' photos settle into their frames one after another. */
export const MaterialsRelatedMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  linesIn(root.querySelector(".rl-title"), { delay: 0.2 });
  settleIn(gsap.utils.toArray<HTMLElement>(".pc-img", root), { trigger: root.querySelector(".rl-list") ?? root, stagger: 0.18 });
});
