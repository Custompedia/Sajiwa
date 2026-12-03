"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { drift, inkIn, kickerIn, lean, linesIn, settleIn } from "./About.kit";

/** Kicker, then the heading by lines; the statement inks in with the scroll; photos settle and drift apart. */
export const AboutBackgroundMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".bg-title"), { delay: 0.3 });
  inkIn(root.querySelector(".bg-statement"));
  linesIn(gsap.utils.toArray<HTMLElement>(".bg-body", root), { start: "top 90%" });
  settleIn(gsap.utils.toArray<HTMLElement>(".bg-img", root), { trigger: root.querySelector(".bg-frames") ?? root, start: "top 75%" });
  drift(gsap.utils.toArray<HTMLElement>(".bg-frame", root), root);
  lean(root);
});
