"use client";

import { prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn } from "./About.kit";

/** The kicker slides in and the title rises out of its mask; the board animates its own cards. */
export const EventsAnnouncementsMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".ea-title"), { delay: 0.15 });
});
