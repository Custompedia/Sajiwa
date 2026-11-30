"use client";

import { gsap, SplitText } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const RecapMotion = scoped(() => {
  const title = SplitText.create(".rc-title", { type: "words, chars" });
  gsap.from(title.chars, {
    opacity: 0,
    y: "30%",
    duration: 0.9,
    stagger: 0.04,
    ease: "power2.out",
    scrollTrigger: { trigger: ".rc-title", start: "top 85%" },
  });
  gsap.from(".rc-meta", {
    opacity: 0,
    y: "1rem",
    duration: 0.7,
    stagger: 0.08,
    ease: "power2.out",
    scrollTrigger: { trigger: ".rc-metas", start: "top 90%" },
  });
  gsap.fromTo(
    ".rc-a",
    { clipPath: "inset(0% 100% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".rc-photos", start: "top 75%" } },
  );
  gsap.fromTo(
    ".rc-b",
    { clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, delay: 0.7, ease: "power2.inOut", scrollTrigger: { trigger: ".rc-photos", start: "top 75%" } },
  );
  gsap.fromTo(".rc-a img", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".rc-photos", scrub: true } });
  gsap.fromTo(".rc-b-wrap", { y: "5rem" }, { y: "-5rem", ease: "none", scrollTrigger: { trigger: ".rc-photos", scrub: true } });
});
