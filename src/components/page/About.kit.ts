import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { gsap, SplitText } from "@/lib/gsap";
import { FRAME_BIG, FRAME_SMALL, FRAME_WIDE } from "./About.frames";

/*
 * The About page's own motion vocabulary (the home page's signature effects
 * stay on the home page): headings rise line by line out of a mask, long
 * statements ink in word by word with the scroll, photos settle into their
 * frames, and each chapter's kicker slides in first.
 * Only About uses these plugins, so they are registered here.
 */
gsap.registerPlugin(CustomEase, DrawSVGPlugin);

/** Reading curve after Mutina's reveals: a slow start and a long, soft landing. */
export const READ = CustomEase.create("sajiwa-read", "0.32,0,0.29,0.99");

type When = { trigger?: Element; start?: string; delay?: number };

/** The kicker slides in ahead of its chapter. */
export function kickerIn(root: HTMLElement, { trigger, start = "top 85%" }: When = {}) {
  root.querySelectorAll<HTMLElement>(".ab-kicker").forEach((kicker) =>
    gsap.from(kicker, { opacity: 0, x: "-0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: trigger ?? kicker, start } }),
  );
}

/** Lines rise out of their own mask, 120 ms apart. Re-split when the width or the fonts change. */
export function linesIn(targets: Element | Element[] | null, { trigger, start = "top 88%", delay = 0 }: When = {}) {
  if (!targets || (Array.isArray(targets) && !targets.length)) return;
  SplitText.create(targets, {
    type: "lines",
    mask: "lines",
    linesClass: "ab-line",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1,
        stagger: 0.12,
        delay,
        ease: READ,
        scrollTrigger: { trigger: trigger ?? (Array.isArray(targets) ? targets[0] : targets), start },
      }),
  });
}

/** A statement whose words go from faded to full ink as it scrolls through the screen. */
export function inkIn(el: Element | null) {
  if (!el) return;
  const { words } = SplitText.create(el, { type: "words" });
  gsap.fromTo(
    words,
    { opacity: 0.2 },
    { opacity: 1, duration: 0.3, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 50%", scrub: true } },
  );
}

/** Photos fade in and settle from 1.1 to 1 inside their (static) frames, one after another. */
export function settleIn(imgs: Element[], { trigger, start = "top 80%", delay = 0, stagger = 0.6 }: When & { stagger?: number } = {}) {
  if (!imgs.length) return;
  gsap.fromTo(
    imgs,
    { opacity: 0, scale: 1.1 },
    { opacity: 1, scale: 1, duration: 1.6, stagger, delay, ease: "power2.out", scrollTrigger: { trigger: trigger ?? imgs[0], start } },
  );
}

/** Frames drift at different speeds (rem per data-depth unit) while their section scrolls past. */
export function drift(frames: HTMLElement[], trigger: Element) {
  frames.forEach((f) => {
    const d = Number(f.dataset.depth ?? 0);
    if (!d) return;
    gsap.fromTo(f, { y: `${-d}rem` }, { y: `${d}rem`, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true } });
  });
}

const SHAPES = { big: FRAME_BIG, small: FRAME_SMALL, wide: FRAME_WIDE };

/**
 * Frames marked data-lean="big|small|wide" tilt from their resting shape (a) to
 * their leaning one (b) while they cross the screen, so a framed photo keeps
 * moving after it has settled.
 */
export function lean(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-lean]").forEach((f) => {
    const shape = SHAPES[f.dataset.lean as keyof typeof SHAPES];
    gsap.fromTo(f, { clipPath: shape.a }, { clipPath: shape.b, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
  });
}
