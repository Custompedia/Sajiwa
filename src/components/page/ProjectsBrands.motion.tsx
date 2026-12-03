"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { drift, linesIn, READ } from "./About.kit";

/**
 * Per chapter: the count fades in, the brand's name rises line by line and
 * its line follows; then each project card rises as it reaches the screen
 * while its photo settles from a close-up, and the ledger's rows rise one by
 * one, and so do the photos of the brand's unnamed work. The tower's smaller
 * cards drift at different speeds as the chapter passes (a scrubbed tween on
 * the frame, the settle on the photo inside it).
 */
export const ProjectsBrandsMotion = scoped((root) => {
  if (prefersReducedMotion()) return;

  gsap.utils.toArray<HTMLElement>(".pb-chapter", root).forEach((chapter) => {
    const header = chapter.querySelector("header")!;
    const named = { trigger: header, start: "top 80%" };
    gsap.from(chapter.querySelector(".pb-count"), { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: named });
    linesIn(chapter.querySelector(".pb-name"), { ...named, delay: 0.1 });
    linesIn(chapter.querySelector(".pb-line"), { ...named, delay: 0.35 });
    gsap.from(chapter.querySelectorAll(".pb-fade"), { opacity: 0, y: "0.75rem", duration: 0.9, stagger: 0.2, delay: 0.3, ease: "power2.out", scrollTrigger: named });

    gsap.utils.toArray<HTMLElement>(".pj-card", chapter).forEach((card, i) => {
      const scrollTrigger = { trigger: card, start: "top 92%" };
      // cards side by side arrive one after another
      const delay = (i % 3) * 0.12;
      gsap.from(card, { opacity: 0, y: "2.5rem", duration: 1.3, delay, ease: READ, scrollTrigger });
      gsap.from(card.querySelector(".pc-img"), { scale: 1.15, duration: 1.9, delay, ease: "power2.out", clearProps: "transform", scrollTrigger });
    });
    // desktop only: below it the cards sit in a row to swipe, where a vertical drift would read as a misalignment
    if (window.matchMedia("(min-width: 1024px)").matches) drift(gsap.utils.toArray<HTMLElement>(".pj-frame[data-depth]", chapter), chapter);

    const more = chapter.querySelector(".pb-more");
    if (more) {
      gsap.from(more, { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: more, start: "top 90%" } });
      gsap.utils.toArray<HTMLElement>(".pb-shot", chapter).forEach((shot, i) =>
        gsap.from(shot, { opacity: 0, y: "1.5rem", duration: 1.1, delay: (i % 4) * 0.08, ease: READ, scrollTrigger: { trigger: shot, start: "top 94%" } }),
      );
    }

    const rows = gsap.utils.toArray<HTMLElement>(".pb-row", chapter);
    if (rows.length)
      gsap.from(rows, { opacity: 0, y: "1.5rem", duration: 1.1, stagger: 0.08, ease: READ, scrollTrigger: { trigger: rows[0], start: "top 90%" } });
  });
});
