"use client";

import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { whenPhotoReady } from "@/components/motion/photoReady";

// First thing on the page: set up in the same commit, so the title never paints un-split.
export const PageHeroMotion = scoped(
  (root) => {
    const split = SplitText.create(".ph-title", { type: "words, chars" });
    gsap.set(".ph-content", { autoAlpha: 1 });

    if (prefersReducedMotion()) return;

    const intro = gsap
      .timeline({ paused: true })
      .fromTo(".ph-image", { scale: 1.1, opacity: 0.6 }, { scale: 1, opacity: 1, duration: 3.2, ease: "power2.out" }, 0)
      .from(".ph-kicker", { opacity: 0, y: "1rem", duration: 0.8, ease: "power2.out" }, 0.3)
      .from(split.chars, { opacity: 0, y: "2rem", duration: 0.9, stagger: 0.05, ease: "power2.out" }, 0.4)
      .from(".ph-fade", { opacity: 0, y: "1.5rem", duration: 0.9, stagger: 0.12, ease: "power2.out" }, 0.9);

    /*
     * Slow parallax as the hero scrolls away. The photo gets a layer of its own
     * only while it moves: moved by fractions of a pixel it is otherwise
     * repainted on every frame, and at rest without a layer the title over it
     * keeps its sharper (subpixel) text rendering.
     */
    const media = root.querySelector<HTMLElement>(".ph-media")!;
    gsap.to(media, {
      yPercent: 18,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true, onUpdate: () => (media.style.willChange = "transform") },
    });
    const rest = () => (media.style.willChange = "");
    ScrollTrigger.addEventListener("scrollEnd", rest);

    // the photo and the title arrive together, also when the photo takes a moment to download
    const cancel = whenPhotoReady(root.querySelector<HTMLImageElement>(".ph-image"), () => intro.play());
    return () => {
      cancel();
      ScrollTrigger.removeEventListener("scrollEnd", rest);
    };
  },
  { immediate: true },
);
