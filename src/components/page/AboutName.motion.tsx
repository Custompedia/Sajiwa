"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, lean, linesIn, READ, settleIn } from "./About.kit";

/**
 * Scrubbed while the stage is held: SA's letters fly in one by one from the
 * left and JIWA's from the right (innermost first), each coming out of a blur
 * and a slight tilt, until they meet as one word. The word then parts into SA
 * and JIWA, and the meaning rises under each half.
 */
export const AboutNameMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const track = root.querySelector<HTMLElement>(".nm-track")!;
  const [sa, jiwa] = gsap.utils.toArray<HTMLElement>(".nm-letters", root);
  const parts = gsap.utils.toArray<HTMLElement>(".nm-part", root);
  // layout offsets (parts inside .nm-word, letters inside their part), so the x transforms below never skew them
  const half = () => (parts[1].offsetLeft + jiwa.offsetLeft - (parts[0].offsetLeft + sa.offsetLeft + sa.offsetWidth)) / 2;

  kickerIn(root, { trigger: track, start: "top 60%" });
  // innermost letters first: A then S from the left, J I W A from the right
  const left = SplitText.create(sa, { type: "chars" }).chars.reverse();
  const right = SplitText.create(jiwa, { type: "chars" }).chars;
  const glosses = gsap.utils.toArray<HTMLElement>(".nm-gloss-in", root);

  /*
   * One fromTo per letter (never a staggered from/fromTo): in a scrubbed
   * timeline only the first target of a staggered tween gets its start state
   * before the scroll reaches it, so the other letters sat visible in place
   * and then jumped away when the sequence began.
   */
  const tl = gsap.timeline({ scrollTrigger: { trigger: track, start: "top 65%", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });
  const flyIn = (letters: Element[], side: -1 | 1) =>
    letters.forEach((c, i) =>
      tl.fromTo(
        c,
        { x: () => side * window.innerWidth * 0.75, yPercent: 18, rotate: side * 10, opacity: 0, filter: "blur(14px)" },
        { x: 0, yPercent: 0, rotate: 0, opacity: 1, filter: "blur(0px)", duration: 0.7, ease: "power3.out" },
        i * 0.16,
      ),
    );
  flyIn(left, -1);
  flyIn(right, 1);
  tl.fromTo(".nm-word", { scale: 0.94 }, { scale: 1, duration: 1.4, ease: "power1.out" }, 0)
    // the halves wait joined, as one word, then part after a beat
    .fromTo(parts[0], { x: () => half() }, { x: 0, duration: 0.9, ease: "power2.inOut" }, 1.75)
    .fromTo(parts[1], { x: () => -half() }, { x: 0, duration: 0.9, ease: "power2.inOut" }, 1.75);
  glosses.forEach((g, i) => tl.fromTo(g, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: READ }, 2.45 + i * 0.2));
  tl.to({}, { duration: 0.5 });

  linesIn(root.querySelector(".nm-title"));
  linesIn(root.querySelector(".nm-text"), { delay: 0.2 });
  settleIn(gsap.utils.toArray<HTMLElement>(".nm-img", root), { start: "top 85%" });
  lean(root);
});
