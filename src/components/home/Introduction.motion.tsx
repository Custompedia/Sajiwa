"use client";

import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { gsap, ScrollTrigger, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { FRAME1, FRAME2 } from "./Introduction.shapes";

// Only this section morphs SVG paths, so the plugin is bundled with the home page only.
gsap.registerPlugin(MorphSVGPlugin);

/** Same media query as the `stack:` variant in globals.css. */
const STACK_QUERY = "(max-width: 1023.98px), (max-width: 1279.98px) and (orientation: portrait)";
const DESKTOP_QUERY = "(min-width: 1024px) and (orientation: landscape), (min-width: 1280px)";

// The reference's text states: words rise out of a light blur.
const shown = { ...textShown, filter: "blur(0px)", ease: "power1.inOut", overwrite: "auto" } as const;
const hidden = { ...textHidden, filter: "blur(4px)", ease: "power1.inOut", overwrite: "auto" } as const;

/** Screen-2 frame sizes per desktop width: the big frame shrinks, the small one grows. */
const SCREEN2 = {
  wide: { f1: { width: "18rem", height: "24rem" }, f2: "30rem" },
  laptop: { f1: { width: "14rem", height: "18.75rem" }, f2: "23rem" },
};

/** Scroll position at `progress` (0–1) of the pinned distance, as a ScrollTrigger position. */
const at = (progress: number) => () => {
  const scroller = document.querySelector<HTMLElement>(".intro-scroller");
  return `top+=${progress * ((scroller?.offsetHeight ?? 0) - window.innerHeight)} top`;
};

/**
 * Same choreography as the reference: one scrubbed timeline moves the frames
 * (fade in → morph, swap sizes and slide left at 15–48% → blur out at 68%),
 * while each screen's text plays forward or back as its scroll range is
 * entered or left, so the type always finishes its animation.
 */
export const IntroductionMotion = scoped(() => {
  const mm = gsap.matchMedia();
  mm.add({ stack: STACK_QUERY, desktop: DESKTOP_QUERY, wide: "(min-width: 1280px)" }, (ctx) => {
    const { stack, wide } = ctx.conditions ?? {};
    const split = (sel: string, type: string) => SplitText.create(sel, { type });
    const pre = split(".intro-kicker", "words, chars");
    const h1 = split(".intro-h1", "words");
    const h2 = split(".intro-h2", "words");
    const h3 = split(".intro-h3", "words, chars");
    const p = split(".intro-p", "words");

    gsap.set([pre.chars, h1.words, h2.words, h3.chars, p.words, ".intro-cta", ".intro-cta2"], hidden);
    gsap.set(".morph-wrapper", { scale: 1.1, filter: "blur(4px)", opacity: 0 });
    gsap.set(".intro-screen", { pointerEvents: "none" });
    gsap.set([".progress-num-2", ".progress-num-3"], { y: "1rem", opacity: 0, filter: "blur(4px)" });

    const scrub = { trigger: ".intro-scroller", start: "top top", end: "bottom bottom", scrub: stack ? 0.6 : true, invalidateOnRefresh: true };
    const tl = gsap.timeline({ defaults: { ease: "power1.inOut" }, scrollTrigger: scrub });
    tl.fromTo(".intro-curtain", { xPercent: -4, yPercent: 2 }, { xPercent: 4, yPercent: -2, ease: "none", duration: 1 }, 0)
      .fromTo(".progress-fill", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, 0)
      .to(".morph-wrapper", { scale: 1, filter: "blur(0px)", opacity: 1, duration: 0.1 }, 0)
      // between the fade-in and the blur-out the frames carry no filter: even blur(0px) costs an offscreen pass per frame
      .set(".morph-wrapper", { filter: "none" }, 0.1)
      .to("#frame1Clip path", { morphSVG: FRAME1.b, ease: "none", duration: 0.33 }, 0.15)
      .to("#frame2Clip path", { morphSVG: FRAME2.b, ease: "none", duration: 0.33 }, 0.15)
      .to([".frame1-b", ".frame2-b"], { opacity: 1, duration: 0.33 }, 0.15)
      .set(".morph-wrapper", { filter: "blur(0px)" }, 0.68)
      .to(".morph-wrapper", { scale: 1.1, filter: "blur(4px)", opacity: 0, duration: 0.1 }, 0.68)
      .to(".progress-num-1", { y: "-1rem", opacity: 0, filter: "blur(4px)", duration: 0.14 }, 0.33)
      .to(".progress-num-2", { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.14 }, 0.33)
      .to(".progress-num-2", { y: "-1rem", opacity: 0, filter: "blur(4px)", duration: 0.14 }, 0.75)
      .to(".progress-num-3", { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.14 }, 0.75)
      .set({}, {}, 1);

    // Side by side only on desktop; stacked layouts keep the collage under the text.
    if (!stack) {
      const size = SCREEN2[wide ? "wide" : "laptop"];
      const half = document.querySelector<HTMLElement>(".morph-half");
      tl.to(".frame1", { ...size.f1, top: "14%", right: "16%", duration: 0.33 }, 0.15)
        .to(".frame2", {
          width: size.f2,
          height: size.f2,
          bottom: "16%",
          // left edge 10% into the half, so it lines up with the page margin once the half moves left
          right: () => (half?.clientWidth ?? 0) * 0.9 - parseFloat(size.f2) * parseFloat(getComputedStyle(document.documentElement).fontSize),
          duration: 0.33,
        }, 0.15)
        .to(".morph-half", { xPercent: -100, duration: 0.33 }, 0.15);
    }

    const screen = (n: number, from: number, to: number | "bottom top", ...targets: gsap.TweenTarget[]) => {
      const play = gsap.timeline({ paused: true });
      targets.forEach((t, i) => play.to(t, { ...shown, duration: i === 0 ? 0.7 : 0.9, stagger: 0.05 }, 0));
      const el = `.intro-screen-${n}`;
      const show = () => {
        gsap.set(el, { pointerEvents: "auto" });
        play.play();
      };
      const hide = () => {
        gsap.set(el, { pointerEvents: "none" });
        play.reverse();
      };
      const st = ScrollTrigger.create({ trigger: ".intro-scroller", start: at(from), end: typeof to === "number" ? at(to) : to, onEnter: show, onLeave: hide, onEnterBack: show, onLeaveBack: hide });
      if (st.isActive) show();
    };
    // the reference's ranges (22 / 33–60 / 75% of its 900vh scroller) as shares of the pinned distance
    screen(1, 0, 0.25, pre.chars, h1.words);
    screen(2, 0.37, 0.675, h2.words, ".intro-cta2");
    screen(3, 0.84, "bottom top", h3.chars, p.words, ".intro-cta");

    gsap.to(".intro-parallax", {
      y: "10rem",
      ease: "power1.inOut",
      scrollTrigger: { trigger: ".intro-scroller", start: () => `bottom-=${window.innerHeight} top`, end: "bottom top", scrub: true },
    });
  });
});
