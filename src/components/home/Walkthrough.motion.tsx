"use client";

import { gsap, SplitText } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";

export const WalkthroughMotion = scoped((root) => {
  const strip = root.querySelector<HTMLElement>(".walk-strip");
  if (!strip) return;
  const overflow = () => Math.max(0, strip.scrollWidth - window.innerWidth);
  // Desktop scrubs 2× the overflow like the reference; touch screens get a
  // shorter pin so the reel doesn't outstay its welcome.
  const pinLength = () => (window.matchMedia("(max-width: 1023px)").matches ? 1.15 : 2) * overflow();
  const heading = SplitText.create(".walk-heading", { type: "words, chars" });

  gsap.set(heading.chars, { opacity: 0, y: "15%" });
  gsap.to(heading.chars, {
    opacity: 1,
    y: "0%",
    duration: 0.6,
    stagger: 0.04,
    ease: "power1.out",
    scrollTrigger: { trigger: ".trigger", start: "top 80%" },
  });
  // scaleX from the right edge: the same wipe as shrinking the width, without a layout per frame
  gsap.to(".walk-cover", {
    scaleX: 0,
    duration: 1,
    ease: "power1.inOut",
    scrollTrigger: { trigger: ".trigger", start: "top 70%" },
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: ".trigger",
      start: "top top",
      end: () => `+=${pinLength()}`,
      scrub: true,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(".walk-strip", { x: 0 }, { x: () => -overflow(), ease: "power1.inOut", duration: 1 }, 0)
    .to(".drift-1", { xPercent: -40, ease: "power1.inOut", duration: 1 }, 0)
    .to(".drift-2", { xPercent: -80, ease: "power1.inOut", duration: 1 }, 0)
    .to(".drift-3", { xPercent: -120, ease: "power1.inOut", duration: 1 }, 0)
    .to(heading.chars, { opacity: 0, scale: 0.85, y: "-10%", stagger: 0.02, ease: "power1.inOut", duration: 0.4 }, 0.3);

  // No refresh on image load: every stop's box is sized by CSS (height + aspect
  // ratio), so the strip width, and with it the pin length, never changes.
});
