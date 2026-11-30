"use client";

import { useRef, useState, type Ref } from "react";
import { gsap, useGSAP, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";
import { LOGOGRAM } from "@/components/brand/paths";

/** One encoding of the intro video; `type` includes the codec so the browser can say if it plays it. */
type VideoSource = { src: string; type: string };

/** First source this browser can decode (best-compressed first, H.264 last as the universal fallback). */
function pickSource(video: HTMLVideoElement, sources: VideoSource[]) {
  return (sources.find((s) => video.canPlayType(s.type) !== "") ?? sources[sources.length - 1]).src;
}

type HeroProps = {
  /** Desktop intro video (sketch → white model → real facade), 16:9, in order of preference. */
  src: VideoSource[];
  /** Portrait version for screens ≤ 600px, in order of preference. */
  mobileSrc?: VideoSource[];
  /** Final frame of the video (reduced motion / autoplay blocked). */
  poster: string;
  mobilePoster?: string;
  /** Big title revealed when the video ends. */
  title: string;
};

/**
 * Port of the reference hero, 1:1 in rhythm:
 * 1. Full-screen loader, fake 0→100% counter (2 s, power1.inOut), scrolling locked.
 * 2. Loader fades out (0.5 s, power2.out), the video plays once, scrolling resumes.
 * 3. When the video ends, the big serif title fades up letter by letter
 *    (chars y 2rem→0, 0.9 s, stagger 0.05, power2.out; wrapper 0.8 s).
 * A refresh always replays the intro from the top of the page.
 */
export function Hero({ src, mobileSrc, poster, mobilePoster, title }: HeroProps) {
  const scope = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleWrap = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [loading, setLoading] = useState(true);
  const loaderMark = useRef<SVGSVGElement>(null);
  const loaderPercent = useRef<HTMLParagraphElement>(null);
  const lenis = useLenis();
  const revealRef = useRef<() => void>(() => {});

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(scope);
      const split = SplitText.create(titleRef.current, { type: "chars" });
      gsap.set(split.chars, { opacity: 0, y: "2rem" });

      const revealTitle = contextSafe!(() => {
        // Letter by letter. "SAJIWA" has 6 letters vs the reference's 14, so the
        // stagger is longer (0.12 s) to give the same overall reveal length.
        gsap
          .timeline()
          .set(titleWrap.current, { opacity: 1 }, 0)
          .to(split.chars, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power2.out" }, 0)
          .to(q(".hero-shade"), { opacity: 1, duration: 1.2 }, 0);
      });
      revealRef.current = revealTitle;

      // A refresh replays the intro from the top (unless the URL targets a #section).
      if (!window.location.hash) {
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        window.scrollTo(0, 0);
        lenis.current?.scrollTo(0, { immediate: true });
      }

      const isMobile = window.matchMedia("(max-width: 600px)").matches;
      const video = videoRef.current;
      const finalFrame = isMobile && mobilePoster ? mobilePoster : poster;

      if (prefersReducedMotion()) {
        if (video) video.poster = finalFrame;
        setLoading(false);
        gsap.set([titleWrap.current, split.chars, q(".hero-shade")], { opacity: 1, y: 0 });
        return;
      }

      lenis.current?.stop();
      if (video) {
        video.src = pickSource(video, mobileSrc && isMobile ? mobileSrc : src);
        video.load();
      }

      // The counter writes straight to the DOM (bar clips + percentage): 120 frames
      // of React re-renders would compete with the rest of the page hydrating.
      const bars = Array.from(loaderMark.current?.querySelectorAll("clipPath rect") ?? []);
      const showProgress = (progress: number) => {
        bars.forEach((rect, i) => rect.setAttribute("width", String(MARK.w * barFill(progress, i))));
        if (loaderPercent.current) loaderPercent.current.textContent = `${Math.round(progress)}%`;
      };

      const counter = { value: 0 };
      gsap.to(counter, {
        value: 100,
        duration: 2,
        ease: "power1.inOut",
        onUpdate: () => showProgress(counter.value),
        onComplete: () => {
          showProgress(100);
          gsap.to(q(".loader"), {
            opacity: 0,
            duration: 0.5,
            ease: "power2.out",
            onComplete: () => {
              setLoading(false);
              lenis.current?.start();
              video?.play().catch(() => {
                // Autoplay blocked: show the final frame and finish the intro.
                video.poster = finalFrame;
                revealTitle();
              });
            },
          });
        },
      });
    },
    { scope },
  );

  return (
    <div ref={scope} className="relative h-svh overflow-hidden bg-cream">
      {/* No poster on purpose: the film starts on blank cream paper, like the reference.
          Anchored low so the building's base never gets cropped on wide screens. */}
      <video
        ref={videoRef}
        muted
        playsInline
        preload="none"
        onEnded={() => revealRef.current()}
        className="block h-full w-full object-cover object-[50%_58%]"
      />

      <div className="hero-shade pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-charcoal/45 to-transparent opacity-0" />

      {loading && (
        <div className="loader fixed inset-0 z-1000 flex flex-col items-center justify-center gap-8 bg-cream text-terracotta">
          <LoaderMark ref={loaderMark} />
          <p ref={loaderPercent} className="font-heading text-[1.75rem] leading-none tabular-nums text-taupe-dark">
            0%
          </p>
        </div>
      )}

      <div
        ref={titleWrap}
        className="absolute inset-0 flex items-end justify-center py-20 opacity-0 max-md:pt-10 max-md:pb-20"
      >
        <h1
          ref={titleRef}
          className="text-center font-heading leading-none font-light tracking-[0.02em] text-cream uppercase text-[10.5vw] max-md:text-[17vw]"
        >
          {title}
        </h1>
      </div>
    </div>
  );
}

const MARK = (() => {
  const [x, y, w, h] = LOGOGRAM.viewBox.split(" ").map(Number);
  return { x, y, w, h, bars: LOGOGRAM.paths.length };
})();

/** How far bar `i` is filled (0..1) at `progress` %: bars fill one after another, bottom bar first. */
function barFill(progress: number, i: number) {
  // paths are ordered top → bottom; fill the bottom bar first
  const order = MARK.bars - 1 - i;
  const t = Math.min(1, Math.max(0, (progress / 100) * MARK.bars - order));
  return t * t * (3 - 2 * t);
}

/**
 * Loader mark: the logogram drawn as a fine outline, its four stacked bars
 * filling with colour one after another (bottom bar first), each sweeping
 * along its slant, in step with the percentage. Rendered once at 0%; the
 * hero's counter then sets the clip widths directly (see showProgress).
 */
function LoaderMark({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox={LOGOGRAM.viewBox} className="h-24 w-auto overflow-visible" aria-label="Loading Sajiwa">
      <defs>
        {LOGOGRAM.paths.map((_, i) => (
          <clipPath key={i} id={`ld-${i}`}>
            <rect x={MARK.x} y={MARK.y} width={0} height={MARK.h} />
          </clipPath>
        ))}
      </defs>
      {LOGOGRAM.paths.map((d, i) => (
        <path key={`o${i}`} d={d} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={0.6} />
      ))}
      {LOGOGRAM.paths.map((d, i) => (
        <path key={`f${i}`} d={d} fill="currentColor" clipPath={`url(#ld-${i})`} />
      ))}
    </svg>
  );
}
