"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scoped } from "@/components/motion/scoped";
import { drift, inkIn, lean, linesIn, READ, settleIn } from "./About.kit";

/** Where the doorway starts: an inset window onto the room, the surface before it around. */
const DOOR_CLOSED = "inset(14% 10% 14% 10% round 1.5rem)";
const DOOR_OPEN = "inset(0% 0% 0% 0% round 0rem)";

/**
 * Per room: the opening photo widens from an inset window to full bleed as
 * it rises to the top of the screen, the view inside easing back from a
 * close-up, so you seem to step through a doorway; the room's number and
 * name rise in once it is open. The story inks in with the scroll and the
 * pieces rise one by one. Each layout moves in its own way: the frames
 * settle, lean and drift apart; the mosaic's photos settle as each arrives;
 * the slabs stand up one after another and drift at different speeds; the
 * panorama pans along the wall; the lounge's photos settle beside the story.
 * Scrubbed tweens are one per target.
 */
export const ShowroomRoomsMotion = scoped((root) => {
  if (prefersReducedMotion()) return;

  gsap.utils.toArray<HTMLElement>(".sr-room", root).forEach((room) => {
    const threshold = room.querySelector<HTMLElement>(".sr-threshold")!;
    const door = { trigger: threshold, start: "top bottom", end: "top top", scrub: true };
    gsap.fromTo(threshold.querySelector(".sr-door"), { clipPath: DOOR_CLOSED }, { clipPath: DOOR_OPEN, ease: "none", scrollTrigger: door });
    gsap.fromTo(threshold.querySelector(".sr-door-img"), { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: door });
    const named = { trigger: threshold, start: "top 30%" };
    gsap.from(threshold.querySelector(".sr-count"), { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: named });
    linesIn(threshold.querySelector(".sr-name"), { ...named, delay: 0.15 });

    const body = room.querySelector<HTMLElement>(".sr-body")!;
    inkIn(body.querySelector(".sr-story"));
    const pieces = body.querySelector(".sr-pieces");
    if (pieces) {
      gsap.from(pieces.firstElementChild, { opacity: 0, y: "0.75rem", duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: pieces, start: "top 88%" } });
      gsap.utils.toArray<HTMLElement>(".sr-piece", pieces).forEach((piece, i) =>
        gsap.from(piece, { opacity: 0, y: "1.25rem", duration: 1, delay: 0.15 + i * 0.08, ease: READ, scrollTrigger: { trigger: pieces, start: "top 88%" } }),
      );
    }

    // frames, mosaic, the bench and the lounge: each photo settles as it comes into view
    gsap.utils.toArray<HTMLElement>(".sr-shot", body).forEach((img) => settleIn([img], { trigger: img.parentElement!, start: "top 88%" }));

    const frames = body.querySelector(".sr-frames");
    if (frames) drift(gsap.utils.toArray<HTMLElement>(".sr-frame", frames), body);

    const slabs = body.querySelector(".sr-slabs");
    if (slabs) {
      gsap.utils.toArray<HTMLElement>(".sr-slab", slabs).forEach((slab, i) => {
        const scrollTrigger = { trigger: slabs, start: "top 80%" };
        gsap.from(slab, { yPercent: 14, opacity: 0, duration: 1.5, delay: i * 0.18, ease: READ, scrollTrigger });
        gsap.from(slab.querySelector(".sr-slab-img"), { scale: 1.2, duration: 2, delay: i * 0.18, ease: "power2.out", scrollTrigger });
      });
      drift(gsap.utils.toArray<HTMLElement>(".sr-drift", slabs), body);
    }

    const pan = body.querySelector(".sr-pan");
    if (pan) {
      gsap.from(pan, { opacity: 0, y: "2rem", duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: pan, start: "top 88%" } });
      // the photo is 118% of the frame: travel its overflow, 100 - 100/1.18 percent of itself
      gsap.fromTo(pan.querySelector(".sr-pan-img"), { xPercent: 0 }, { xPercent: -15.25, ease: "none", scrollTrigger: { trigger: pan, start: "top bottom", end: "bottom top", scrub: true } });
    }
  });
  lean(root);
});
