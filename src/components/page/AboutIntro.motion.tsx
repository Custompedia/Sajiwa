"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ } from "./About.kit";

/**
 * The title's words rise out of their masks one after another and the text
 * under it rises line by line. Under the hairline the name's two halves
 * come together from either side, and the curved A and the logogram draw
 * their outline before they fill.
 */
export const AboutIntroMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const all = <T extends Element = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector, root);

  kickerIn(root);
  const title = root.querySelector(".in-title")!;
  gsap.from(all(".in-word"), { yPercent: 110, duration: 1.1, stagger: 0.07, ease: READ, scrollTrigger: { trigger: title, start: "top 85%" } });

  all(".in-lines").forEach((el, i) => linesIn(el, { delay: 0.15 * (i + 1), start: "top 90%" }));

  const [sa, jiwa] = all(".in-part");
  gsap
    .timeline({ scrollTrigger: { trigger: sa, start: "top 85%" } })
    .from(sa, { opacity: 0, x: "-0.6em", duration: 1.2, ease: READ })
    .from(jiwa, { opacity: 0, x: "0.6em", duration: 1.2, ease: READ }, 0);

  all<SVGSVGElement>(".in-draw").forEach((svg) => {
    const paths = Array.from(svg.querySelectorAll("path"));
    gsap.set(paths, { fillOpacity: 0 });
    gsap
      .timeline({ scrollTrigger: { trigger: svg, start: "top 85%" } })
      .from(paths, { drawSVG: 0, duration: 1.4, stagger: 0.25, ease: "power2.inOut" })
      .to(paths, { fillOpacity: 1, duration: 0.9, stagger: 0.1, ease: "power1.inOut" }, ">-0.5");
  });

  all(".in-rise").forEach((el) =>
    gsap.from(el, { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" } }),
  );
});
