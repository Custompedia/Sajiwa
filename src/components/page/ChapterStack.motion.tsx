"use client";

import { gsap, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

/**
 * Each chapter's title rises in when it arrives; on desktop, while the next
 * chapter slides over a (sticky) chapter, the covered one dims and its photo
 * eases back, so the stack reads as depth rather than a hard cut.
 */
export const ChapterStackMotion = scoped((root) => {
  const chapters = gsap.utils.toArray<HTMLElement>(".cs-chapter", root);
  chapters.forEach((ch) => {
    const title = SplitText.create(ch.querySelector(".cs-title"), { type: "words" });
    gsap.set(title.words, textHidden);
    gsap.to(title.words, { ...textShown, stagger: 0.05, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: ch, start: "top 60%" } });
  });

  gsap.matchMedia().add("(min-width: 1024px)", () => {
    chapters.slice(0, -1).forEach((ch, i) => {
      const next = chapters[i + 1];
      gsap
        .timeline({ scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true } })
        .to(ch.querySelector(".cs-dim"), { opacity: 0.55, ease: "none" }, 0)
        .fromTo(ch.querySelector(".cs-img"), { scale: 1, yPercent: 0 }, { scale: 1.06, yPercent: -4, ease: "none" }, 0);
    });
  });
});
