"use client";

import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { gsap, SplitText, textHidden, textShown } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { FRAME1, FRAME2 } from "@/components/home/Introduction.shapes";

gsap.registerPlugin(MorphSVGPlugin);

/** Same media query as the `stack:` variant in globals.css. */
const STACK_QUERY = "(max-width: 1023.98px), (max-width: 1279.98px) and (orientation: portrait)";
const DESKTOP_QUERY = "(min-width: 1024px) and (orientation: landscape), (min-width: 1280px)";

/** Scrubbed timeline for StoryPin; same easing and rhythm as the home Introduction. */
export const StoryPinMotion = scoped((root) => {
  const clip1 = root.querySelector(`[id$="-clip1"] path`);
  const clip2 = root.querySelector(`[id$="-clip2"] path`);
  const mm = gsap.matchMedia();
  mm.add({ stack: STACK_QUERY, desktop: DESKTOP_QUERY }, (ctx) => {
    const stack = !!ctx.conditions?.stack;
    const split = (sel: string, type: string) => SplitText.create(root.querySelectorAll(sel), { type });
    const kicker = split(".sp-kicker", "words, chars");
    const statement = split(".sp-statement", "words");
    const body = split(".sp-body", "words");
    const title = split(".sp-title", "words, chars");
    const closing = split(".sp-closing", "words");

    gsap.set([kicker.chars, statement.words, body.words, ".sp-note", title.chars, closing.words, ".sp-link"], textHidden);
    gsap.set(".sp-frames", { scale: 1.08, opacity: 0 });
    gsap.set(".sp-screen", { pointerEvents: "none" });
    gsap.set([".sp-num-2", ".sp-num-3"], { y: "1rem", opacity: 0 });

    const tl = gsap.timeline({
      defaults: { ease: "power1.inOut" },
      scrollTrigger: { trigger: ".sp-scroller", start: "top top", end: "bottom bottom", scrub: stack ? 0.6 : 1 },
    });

    tl.fromTo(".sp-curtain", { xPercent: -4, yPercent: 2 }, { xPercent: 4, yPercent: -2, ease: "none", duration: 10 }, 0)
      .fromTo(".sp-progress", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 10 }, 0);

    // Screen 1
    tl.set(".sp-screen-1", { pointerEvents: "auto" }, 0)
      .to(".sp-frames", { scale: 1, opacity: 1, duration: 1 }, 0)
      .to(kicker.chars, { ...textShown, stagger: 0.03, duration: 0.6 }, 0.2)
      .to(statement.words, { ...textShown, stagger: 0.04, duration: 0.8 }, 0.4);

    // → Screen 2: statement out, frames slide to the left half and morph, paragraphs in on the right
    tl.to([kicker.chars, statement.words], { ...textHidden, stagger: 0.01, duration: 0.6 }, 2.6)
      .set(".sp-screen-1", { pointerEvents: "none" }, 2.6)
      .to(
        ".sp-big",
        stack ? { yPercent: -4, duration: 1.6 } : { x: () => -window.innerWidth * 0.43, y: () => window.innerHeight * 0.04, duration: 1.8 },
        2.7,
      )
      .to(".sp-small", stack ? { yPercent: -6, duration: 1.6 } : { x: () => -window.innerWidth * 0.42, y: () => -window.innerHeight * 0.18, duration: 1.8 }, 2.7)
      .to(clip1, { morphSVG: FRAME1.b, duration: 1.5 }, 2.8)
      .to(clip2, { morphSVG: FRAME2.b, duration: 1.5 }, 2.8)
      .to(".sp-big-b", { opacity: 1, duration: 1.2 }, 3)
      .to(".sp-small-b", { opacity: 1, duration: 1.2 }, 3)
      .to(".sp-num-1", { y: "-1rem", opacity: 0, duration: 0.4 }, 3)
      .to(".sp-num-2", { y: 0, opacity: 1, duration: 0.4 }, 3.2)
      .set(".sp-screen-2", { pointerEvents: "auto" }, 3.4)
      .to(body.words, { ...textShown, stagger: 0.012, duration: 0.7 }, 3.6)
      .to(".sp-note", { ...textShown, duration: 0.6 }, 4.2);

    // → Screen 3: frames leave, big statement + closing
    tl.to([body.words, ".sp-note"], { ...textHidden, stagger: 0.004, duration: 0.6 }, 5.8)
      .set(".sp-screen-2", { pointerEvents: "none" }, 5.8)
      // gone before the title starts rising, so they never sit on top of its letters
      .to(".sp-frames", stack ? { yPercent: 40, opacity: 0, duration: 0.9 } : { yPercent: 30, opacity: 0, duration: 0.9 }, 5.6)
      .to(".sp-num-2", { y: "-1rem", opacity: 0, duration: 0.4 }, 6.2)
      .to(".sp-num-3", { y: 0, opacity: 1, duration: 0.4 }, 6.4)
      .set(".sp-screen-3", { pointerEvents: "auto" }, 6.5)
      .to(title.chars, { ...textShown, stagger: 0.02, duration: 0.8 }, 6.5)
      .to(closing.words, { ...textShown, stagger: 0.015, duration: 0.6 }, 7.3)
      .to(".sp-link", { ...textShown, duration: 0.6 }, 7.7)
      .to({}, { duration: 1.4 }); // hold before release
  });
});
