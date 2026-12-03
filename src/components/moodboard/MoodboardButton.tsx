"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useMoodboard } from "@/lib/moodboard";
import { useStepAside } from "@/components/layout/useStepAside";
import { SaveIcon } from "./SaveIcon";

type Props = {
  lang: string;
  /** "My Moodboard", shown on hover from 1024px. */
  label: string;
  /** "My Moodboard, {n} saved": the accessible name. */
  countLabel: string;
};

/**
 * The way to the moodboard, floating on every page once something is saved:
 * a frosted dark glass circle (the narration player's material) with the
 * bookmark and the count. It rises in with a slight overshoot when the first
 * piece is saved, pulses on every save after that, and sinks away when the
 * moodboard is emptied; never shown on the moodboard itself. From 1024px it
 * sits in the bottom-right corner, clear of the Book a Visit tab at mid-right,
 * and opens to its name on hover or keyboard focus; below that it stands just
 * above the Book a Visit button and steps aside with it (useStepAside). The
 * server renders it hidden (the saved list lives in localStorage).
 */
export function MoodboardButton({ lang, label, countLabel }: Props) {
  const scope = useRef<HTMLAnchorElement>(null);
  const pathname = usePathname();
  const count = useMoodboard().slugs.length;
  const aside = useStepAside();
  const last = useRef(count);
  const shown = count > 0 && pathname !== `/${lang}/moodboard`;

  // a save after the first: the first one is announced by the entrance itself
  useGSAP(
    () => {
      const grew = last.current > 0 && count > last.current;
      last.current = count;
      if (!grew || prefersReducedMotion()) return;
      gsap.fromTo(".mf-badge", { scale: 1.7 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
      gsap.fromTo(".mf-ring", { scale: 1, opacity: 0.8 }, { scale: 1.7, opacity: 0, duration: 0.9, ease: "power2.out" });
    },
    { scope, dependencies: [count] },
  );

  return (
    <Link
      ref={scope}
      href={`/${lang}/moodboard`}
      aria-label={countLabel.replace("{n}", String(count))}
      inert={!shown}
      className={`group fixed z-700 flex items-center rounded-full border border-cream/30 bg-charcoal/50 text-cream shadow-[0_14px_34px_-14px_rgb(0_0_0/0.6)] backdrop-blur-xl backdrop-brightness-75 transition-[opacity,scale,translate,visibility,background-color] duration-700 ease-[cubic-bezier(0.34,1.45,0.64,1)] hover:bg-charcoal/75 focus-visible:outline-charcoal focus-visible:ring-6 focus-visible:ring-cream max-lg:right-[max(1rem,env(safe-area-inset-right))] max-lg:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.75rem)] max-md:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.5rem)] max-lg:[body:has(.listen-bar)_&]:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.25rem)] lg:right-6 lg:bottom-6 ${
        shown && !aside ? "" : "pointer-events-none invisible translate-y-4 scale-75 opacity-0"
      }`}
    >
      <span aria-hidden className="mf-ring pointer-events-none absolute inset-0 rounded-full border border-cream/70 opacity-0" />
      <span aria-hidden className="grid size-14 shrink-0 place-items-center max-md:size-13 max-md:[body:has(.listen-bar)_&]:size-14">
        <SaveIcon filled className="h-5 w-4" />
      </span>
      <span
        aria-hidden
        className="kicker max-w-0 overflow-hidden text-[0.6875rem] whitespace-nowrap transition-[max-width,padding] duration-500 ease-(--ease-sajiwa) group-hover:max-w-48 group-hover:pr-6 group-focus-visible:max-w-48 group-focus-visible:pr-6 max-lg:hidden"
      >
        {label}
      </span>
      <span
        aria-hidden
        className="mf-badge absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-terracotta px-1.5 text-[0.6875rem] leading-none font-semibold text-cream tabular-nums"
      >
        {count || ""}
      </span>
    </Link>
  );
}
