"use client";

import { gsap, reveal, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const CtaMotion = scoped((root) => {
  gsap
    .timeline({ scrollTrigger: { trigger: ".cta-trigger", start: "top 70%" } })
    .fromTo(".cta-image", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
    .fromTo(".cta-content", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
    .fromTo(".cta-zoom", { scale: 1.12 }, { scale: 1, duration: 1.8, ease: "power2.out" }, 0);
  const h = SplitText.create(".cta-heading", { type: "words" });
  gsap.set(h.words, textHidden);
  gsap.to(h.words, {
    ...textShown,
    duration: 0.8,
    stagger: 0.05,
    ease: "power2.out",
    scrollTrigger: { trigger: ".cta-heading", start: "top 85%" },
  });
  // the details list is optional (events/projects pages have none)
  if (!root.querySelector(".cta-row")) return;
  gsap.from(".cta-row", {
    opacity: 0,
    x: "-1rem",
    duration: 0.6,
    stagger: 0.08,
    ease: "power2.out",
    scrollTrigger: { trigger: ".cta-details", start: "top 90%" },
  });
});
