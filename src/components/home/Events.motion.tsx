"use client";

import { gsap, reveal } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const EventsMotion = scoped(() => {
  const small = window.matchMedia("(max-width: 600px)").matches;
  gsap
    .timeline({ scrollTrigger: { trigger: ".ev-trigger", start: "top 70%" } })
    .fromTo(".ev-image", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
    .fromTo(".ev-content", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
    .fromTo(".ev-zoom", { scale: 1.1 }, { scale: 1, ...reveal.rise }, 0);
  gsap.set(".ev-parallax", { y: small ? "-5rem" : "-10rem" });
  gsap.to(".ev-parallax", { y: small ? "5rem" : "10rem", scrollTrigger: { trigger: ".ev-trigger", scrub: true } });
});
