"use client";

import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { inOrder } from "@/components/motion/queue";

/*
 * How some home sections take over from the one above, each its own shape so
 * the page does not just slide up, and only where it suits the section:
 * - Brand Values starts as a rounded card narrower than the screen and widens to the edges;
 * - Brands & Materials rises with its top edge at the slant of the SAJIWA frames,
 *   levelling as it arrives.
 * Each is the section's clip-path, scrubbed while its top travels up the screen,
 * done before the section reaches the top. Whatever the clip leaves open shows
 * what is behind the section: the page's white, the colour of the section above.
 */
const SHAPES: { id: string; from: string; to: string }[] = [
  { id: "Values", from: "inset(0% 7vw 0% 7vw round 2.5rem)", to: "inset(0% 0vw 0% 0vw round 0rem)" },
  { id: "MaterialOptions", from: "polygon(0% 38%, 100% 10%, 100% 100%, 0% 100%)", to: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
];

/** Rendered after the last section, so its setup is queued after theirs (positions below the pinned Walkthrough count its pin). */
export function HomeTransitions() {
  useGSAP((context) => {
    if (prefersReducedMotion()) return;
    return inOrder(() =>
      context.add(() => {
        for (const { id, from, to } of SHAPES) {
          const section = document.getElementById(id);
          if (!section) continue;
          gsap.fromTo(
            section,
            { clipPath: from },
            {
              clipPath: to,
              ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "top 12%", scrub: 0.6 },
              // fully open: drop the clip, so the section (and the map's canvas) is not drawn through a mask any more
              onComplete: () => void (section.style.clipPath = "none"),
            },
          );
        }
      }),
    );
  });
  return null;
}
