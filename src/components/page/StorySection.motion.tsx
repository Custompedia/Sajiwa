"use client";

import { gsap, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const StoryMotion = scoped(() => {
  const h = SplitText.create(".st-heading", { type: "words" });
  gsap.set(h.words, textHidden);
  gsap.to(h.words, {
    ...textShown,
    duration: 0.8,
    stagger: 0.03,
    ease: "power2.out",
    scrollTrigger: { trigger: ".st-heading", start: "top 80%" },
  });
  gsap.from(".st-para", {
    opacity: 0,
    y: "1.5rem",
    duration: 0.9,
    stagger: 0.12,
    ease: "power2.out",
    scrollTrigger: { trigger: ".st-paras", start: "top 85%" },
  });

  gsap.fromTo(
    ".st-wide",
    { clipPath: "inset(0% 100% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".st-photos", start: "top 75%" } },
  );
  gsap.fromTo(
    ".st-tall",
    { clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, delay: 0.6, ease: "power2.inOut", scrollTrigger: { trigger: ".st-photos", start: "top 75%" } },
  );
  gsap.fromTo(".st-wide img", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".st-photos", scrub: true } });
  gsap.fromTo(".st-tall-wrap", { y: "6rem" }, { y: "-6rem", ease: "none", scrollTrigger: { trigger: ".st-photos", scrub: true } });

  gsap.from(".st-fact", {
    opacity: 0,
    y: "2rem",
    duration: 0.8,
    stagger: 0.1,
    ease: "power2.out",
    scrollTrigger: { trigger: ".st-facts", start: "top 85%" },
  });
});
