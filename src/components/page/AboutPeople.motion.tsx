"use client";

import { gsap, SplitText, prefersReducedMotion, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { FRAME_WIDE } from "./About.frames";

/** The frame opens upwards out of its bottom edge, then the statement and the copy under it rise in. */
export const AboutPeopleMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const words = SplitText.create(root.querySelector(".ap-statement"), { type: "words" }).words;
  gsap.set(".ap-frame", { clipPath: FRAME_WIDE.from });
  gsap.set(words, textHidden);
  gsap.set(".ap-fade", { opacity: 0, y: "1rem" });

  gsap
    .timeline({ scrollTrigger: { trigger: root, start: "top 65%" } })
    .to(".ap-frame", { clipPath: FRAME_WIDE.a, duration: 1.5, ease: "power2.inOut" }, 0)
    .fromTo(".ap-img", { scale: 1.2 }, { scale: 1, duration: 2.2, ease: "power2.out" }, 0)
    .to(".ap-fade", { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: "power2.out" }, 0.4)
    .to(words, { ...textShown, stagger: 0.03, duration: 0.9, ease: "power2.out" }, 0.5);
});
