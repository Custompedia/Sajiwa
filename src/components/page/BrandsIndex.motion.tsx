"use client";

import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { inkIn, kickerIn, linesIn, settleIn } from "./About.kit";

/**
 * Desktop: the row crossing the middle of the screen, or the one under the
 * pointer or focus, becomes the active brand: its name comes to full cream
 * and the sticky frame crossfades to its photo (CSS transitions on
 * `data-on`, so this also runs, instantly, with reduced motion). Entrance:
 * kicker, heading by lines, the statement inks in with the scroll, the
 * frame rises in, each row's name rises and its details follow.
 */
export const BrandsIndexMotion = scoped((root) => {
  const rows = gsap.utils.toArray<HTMLElement>(".bi-row", root);
  const marked = gsap.utils.toArray<HTMLElement>(".bi-row, .bi-img, .bi-cap", root);
  const activate = (i: number) => marked.forEach((el) => el.toggleAttribute("data-on", Number(el.dataset.i) === i));

  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px)", () => {
    const off = rows.map((row) => {
      const enter = () => activate(Number(row.dataset.i));
      ScrollTrigger.create({ trigger: row, start: "top 55%", end: "bottom 55%", onToggle: (st) => st.isActive && enter() });
      row.addEventListener("pointerenter", enter);
      row.addEventListener("focusin", enter);
      return () => {
        row.removeEventListener("pointerenter", enter);
        row.removeEventListener("focusin", enter);
      };
    });
    return () => off.forEach((f) => f());
  });

  if (!prefersReducedMotion()) {
    kickerIn(root);
    linesIn(root.querySelector(".bi-title"), { delay: 0.3 });
    inkIn(root.querySelector(".bi-statement"));
    const stage = root.querySelector(".bi-stage");
    gsap.from(stage, { opacity: 0, y: "2rem", duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: stage, start: "top 85%" } });
    gsap.utils.toArray<HTMLElement>(".bi-group", root).forEach((g) =>
      gsap.from(g, { opacity: 0, x: "-0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: g, start: "top 88%" } }),
    );
    rows.forEach((row) => {
      const start = "top 85%";
      linesIn(row.querySelector(".bi-name"), { trigger: row, start });
      settleIn(gsap.utils.toArray<HTMLElement>(".bi-photo", row), { trigger: row, start });
      gsap.from(row.querySelectorAll(".bi-fade"), { opacity: 0, y: "0.75rem", duration: 0.8, stagger: 0.1, delay: 0.25, ease: "power2.out", scrollTrigger: { trigger: row, start } });
    });
  }
  return () => mm.revert();
});
