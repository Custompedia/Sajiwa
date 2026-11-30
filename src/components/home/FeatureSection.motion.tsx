"use client";

import { gsap, reveal } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

/** Scroll parallax on the background + card, and the clip-wipe reveals. */
export const FeatureMotion = scoped(() => {
  gsap
    .timeline({ scrollTrigger: { trigger: ".trigger", scrub: true } })
    .to(".background", { y: "20rem", ease: "none" })
    .to(".portrait", { y: "10rem", ease: "none" }, "<");

  gsap
    .timeline({ scrollTrigger: { trigger: ".trigger", start: "top 70%" } })
    .fromTo(".trigger", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.wipe }, 0)
    .fromTo(".background", { scale: 1.1 }, { scale: 1, ...reveal.wipe }, 0);

  gsap.fromTo(
    ".card-wrap",
    { clipPath: "inset(0% 100% 0% 0%)", scale: 1.1 },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      scale: 1,
      duration: 1.2,
      delay: 1.3,
      ease: "power2.inOut",
      scrollTrigger: { trigger: ".card-wrap" },
    },
  );
});
