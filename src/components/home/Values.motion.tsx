"use client";

import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const ValuesMotion = scoped((root) => {
  const huge = SplitText.create(".roots-huge", { type: "chars" });
  const statement = SplitText.create(".roots-statement", { type: "words" });
  const trig = { trigger: ".roots-stage", start: "top 65%" };

  gsap.from(huge.chars, { x: "100vw", stagger: 0.1, duration: 1.7, ease: "power2.inOut", scrollTrigger: trig });
  gsap.fromTo(
    ".roots-mask",
    { "--mask": "0%" },
    {
      "--mask": (_: number, el: HTMLElement) => el.dataset.size ?? "100%",
      // one photo after another, each well under way before the next starts
      stagger: 0.45, duration: 1.5, delay: 1.2, ease: "power2.inOut", scrollTrigger: trig,
    },
  );
  gsap.from(".roots-mask img", { scale: 1.25, stagger: 0.45, duration: 2, delay: 1.2, ease: "power2.out", scrollTrigger: trig });
  gsap.from(statement.words, {
    opacity: 0, y: "1.5rem", stagger: 0.035, duration: 0.8, ease: "power2.out",
    scrollTrigger: { trigger: ".roots-statement", start: "top 90%" },
  });
  gsap.from(".roots-cta, .roots-item", {
    opacity: 0, y: "1rem", stagger: 0.07, duration: 0.7, ease: "power2.out",
    scrollTrigger: { trigger: ".roots-list", start: "top 92%" },
  });
  gsap.fromTo(".roots-kicker", { y: "-3rem" }, { y: "3rem", ease: "none", scrollTrigger: { trigger: ".roots-stage", scrub: true } });

  /*
   * Layered mouse parallax (reference strengths 0.09 / 0.06 / 0.035, set per
   * layer with data-parallax). While the stage is far off screen the pointer
   * position is only remembered; the layers move again shortly before the
   * stage scrolls into view, so nothing is animated where it cannot be seen.
   */
  if (prefersReducedMotion() || window.matchMedia("(hover: none)").matches) return;
  const stage = root.querySelector(".roots-stage");
  const layers = gsap.utils.toArray<HTMLElement>("[data-parallax]", root).map((el) => ({
    x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
    y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
    s: Number(el.dataset.parallax),
  }));
  if (!stage || !layers.length) return;

  let near = false;
  let pending = false;
  let dx = 0;
  let dy = 0;
  const apply = () => {
    pending = false;
    layers.forEach((l) => {
      l.x(dx * l.s);
      l.y(dy * l.s);
    });
  };
  const move = (e: MouseEvent) => {
    const nx = e.clientX - window.innerWidth / 2;
    const ny = e.clientY - window.innerHeight / 2;
    if (nx === dx && ny === dy) return; // browsers re-send the same position while the page scrolls
    dx = nx;
    dy = ny;
    if (near) apply();
    else pending = true;
  };
  const io = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      if (near && pending) apply();
    },
    { rootMargin: "100% 0px" },
  );
  io.observe(stage);
  window.addEventListener("mousemove", move, { passive: true });
  return () => {
    io.disconnect();
    window.removeEventListener("mousemove", move);
  };
});
