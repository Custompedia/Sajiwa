"use client";

import { gsap, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const PeopleMotion = scoped(() => {
  const h = SplitText.create(".pp-heading", { type: "words" });
  gsap.set(h.words, textHidden);
  gsap.to(h.words, {
    ...textShown,
    duration: 0.8,
    stagger: 0.05,
    ease: "power2.out",
    scrollTrigger: { trigger: ".pp-heading", start: "top 80%" },
  });
  gsap.fromTo(
    ".pp-photo",
    { clipPath: "inset(0% 0% 0% 100%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".pp-photo", start: "top 75%" } },
  );
  gsap.fromTo(".pp-photo img", { yPercent: -8, scale: 1.1 }, { yPercent: 8, scale: 1, ease: "none", scrollTrigger: { trigger: ".pp-photo", scrub: true } });
  gsap.from(".pp-group", {
    opacity: 0,
    y: "2rem",
    duration: 0.8,
    stagger: 0.1,
    ease: "power2.out",
    scrollTrigger: { trigger: ".pp-groups", start: "top 85%" },
  });
  gsap.from(".pp-partner", {
    opacity: 0,
    y: "1rem",
    duration: 0.6,
    stagger: 0.04,
    ease: "power2.out",
    scrollTrigger: { trigger: ".pp-partners", start: "top 90%" },
  });
});
