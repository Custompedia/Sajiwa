"use client";

import { gsap, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const BigStatementMotion = scoped((root) => {
  const title = SplitText.create(root.querySelector(".bs-title"), { type: "words, chars" });
  gsap.set(title.chars, textHidden);
  gsap.set(".bs-fade", { opacity: 0, y: "1rem" });
  gsap
    .timeline({ scrollTrigger: { trigger: root, start: "top 65%" } })
    .to(title.chars, { ...textShown, stagger: 0.02, duration: 0.9, ease: "power2.out" }, 0)
    .to(".bs-fade", { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: "power2.out" }, 0.6);
});
