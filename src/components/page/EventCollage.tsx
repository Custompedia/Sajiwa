"use client";

import { useRef, type CSSProperties } from "react";
import { Img } from "@/components/ui/Img";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { Lightbox, fillCount as fill, type LightboxHandle } from "./Lightbox";

export type CollagePhoto = { src: string; alt: string };

type Labels = {
  /** "Photos from …" */
  list: string;
  /** "Photo {n} of {total}" */
  count: string;
  /** "View photo {n} large" */
  enlarge: string;
  close: string;
  prev: string;
  next: string;
};

/*
 * Row spans per column. From 1024px: five columns mirrored around the middle
 * one (2 · 3 · 2 · 3 · 2 photos); below: two columns, the second the first
 * turned upside down. Both hold twelve photos; other counts get an even grid.
 */
const WIDE = [[4, 4], [3, 2, 3], [4, 4], [3, 2, 3], [4, 4]];
const NARROW = [[4, 3, 3, 4, 3, 3], [3, 3, 4, 3, 3, 4]];
const COLLAGE_SIZE = 12;

/** "row / column / span rows / span 1" for each photo, column by column. */
function areas(columns: number[][]) {
  return columns.flatMap((spans, c) => {
    let row = 1;
    return spans.map((span) => {
      const area = `${row} / ${c + 1} / span ${span} / span 1`;
      row += span;
      return { area, column: c };
    });
  });
}
const WIDE_AREAS = areas(WIDE);
const NARROW_AREAS = areas(NARROW);

/**
 * Documentation photos laid out as a tidy, symmetric collage. They arrive as
 * the collage scrolls in, row by row and from the middle column outwards (a
 * clip opening upwards while the photo settles), and from 1024px the second
 * and fourth columns drift against the others. Each photo opens large in a
 * modal <dialog> (arrow keys, Escape, close button).
 */
export function EventCollage({
  photos,
  labels,
  inColumn,
}: {
  photos: CollagePhoto[];
  labels: Labels;
  /** Inside a reading column (the event page) rather than full width: smaller rows, no drift. */
  inColumn?: boolean;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const lightbox = useRef<LightboxHandle>(null);
  const total = photos.length;
  const collage = total === COLLAGE_SIZE;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tiles = gsap.utils.toArray<HTMLElement>(".ec-tile", scope.current);
      const wide = window.matchMedia("(min-width: 1024px)").matches;
      tiles.forEach((tile, i) => {
        const column = collage ? (wide ? WIDE_AREAS : NARROW_AREAS)[i].column : i % (wide ? 3 : 2);
        const middle = collage ? (wide ? 2 : 0.5) : wide ? 1 : 0.5;
        const scrollTrigger = { trigger: tile, start: "top 92%" };
        const delay = Math.abs(column - middle) * 0.12;
        // the clip opening upwards, as a mask sliding up over a counter-sliding photo: transforms the
        // compositor moves, where an animated clip-path repainted the tile on every frame
        const reveal = { duration: 1.3, ease: "power3.inOut", clearProps: "transform" };
        gsap
          .timeline({ delay, scrollTrigger })
          .fromTo(tile.querySelector(".ec-mask"), { yPercent: 100 }, { yPercent: 0, ...reveal }, 0)
          .fromTo(tile.querySelector(".ec-clip"), { yPercent: -100 }, { yPercent: 0, ...reveal }, 0);
        gsap.fromTo(tile.querySelector("img"), { scale: 1.25 }, { scale: 1, duration: 1.9, delay, ease: "power2.out", scrollTrigger });
        if (collage && wide && !inColumn && column % 2 === 1)
          gsap.fromTo(tile, { y: "1.75rem" }, { y: "-1.75rem", ease: "none", scrollTrigger: { trigger: scope.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope, dependencies: [total] },
  );

  return (
    <div ref={scope}>
      <ul
        aria-label={labels.list}
        className={
          collage
            ? `grid auto-rows-[clamp(2.75rem,13vw,5.5rem)] grid-cols-2 gap-2.5 md:gap-4 lg:grid-cols-5 ${inColumn ? "lg:auto-rows-[3.75rem] lg:gap-2.5" : "lg:auto-rows-[clamp(3.25rem,5.4vw,6.75rem)] lg:gap-4"}`
            : "grid grid-cols-2 gap-2.5 md:gap-4 lg:grid-cols-3"
        }
      >
        {photos.map((p, i) => (
          <li
            key={p.src}
            className={`ec-tile ${collage ? "[grid-area:var(--a-n)] lg:[grid-area:var(--a-w)]" : "aspect-[3/2]"}`}
            style={collage ? ({ "--a-n": NARROW_AREAS[i].area, "--a-w": WIDE_AREAS[i].area } as CSSProperties) : undefined}
          >
            {/* clips like the inset clip-path it replaces, which also hid the focus ring wherever motion is allowed;
                that clip-path stays on, still, because it is what softens the tile's fractional bottom edge */}
            <div className="ec-mask pointer-events-none h-full w-full motion-safe:overflow-hidden">
              <button
                type="button"
                onClick={() => lightbox.current?.open(i)}
                aria-label={fill(labels.enlarge, i + 1, total)}
                className={`ec-clip group pointer-events-auto block motion-safe:[clip-path:inset(0)] h-full w-full cursor-zoom-in overflow-hidden bg-charcoal/40 focus-visible:outline-offset-2 ${inColumn ? "rounded-lg" : "rounded-[0.875rem] lg:rounded-[1.125rem]"}`}
              >
                <Img
                  sizes="(max-width: 1023px) 50vw, 22vw"
                  src={p.src}
                  alt={p.alt}
                  className="h-full w-full object-cover transition-[filter] duration-700 ease-(--ease-sajiwa) group-hover:brightness-110"
                />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Lightbox ref={lightbox} photos={photos} labels={labels} imgClassName="max-h-[80svh]" />
    </div>
  );
}
