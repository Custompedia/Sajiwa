"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, READ } from "./About.kit";

/**
 * Scrubbed while the stage is held: SA's letters fly in one by one from the
 * left and JIWA's from the right (innermost first), each out of a slight
 * tilt, until they meet as one word. The word then parts into SA and JIWA,
 * and the meaning rises under each half, then the story. Transforms and opacity only.
 */
export const AboutNameMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const track = root.querySelector<HTMLElement>(".nm-track")!;
  const [sa, jiwa] = gsap.utils.toArray<HTMLElement>(".nm-letters", root);
  const parts = gsap.utils.toArray<HTMLElement>(".nm-part", root);
  // layout offsets, read on refresh only (function values), so the x transforms below never skew them
  const half = () => (parts[1].offsetLeft + jiwa.offsetLeft - (parts[0].offsetLeft + sa.offsetLeft + sa.offsetWidth)) / 2;

  kickerIn(root, { trigger: track, start: "top 60%" });
  // innermost letters first: A then S from the left, J I W A from the right
  const left = SplitText.create(sa, { type: "chars" }).chars.reverse();
  const right = SplitText.create(jiwa, { type: "chars" }).chars;
  const glosses = gsap.utils.toArray<HTMLElement>(".nm-gloss", root);

  /*
   * One fromTo per letter (never a staggered from/fromTo): in a scrubbed
   * timeline only the first target of a staggered tween gets its start state
   * before the scroll reaches it.
   */
  const tl = gsap.timeline({ scrollTrigger: { trigger: track, start: "top 65%", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });
  const flyIn = (letters: Element[], side: -1 | 1) =>
    letters.forEach((c, i) =>
      tl.fromTo(
        c,
        { x: () => side * window.innerWidth * 0.6, yPercent: 18, rotate: side * 10, opacity: 0 },
        { x: 0, yPercent: 0, rotate: 0, opacity: 1, duration: 0.7, ease: "power3.out" },
        i * 0.14,
      ),
    );
  flyIn(left, -1);
  flyIn(right, 1);
  tl.fromTo(".nm-word", { scale: 0.94 }, { scale: 1, duration: 1.2, ease: "power1.out" }, 0)
    // the halves wait joined, as one word, then part after a beat
    .fromTo(parts[0], { x: () => half() }, { x: 0, duration: 0.8, ease: "power2.inOut" }, 1.4)
    .fromTo(parts[1], { x: () => -half() }, { x: 0, duration: 0.8, ease: "power2.inOut" }, 1.4);
  glosses.forEach((g, i) => tl.fromTo(g, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: READ }, 2 + i * 0.15));
  gsap.utils
    .toArray<HTMLElement>(".nm-story", root)
    .forEach((el, i) => tl.fromTo(el, { opacity: 0, y: "1.5rem" }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 2.2 + i * 0.15));
  tl.to({}, { duration: 0.3 });
});
