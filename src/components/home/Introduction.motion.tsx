"use client";

import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { gsap, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { FRAME1, FRAME2 } from "./Introduction.shapes";

// Only this section morphs SVG paths, so the plugin is bundled with the home page only.
gsap.registerPlugin(MorphSVGPlugin);

/** Same media query as the `stack:` variant in globals.css. */
const STACK_QUERY = "(max-width: 1023.98px), (max-width: 1279.98px) and (orientation: portrait)";
const DESKTOP_QUERY = "(min-width: 1024px) and (orientation: landscape), (min-width: 1280px)";

export const IntroductionMotion = scoped(() => {
  const mm = gsap.matchMedia();
  // On phones and portrait tablets the screen stacks (text on top, photo collage below), so
  // the frames leave screen 3 downwards instead of sliding right.
  mm.add({ stack: STACK_QUERY, desktop: DESKTOP_QUERY }, (ctx) => {
    const stack = !!ctx.conditions?.stack;
    const split = (sel: string, type: string) => SplitText.create(sel, { type });
    const pre = split(".intro-kicker", "words, chars");
    const h1 = split(".intro-h1", "words");
    const h2 = split(".intro-h2", "words");
    const h3 = split(".intro-h3", "words, chars");
    const p = split(".intro-p", "words");

    gsap.set([pre.chars, h1.words, h2.words, h3.chars, p.words, ".intro-cta"], textHidden);
    gsap.set(".morph-wrapper", { scale: 1.1, opacity: 0 });
    gsap.set([".intro-screen"], { pointerEvents: "none" });
    gsap.set([".progress-num-2", ".progress-num-3"], { y: "1rem", opacity: 0 });

    const tl = gsap.timeline({
      defaults: { ease: "power1.inOut" },
      scrollTrigger: {
        trigger: ".intro-scroller",
        start: "top top",
        end: "bottom bottom",
        scrub: stack ? 0.6 : 1,
      },
    });

    tl.fromTo(".intro-curtain", { xPercent: -4, yPercent: 2 }, { xPercent: 4, yPercent: -2, ease: "none", duration: 10 }, 0);

    // Progress bar runs the full length.
    tl.fromTo(".progress-fill", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 10 }, 0);

    // Screen 1
    tl.set(".intro-screen-1", { pointerEvents: "auto" }, 0)
      .to(".morph-wrapper", { scale: 1, opacity: 1, duration: 1 }, 0)
      .to(pre.chars, { ...textShown, stagger: 0.03, duration: 0.6 }, 0.2)
      .to(h1.words, { ...textShown, stagger: 0.04, duration: 0.8 }, 0.4)

      // → Screen 2
      .to([pre.chars, h1.words], { ...textHidden, stagger: 0.01, duration: 0.6 }, 2.6)
      .set(".intro-screen-1", { pointerEvents: "none" }, 2.6)
      .to("#frame1Clip path", { morphSVG: FRAME1.b, duration: 1.5 }, 2.8)
      .to("#frame2Clip path", { morphSVG: FRAME2.b, duration: 1.5 }, 2.8)
      .to(".frame1-b", { opacity: 1, duration: 1.2 }, 3)
      .to(".frame2-b", { opacity: 1, duration: 1.2 }, 3)
      .to(".progress-num-1", { y: "-1rem", opacity: 0, duration: 0.4 }, 3)
      .to(".progress-num-2", { y: 0, opacity: 1, duration: 0.4 }, 3.2)
      .set(".intro-screen-2", { pointerEvents: "auto" }, 3.2)
      .to(h2.words, { ...textShown, stagger: 0.04, duration: 0.8 }, 3.3)

      // → Screen 3
      .to(h2.words, { ...textHidden, stagger: 0.01, duration: 0.6 }, 5.8)
      .set(".intro-screen-2", { pointerEvents: "none" }, 5.8)
      .to("#frame1Clip path", { morphSVG: FRAME1.c, duration: 1.5 }, 6)
      .to("#frame2Clip path", { morphSVG: FRAME2.c, duration: 1.5 }, 6)
      .to(".frame1-c", { opacity: 1, duration: 1.2 }, 6.2)
      .to(".frame1", stack ? { xPercent: 8, yPercent: 40, scale: 0.64, duration: 1.6 } : { xPercent: 18, yPercent: 22, scale: 0.72, duration: 1.6 }, 6)
      .to(".frame2", stack ? { yPercent: 60, opacity: 0, duration: 1.2 } : { yPercent: 40, opacity: 0, duration: 1.4 }, 6)
      .to(".progress-num-2", { y: "-1rem", opacity: 0, duration: 0.4 }, 6.2)
      .to(".progress-num-3", { y: 0, opacity: 1, duration: 0.4 }, 6.4)
      .set(".intro-screen-3", { pointerEvents: "auto" }, 6.5)
      .to(h3.chars, { ...textShown, stagger: 0.03, duration: 0.8 }, 6.5)
      .to(p.words, { ...textShown, stagger: 0.02, duration: 0.6 }, 7.2)
      .to(".intro-cta", { ...textShown, duration: 0.6 }, 7.6)
      .to({}, { duration: 1.4 }); // hold before release
  });
});
