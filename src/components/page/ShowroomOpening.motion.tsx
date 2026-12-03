"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { inkIn, kickerIn, linesIn, READ } from "./About.kit";

/** Kicker, heading by lines, the statement inks in with the scroll; the rooms of the route rise one after another while their photos settle. */
export const ShowroomOpeningMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".so-title"), { delay: 0.3 });
  inkIn(root.querySelector(".so-statement"));

  const label = root.querySelector(".so-label");
  gsap.from(label, { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: label, start: "top 88%" } });
  const list = root.querySelector("ol");
  gsap.utils.toArray<HTMLElement>(".so-room", root).forEach((room, i) => {
    const scrollTrigger = { trigger: list, start: "top 85%" };
    gsap.from(room, { opacity: 0, y: "2.5rem", duration: 1.2, delay: i * 0.1, ease: READ, scrollTrigger });
    gsap.from(room.querySelector(".so-img"), { scale: 1.15, duration: 1.8, delay: i * 0.1, ease: "power2.out", clearProps: "transform", scrollTrigger });
  });
});
