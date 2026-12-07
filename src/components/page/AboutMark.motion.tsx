"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/** Outline first, one bar after another, then the fill comes in behind it. */
function drawThenFill(paths: SVGPathElement[], tl: gsap.core.Timeline, at: number, stagger: number) {
  gsap.set(paths, { fillOpacity: 0 });
  tl.from(paths, { drawSVG: 0, duration: 1.4, stagger, ease: "power2.inOut" }, at).to(
    paths,
    { fillOpacity: 1, duration: 0.9, stagger: 0.1, ease: "power1.inOut" },
    ">-0.5",
  );
}

/**
 * The logogram draws itself bar by bar; beside it the logotype's letters
 * rise one by one, a bracket marks its curved A and an arrow drops from it,
 * then the detached A traces its outline before it fills. Time-based, played
 * once each.
 */
export const AboutMarkMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".mk-title"), { delay: 0.15 });

  const mark = root.querySelector(".mk-logogram")!;
  drawThenFill(
    gsap.utils.toArray<SVGPathElement>(".mk-logogram path", root),
    gsap.timeline({ scrollTrigger: { trigger: mark, start: "top 85%" } }),
    0.2,
    0.3,
  );

  const type = root.querySelector(".mk-type")!;
  const typeTl = gsap.timeline({ scrollTrigger: { trigger: type, start: "top 75%" } });
  typeTl
    .from(type.querySelectorAll("[data-letter]"), { opacity: 0, y: 24, duration: 1, stagger: 0.08, ease: READ })
    .from(".mk-bracket", { drawSVG: "50% 50%", duration: 0.6, ease: "power2.inOut" }, 0.6)
    .from(".mk-stem", { drawSVG: 0, duration: 0.5, ease: "power2.in" }, 1.1)
    .from(".mk-head", { opacity: 0, y: -6, duration: 0.4, ease: "power2.out" }, 1.55);
  drawThenFill(gsap.utils.toArray<SVGPathElement>(".mk-a path", root), typeTl, 1.7, 0);

  gsap.utils.toArray<HTMLElement>(".mk-fade", root).forEach((el) =>
    gsap.from(el, { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" } }),
  );
  gsap.utils.toArray<HTMLElement>(".mk-letter, .mk-copy", root).forEach((el) => linesIn(el, { delay: 0.15 }));
});
