"use client";

import { gsap, ScrollTrigger, SplitText, prefersReducedMotion, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

const CLOSED = "inset(100% 0% 0% 0% round 1.25rem)";
const OPEN = "inset(0% 0% 0% 0% round 1.25rem)";

/**
 * Each room's name rises in letter by letter, its copy follows; the photos
 * open upwards out of their bottom edge as they come into view, a few at a
 * time, while the picture inside settles from a slight zoom.
 */
export const ShowroomRoomsMotion = scoped((root) => {
  if (prefersReducedMotion()) return;

  gsap.utils.toArray<HTMLElement>(".sr-room", root).forEach((room) => {
    const title = SplitText.create(room.querySelector(".sr-title"), { type: "words, chars" });
    const fades = room.querySelectorAll(".sr-fade");
    gsap.set(title.chars, textHidden);
    gsap.set(fades, { opacity: 0, y: "1rem" });
    gsap
      .timeline({ scrollTrigger: { trigger: room, start: "top 70%" } })
      .to(title.chars, { ...textShown, stagger: 0.02, duration: 0.9, ease: "power2.out" }, 0)
      .to(fades, { opacity: 1, y: 0, stagger: 0.1, duration: 0.8, ease: "power2.out" }, 0.4);
  });

  const photos = gsap.utils.toArray<HTMLElement>(".sr-photo", root);
  gsap.set(photos, { clipPath: CLOSED });
  gsap.set(".sr-img", { scale: 1.15 });
  ScrollTrigger.batch(photos, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, { clipPath: OPEN, duration: 1.3, ease: "power2.inOut", stagger: 0.12 });
      gsap.to(
        batch.map((el) => el.querySelector(".sr-img")),
        { scale: 1, duration: 2, ease: "power2.out", stagger: 0.12 },
      );
    },
  });
});
