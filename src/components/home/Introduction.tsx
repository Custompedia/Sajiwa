"use client";

import { useRef } from "react";
import { PillButton } from "@/components/ui/PillButton";
import { gsap, useGSAP, SplitText, textHidden, textShown } from "@/lib/gsap";
import { LogogramOutline } from "@/components/brand/Logo";

type Props = {
  lang: string;
  t: {
    kicker: string;
    heading1: string;
    heading2: string;
    heading3: string;
    paragraph: string;
    cta: string;
  };
};

/*
 * Frame shapes: slanted, architectural quadrilaterals echoing the logogram's
 * stacked diagonals. Same point count so MorphSVG interpolates cleanly.
 */
const FRAME1 = {
  a: "M90 0 L600 70 L600 800 L0 735 Z",
  b: "M0 130 L600 0 L540 800 L0 690 Z",
  c: "M160 40 L600 0 L600 760 L0 800 Z",
};
const FRAME2 = {
  a: "M0 90 L560 0 L520 560 L40 495 Z",
  b: "M70 0 L560 70 L560 470 L0 560 Z",
  c: "M0 0 L490 50 L560 560 L0 520 Z",
};

/** Same media query as the `stack:` variant in globals.css. */
const STACK_QUERY = "(max-width: 1023.98px), (max-width: 1279.98px) and (orientation: portrait)";
const DESKTOP_QUERY = "(min-width: 1024px) and (orientation: landscape), (min-width: 1280px)";

/**
 * Port of the reference "Introduction": a 900vh pinned story with three
 * screens, two photo frames whose clip paths morph on scroll, and a
 * 01/02/03 progress indicator.
 */
export function Introduction({ lang, t }: Props) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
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
    },
    { scope },
  );

  return (
    <section ref={scope} id="Introduction" className="relative">
      <div className="intro-scroller relative h-[900vh] stack:h-[600vh] phone:h-[460vh]">
        <div className="sticky top-0 isolate flex h-svh w-full items-center overflow-clip bg-charcoal text-cream">
          {/* "curtain": light through louvers + leaf shadows, like the reference's leaf layer */}
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative texture */}
          <img decoding="async"
            src="/home/intro/curtain-baked.webp"
            alt=""
            aria-hidden
            className="intro-curtain pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover will-change-transform"
          />
          <LogogramOutline className="pointer-events-none absolute -right-[12%] -bottom-[18%] w-[80vw] text-cream opacity-[0.04] stack:-right-[30%] stack:-bottom-[6%] stack:w-[120vw]" />

          {/* Morphing photo frames */}
          <div className="morph-wrapper absolute inset-0">
            <div className="frame1 absolute top-[11%] right-[9%] h-[34rem] w-[25rem] max-xl:h-[26rem] max-xl:w-[19rem] stack:top-auto stack:right-[7vw] stack:bottom-[12svh] stack:aspect-[3/4] stack:h-auto stack:w-[min(46vw,34svh)] phone:right-[5vw] phone:bottom-[11svh] phone:w-[min(60vw,36svh)]">
              <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                <defs>
                  <clipPath id="frame1Clip" clipPathUnits="userSpaceOnUse">
                    <path d={FRAME1.a} />
                  </clipPath>
                </defs>
                <image href="/home/intro/louver-stair.webp" width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame1Clip)" />
                <image className="frame1-b" href="/home/intro/stone-door.webp" width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame1Clip)" opacity="0" />
              </svg>
            </div>
            <div className="frame2 absolute right-[31%] bottom-[10%] h-[21rem] w-[21rem] max-xl:h-[16rem] max-xl:w-[16rem] stack:right-auto stack:bottom-[calc(12svh+min(46vw,34svh)*0.62)] stack:left-[9vw] stack:aspect-square stack:h-auto stack:w-[min(30vw,22svh)] phone:bottom-[calc(11svh+min(60vw,36svh)*0.7)] phone:left-[5vw] phone:w-[min(36vw,22svh)]">
              <svg viewBox="0 0 560 560" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                <defs>
                  <clipPath id="frame2Clip" clipPathUnits="userSpaceOnUse">
                    <path d={FRAME2.a} />
                  </clipPath>
                </defs>
                <image href="/home/intro/terrazzo-floor.webp" width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame2Clip)" />
                <image className="frame2-b" href="/home/intro/facade-sign.webp" width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame2Clip)" opacity="0" />
              </svg>
            </div>
          </div>

          {/* Screen 1 */}
          <div className="intro-screen intro-screen-1 absolute inset-0">
            <div className="wrapper flex h-full flex-col justify-center stack:justify-start stack:pt-36 phone:pt-28">
              <p className="intro-kicker kicker mb-6 text-taupe-light">{t.kicker}</p>
              <h2 className="intro-h1 heading-2 w-5/12 max-xl:w-1/2 stack:w-full stack:max-w-[36rem]">{t.heading1}</h2>
            </div>
          </div>

          {/* Screen 2 */}
          <div className="intro-screen intro-screen-2 absolute inset-0">
            <div className="wrapper flex h-full items-end pb-40 stack:items-start stack:pt-36 stack:pb-0 phone:pt-28">
              <h2 className="intro-h2 heading-2 w-5/12 max-xl:w-1/2 stack:w-full stack:max-w-[36rem]">{t.heading2}</h2>
            </div>
          </div>

          {/* Screen 3 */}
          <div className="intro-screen intro-screen-3 absolute inset-0 pt-24 pb-32 stack:pt-36 phone:pt-24">
            <div className="wrapper flex flex-col">
              <h2 className="intro-h3 hero w-full uppercase">{t.heading3}</h2>
              <div className="w-1/2 pt-8 max-xl:w-7/12 stack:w-9/12 phone:w-full phone:pt-6">
                <p className="intro-p paragraph w-3/4 text-cream/85 phone:w-full">{t.paragraph}</p>
                <span className="intro-cta mt-7 inline-block">
                  <PillButton href={`/${lang}/about`} tone="light">
                    {t.cta}
                  </PillButton>
                </span>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="absolute bottom-14 left-20 flex items-center gap-5 max-xl:left-12 stack:bottom-9 phone:left-5 phone:gap-4">
            <div className="relative h-px w-70 bg-cream/25 stack:w-48 phone:w-24">
              <div className="progress-fill absolute top-0 left-0 h-full w-full origin-left scale-x-0 bg-cream" />
            </div>
            <div className="small relative h-[1em] w-[2ch] leading-none text-cream/80">
              <span className="progress-num-1 absolute inset-0">01</span>
              <span className="progress-num-2 absolute inset-0">02</span>
              <span className="progress-num-3 absolute inset-0">03</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
