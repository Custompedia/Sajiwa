"use client";

import { gsap, SplitText, prefersReducedMotion, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { FRAME_BIG, FRAME_SMALL } from "./About.frames";

/**
 * The sentence rises in word by word, then each frame opens upwards out of its
 * bottom edge while its photo settles; afterwards the two frames drift at
 * different speeds (rem per data-depth unit) as the section scrolls past.
 */
export const AboutOpeningMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const words = SplitText.create(root.querySelector(".ao-statement"), { type: "words" }).words;
  const frames = gsap.utils.toArray<HTMLElement>(".ao-frame", root);
  const shapes = [FRAME_BIG, FRAME_SMALL];

  gsap.set(".ao-kicker", { opacity: 0, y: "1rem" });
  gsap.set(words, textHidden);
  frames.forEach((f, i) => gsap.set(f, { clipPath: shapes[i].from }));

  const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 70%" } });
  tl.to(".ao-kicker", { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0).to(words, { ...textShown, stagger: 0.03, duration: 0.9, ease: "power2.out" }, 0.1);
  frames.forEach((f, i) => {
    tl.to(f, { clipPath: shapes[i].a, duration: 1.4, ease: "power2.inOut" }, 0.3 + i * 0.35).fromTo(
      f.querySelector(".ao-img"),
      { scale: 1.2 },
      { scale: 1, duration: 2, ease: "power2.out" },
      0.3 + i * 0.35,
    );
    const d = Number(f.dataset.depth);
    gsap.fromTo(f, { y: `${-d}rem` }, { y: `${d}rem`, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } });
  });
});
