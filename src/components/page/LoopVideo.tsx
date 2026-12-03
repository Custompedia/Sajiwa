"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { pickSource } from "@/components/ui/video";
import type { Loop } from "@/lib/projects";

type Props = {
  loop: Loop;
  /**
   * view: plays while on screen, with a pause button (the loop runs longer than five seconds).
   * hover: plays only while the pointer is over its card (`.group`), on devices with a fine pointer.
   */
  trigger: "view" | "hover";
  /** Pause / play button labels (`view` only). */
  labels?: { pause: string; play: string };
  className?: string;
};

/**
 * A short silent loop of a project (its cover, or a card's preview). Nothing
 * downloads until it is needed: the phone or desktop encoding is chosen and
 * loaded the first time it plays. It pauses off screen (and so when Next.js
 * hides the page), and under reduced motion it stays on its poster.
 */
export function LoopVideo({ loop, trigger, labels, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [motion, setMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const held = useRef(false);

  useEffect(() => {
    const v = ref.current!;
    if (prefersReducedMotion()) return;
    v.muted = true;
    const play = () => {
      if (!v.src) v.src = pickSource(v, window.matchMedia("(max-width: 767px)").matches ? loop.mobile : loop.desktop);
      v.play().catch(() => {});
    };

    if (trigger === "hover") {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const card = v.closest<HTMLElement>(".group") ?? v.parentElement!;
      // fade in once frames arrive (there is no poster to show before), out when the pointer leaves
      const show = () => card.matches(":hover") && (v.dataset.on = "");
      const leave = () => {
        v.pause();
        delete v.dataset.on;
      };
      card.addEventListener("pointerenter", play);
      card.addEventListener("pointerleave", leave);
      v.addEventListener("playing", show);
      return () => {
        card.removeEventListener("pointerenter", play);
        card.removeEventListener("pointerleave", leave);
        v.removeEventListener("playing", show);
      };
    }

    // the pause button appears once the loop is actually moving
    const moving = () => setMotion(true);
    v.addEventListener("playing", moving, { once: true });
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !held.current ? play() : v.pause()), { threshold: 0.2 });
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("playing", moving);
    };
  }, [loop, trigger]);

  const toggle = () => {
    const v = ref.current!;
    held.current = !held.current;
    setPaused(held.current);
    if (held.current) v.pause();
    else v.play().catch(() => {});
  };

  return (
    <>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        // the card preview has its card's photo under it, so only the cover loads a poster
        poster={trigger === "view" ? loop.poster : undefined}
        aria-hidden
        className={`h-full w-full object-cover ${trigger === "hover" ? "absolute inset-0 opacity-0 transition-opacity duration-700 ease-(--ease-sajiwa) data-[on]:opacity-100" : ""} ${className}`}
      />
      {trigger === "view" && motion && labels && (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? labels.play : labels.pause}
          className="absolute bottom-4 left-4 z-1 grid size-11 cursor-pointer place-items-center rounded-full border border-cream/30 bg-charcoal/45 text-cream backdrop-blur-md transition-colors duration-500 hover:bg-cream hover:text-ink focus-visible:outline-cream"
        >
          {paused ? (
            <svg viewBox="0 0 12 14" className="ml-0.5 h-3.5 w-3" aria-hidden>
              <path d="M1 1.2v11.6L11 7z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 14" className="h-3.5 w-3" aria-hidden>
              <path d="M2 1v12M10 1v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      )}
    </>
  );
}
