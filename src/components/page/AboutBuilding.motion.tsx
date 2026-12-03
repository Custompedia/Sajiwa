"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, settleIn } from "./About.kit";
import { COLLAGE, OPEN_CLIP } from "./AboutBuilding.collage";

/**
 * Photos settle into the collage as it arrives. Then, scrubbed while the
 * stage is held (after belgradearbor.rs's residence gallery): every outer
 * piece travels off screen along the line from the centre to itself, the
 * facade's box grows to the stage, its slanted mask opens past the edges,
 * and the caption comes up.
 */
export const AboutBuildingMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  kickerIn(root);
  linesIn(root.querySelector(".bd-title"), { delay: 0.3 });

  const track = root.querySelector<HTMLElement>(".bd-track")!;
  const stage = root.querySelector<HTMLElement>(".bd-stage")!;
  const box = root.querySelector<HTMLElement>(".bd-box")!;
  const main = root.querySelector<HTMLElement>(".bd-main")!;
  const outer = gsap.utils.toArray<HTMLElement>(".bd-piece:not(.bd-main)", root);
  const caption = root.querySelector(".bd-caption");
  const lines = root.querySelectorAll(".bd-cap");
  settleIn(gsap.utils.toArray<HTMLElement>(".bd-img", root), { trigger: track, start: "top 75%", stagger: 0.12 });

  const mm = gsap.matchMedia();
  // the pieces' directions differ between the two layouts, so the timeline is rebuilt when the orientation flips
  mm.add({ portrait: "(orientation: portrait)", landscape: "(orientation: landscape)" }, (ctx) => {
    const pieces = ctx.conditions?.portrait ? COLLAGE.portrait : COLLAGE.landscape;
    // set + to: a staggered from() in a scrubbed timeline only hides its first target up front
    gsap.set(lines, { y: "2rem" });
    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
    });
    tl.to({}, { duration: 0.2 });
    outer.forEach((el, i) => {
      const { dx, dy } = pieces[i + 1];
      tl.to(el, { x: () => dx * innerWidth, y: () => dy * innerHeight, scale: 1.2, duration: 1 }, 0.2);
    });
    tl.to(
      main,
      {
        left: () => -box.offsetLeft,
        top: () => -box.offsetTop,
        width: () => stage.clientWidth,
        height: () => stage.clientHeight,
        duration: 1,
      },
      0.2,
    )
      .to(main, { clipPath: OPEN_CLIP, duration: 0.6 }, 1)
      .fromTo(caption, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power1.out" }, 1.4)
      .to(lines, { y: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 1.4)
      .to({}, { duration: 0.5 });
  });
  return () => mm.revert();
});
