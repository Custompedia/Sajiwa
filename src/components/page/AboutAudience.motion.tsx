"use client";

import { gsap } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";
import { FRAME, GAP, PIECES, ZOOM } from "./AboutAudience.puzzle";

const FIRST = PIECES[0];

/**
 * The list version: the title rises line by line and each audience arrives as it is reached.
 *
 * The scene (wide landscape screens, motion allowed) is one GSAP timeline
 * scrubbed (with smoothing) over the tall track while the stage stays on screen:
 * 1. on arrival the puzzle pieces drift in from scattered places and lock together;
 * 2. the title fades, and the whole puzzle zooms (from the screen's top-left
 *    corner) until the first piece is the first frame; the other photos fade as they leave;
 * 3. the row of frames takes over, pixel for pixel, the first caption comes up,
 *    then the row moves left at an even pace for the rest of the scroll, like one
 *    long canvas of photos passing by. No steps and no rests, so nothing jumps.
 * Every target has one tween per property, so scrubbing back and forth replays cleanly.
 */
export const AboutAudienceMotion = scoped((root) => {
  const mm = gsap.matchMedia();

  // the list's heading comes first in the markup, the scene's copy of it second
  mm.add("(prefers-reduced-motion: no-preference) and ((max-width: 1023.98px) or (orientation: portrait))", () => {
    kickerIn(root);
    linesIn(gsap.utils.toArray<HTMLElement>(".aa-title, .aa-intro", root).slice(0, 2));
    gsap.utils.toArray<HTMLElement>(".aa-row", root).forEach((row) =>
      gsap.from(row, { opacity: 0, y: "1.5rem", duration: 1, ease: READ, scrollTrigger: { trigger: row, start: "top 88%" } }),
    );
  });

  mm.add("(min-width: 1024px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)", () => {
    const track = root.querySelector<HTMLElement>(".aa-track")!;
    const pieces = gsap.utils.toArray<HTMLElement>(".aa-piece", root);
    const slides = root.querySelector<HTMLElement>(".aa-slides")!;
    const frames = gsap.utils.toArray<HTMLElement>(".aa-slide", root);
    const last = frames.length - 1;

    // 1. the pieces gather into the puzzle as the scene arrives (time-based, not scrubbed)
    gsap.from(pieces, {
      x: () => gsap.utils.random(-14, 14) * (innerWidth / 100),
      y: () => gsap.utils.random(-12, 12) * (innerHeight / 100),
      rotation: () => gsap.utils.random(-7, 7),
      scale: 0.86,
      opacity: 0,
      duration: 1.4,
      ease: "power3.out",
      stagger: { each: 0.08, from: "random" },
      scrollTrigger: { trigger: track, start: "top 65%" },
    });
    gsap.from(root.querySelectorAll(".aa-head > *"), { opacity: 0, y: "1.5rem", duration: 1, stagger: 0.1, ease: READ, scrollTrigger: { trigger: track, start: "top 65%" } });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
    });

    // 2. zoom into the first piece
    tl.to(".aa-head", { opacity: 0, y: "-6vh", duration: 0.5 }, 0)
      .to(
        ".aa-puzzle",
        {
          x: () => (FRAME.left - FIRST.left * ZOOM) * (innerWidth / 100),
          y: () => (FRAME.top - FIRST.top * ZOOM) * (innerHeight / 100),
          scale: ZOOM,
          duration: 1.4,
          ease: "power2.inOut",
        },
        0.1,
      )
      // the photos, not the pieces: the pieces' opacity belongs to their arrival
      .to(pieces.slice(1).map((piece) => piece.querySelector("img")), { opacity: 0, duration: 0.8 }, 0.5)
      // 3. the row takes over where the zoom ends, then scrolls by at an even pace
      .set(".aa-frame", { visibility: "visible" }, 1.5)
      .set(".aa-puzzle", { visibility: "hidden" }, 1.5)
      .fromTo(frames[0].querySelector(".aa-caption"), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.5)
      .to(slides, { x: () => -last * (FRAME.width + GAP) * (innerWidth / 100), duration: last }, 2)
      .fromTo(".aa-progress", { scaleX: 1 / frames.length }, { scaleX: 1, duration: last }, 2)
      .to({}, { duration: 0.4 });
  });

  return () => mm.revert();
});
