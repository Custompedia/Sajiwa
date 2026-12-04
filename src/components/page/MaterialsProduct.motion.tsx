"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { whenPhotoReady } from "@/components/motion/photoReady";
import { isClientNavigation } from "@/components/providers/SmoothScroll";
import { linesIn, READ } from "./About.kit";

/*
 * The product page speaks the About page's motion: lines rise out of their
 * masks on the "sajiwa-read" curve, photos settle into their frames.
 */

/**
 * Opened from a link, the cover arrives: the title rises line by line, the
 * photo frame fades up and its photo settles from 1.12. Opened from an NFC tag
 * or QR code (a fresh page load) it stays exactly as the server painted it,
 * readable at once, rather than hiding text the guest may already be reading.
 */
export const ProductCoverMotion = scoped(
  (root) => {
    if (prefersReducedMotion() || !isClientNavigation()) return;
    // "top bottom": the whole cover plays at once, wherever it sits on the screen
    linesIn(root.querySelector(".pv-title"), { start: "top bottom", delay: 0.1 });
    const photo = root.querySelector<HTMLImageElement>(".pg-img");
    const arrive = [gsap.from(".pv-frame", { opacity: 0, y: "2rem", duration: 1.2, delay: 0.35, ease: READ, paused: true })];
    if (photo) arrive.push(gsap.fromTo(photo, { scale: 1.12 }, { scale: 1, duration: 2.2, delay: 0.35, ease: "power2.out", paused: true }));
    // the frame opens once its photo is there, not on an empty frame
    return whenPhotoReady(photo, () => arrive.forEach((tween) => tween.play()));
  },
  { immediate: true },
);

/** The description and the story rise line by line as they come into view; the specification rows fade in after. */
export const ProductStoryMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  linesIn(root.querySelector(".ps-lede"));
  gsap.utils.toArray<HTMLElement>(".ps-body", root).forEach((p) => linesIn(p, { start: "top 92%" }));
  const rows = gsap.utils.toArray<HTMLElement>(".ps-row", root);
  if (rows.length) gsap.from(rows, { opacity: 0, duration: 0.9, stagger: 0.08, ease: "power2.out", scrollTrigger: { trigger: rows[0], start: "top 90%" } });
});
