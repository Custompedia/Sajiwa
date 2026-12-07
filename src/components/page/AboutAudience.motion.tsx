"use client";

import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { kickerIn, linesIn, READ, settleIn } from "./About.kit";

const arrive = { opacity: 0, y: "1.25rem", duration: 1, ease: READ };
const draw = { scaleX: 0, duration: 1.2, ease: READ };

/**
 * The title rises line by line and the audiences arrive under their drawn
 * hairlines. From 1280px one audience is in focus at a time: the last row to
 * cross 55% of the screen, or the one under the mouse or keyboard focus while there
 * is one. Focus is only a data-state attribute on the rows and data-on on the
 * frame's photos; the markup's CSS transitions do the rest.
 */
export const AboutAudienceMotion = scoped((root) => {
  if (prefersReducedMotion()) return;
  const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

  kickerIn(root);
  linesIn(root.querySelector(".aa-title"), { delay: 0.15 });
  linesIn(root.querySelector(".aa-intro"), { delay: 0.3, start: "top 90%" });

  const list = root.querySelector<HTMLElement>(".aa-list")!;
  const rows = all(".aa-row");
  const rules = all(".aa-rule");
  const photos = all(".aa-photo");
  const count = root.querySelector(".aa-count")!;

  const mm = gsap.matchMedia();
  mm.add("(min-width: 1280px)", () => {
    const at = { scrollTrigger: { trigger: list, start: "top 85%" }, stagger: 0.08 };
    gsap.from(rows, { ...arrive, ...at });
    gsap.from(rules, { ...draw, ...at });
    settleIn(all(".aa-frame"), { trigger: list, start: "top 85%" });

    let scrolled = 0;
    let pointed = -1;
    const show = () => {
      const k = pointed < 0 ? scrolled : pointed;
      rows.forEach((row, i) => (row.dataset.state = i === k ? "on" : "off"));
      photos.forEach((photo, i) => photo.toggleAttribute("data-on", i === k));
      count.textContent = String(k + 1).padStart(2, "0");
    };
    const rowOf = (target: EventTarget | null) => rows.indexOf((target as Element | null)?.closest<HTMLElement>(".aa-row") as HTMLElement);
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointed = rowOf(e.target);
      show();
    };
    const onFocus = (e: FocusEvent) => {
      pointed = rowOf(e.target);
      show();
    };
    const release = () => {
      pointed = -1;
      show();
    };

    // the last row whose top has passed 55% of the screen; jumps (anchor links, fast flings) land on the right one
    const pick = () => {
      const line = innerHeight * 0.55;
      const k = Math.max(0, rows.findLastIndex((row) => row.getBoundingClientRect().top <= line));
      if (k === scrolled) return;
      scrolled = k;
      show();
    };
    ScrollTrigger.create({ trigger: list, start: "top bottom", end: "bottom top", onUpdate: pick, onRefresh: pick });
    list.addEventListener("pointerover", onOver);
    list.addEventListener("pointerleave", release);
    list.addEventListener("focusin", onFocus);
    list.addEventListener("focusout", release);
    show();

    return () => {
      list.removeEventListener("pointerover", onOver);
      list.removeEventListener("pointerleave", release);
      list.removeEventListener("focusin", onFocus);
      list.removeEventListener("focusout", release);
      rows.forEach((row) => delete row.dataset.state);
      photos.forEach((photo, i) => photo.toggleAttribute("data-on", i === 0));
      count.textContent = "01";
    };
  });
  mm.add("(max-width: 1279.98px)", () => {
    rows.forEach((row, i) => {
      const at = { scrollTrigger: { trigger: row, start: "top 90%" } };
      gsap.from(row, { ...arrive, ...at });
      gsap.from(rules[i], { ...draw, ...at });
    });
  });
  return () => mm.revert();
});
