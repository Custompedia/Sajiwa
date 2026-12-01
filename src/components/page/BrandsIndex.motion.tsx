"use client";

import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

/** Cards rise in row by row: the photo opens from the bottom, the caption follows. */
export const BrandsIndexMotion = scoped((root) => {
  const cards = gsap.utils.toArray<HTMLElement>(".bi-card", root);
  gsap.set(cards.map((c) => c.querySelector(".bi-photo")), { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(cards.map((c) => [...c.children].slice(1)).flat(), { opacity: 0, y: "1rem" });
  ScrollTrigger.batch(cards, {
    start: "top 85%",
    once: true,
    onEnter: (batch) =>
      gsap
        .timeline()
        .to(batch.map((c) => c.querySelector(".bi-photo")), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, stagger: 0.12, ease: "power2.inOut" }, 0)
        .to(batch.map((c) => [...c.children].slice(1)).flat(), { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power2.out" }, 0.5),
  });
});
