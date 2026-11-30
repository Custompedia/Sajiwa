"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, MorphSVGPlugin, DrawSVGPlugin, useGSAP);

/** Shared motion presets, copied from the reference site's timings. */
export const reveal = {
  /** Horizontal clip-wipe used on full-bleed sections. */
  wipe: { duration: 1.7, ease: "power2.inOut" },
  /** Vertical clip reveal used on image + content pairs. */
  rise: { duration: 1.2, ease: "power2.inOut" },
};

/** Hidden state for SplitText words/chars that blur in. */
export const textHidden = { opacity: 0, y: "2rem" };
export const textShown = { opacity: 1, y: 0 };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, MorphSVGPlugin, DrawSVGPlugin, useGSAP };
