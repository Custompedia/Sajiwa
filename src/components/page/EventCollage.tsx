"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Img } from "@/components/ui/Img";
import { useLenis } from "@/components/providers/SmoothScroll";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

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

const fill = (s: string, n: number, total: number) => s.replace("{n}", String(n)).replace("{total}", String(total));

function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg viewBox="0 0 10 16" className="h-4 w-2.5" fill="none" aria-hidden>
      <path d={dir < 0 ? "M8.5 1.5L2 8l6.5 6.5" : "M1.5 1.5L8 8l-6.5 6.5"} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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
  const dialog = useRef<HTMLDialogElement>(null);
  const [large, setLarge] = useState<number | null>(null);
  const lenis = useLenis();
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
        gsap.fromTo(tile.querySelector(".ec-clip"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, delay, ease: "power3.inOut", scrollTrigger });
        gsap.fromTo(tile.querySelector("img"), { scale: 1.25 }, { scale: 1, duration: 1.9, delay, ease: "power2.out", scrollTrigger });
        if (collage && wide && !inColumn && column % 2 === 1)
          gsap.fromTo(tile, { y: "1.75rem" }, { y: "-1.75rem", ease: "none", scrollTrigger: { trigger: scope.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope, dependencies: [total] },
  );

  // a layout effect, so its cleanup also runs when Next.js hides this page (Back with the dialog open)
  useLayoutEffect(() => {
    const d = dialog.current!;
    const scroll = lenis;
    const onClose = () => {
      setLarge(null);
      scroll.current?.start();
    };
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("close", onClose);
      if (d.open) {
        d.close();
        setLarge(null);
        scroll.current?.start();
      }
    };
  }, [lenis]);

  const open = (i: number) => {
    setLarge(i);
    dialog.current!.showModal();
    lenis.current?.stop();
  };
  const step = (dir: -1 | 1) => setLarge((i) => (i === null ? i : (i + dir + total) % total));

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
            <button
              type="button"
              onClick={() => open(i)}
              aria-label={fill(labels.enlarge, i + 1, total)}
              className={`ec-clip group block h-full w-full cursor-zoom-in overflow-hidden bg-charcoal/40 focus-visible:outline-offset-2 ${inColumn ? "rounded-lg" : "rounded-[0.875rem] lg:rounded-[1.125rem]"}`}
            >
              <Img
                sizes="(max-width: 1023px) 50vw, 22vw"
                src={p.src}
                alt={p.alt}
                className="h-full w-full object-cover transition-[filter] duration-700 ease-(--ease-sajiwa) group-hover:brightness-110"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={labels.list}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-charcoal/95 p-0 text-cream backdrop:bg-charcoal/70 open:grid open:place-items-center"
      >
        {large !== null && (
          <>
            <Img
              sizes="100vw"
              src={photos[large].src}
              alt={photos[large].alt}
              className="max-h-[80svh] max-w-[min(92vw,80rem)] rounded-[1.25rem] object-contain max-md:max-w-full max-md:rounded-none"
            />
            <p className="small absolute top-6 left-6 text-cream/80 tabular-nums">{fill(labels.count, large + 1, total)}</p>
            <form method="dialog" className="absolute top-4 right-4">
              <button
                autoFocus
                aria-label={labels.close}
                className="grid size-12 cursor-pointer place-items-center rounded-full border border-cream/30 bg-charcoal/50 transition-colors duration-500 hover:bg-cream hover:text-ink focus-visible:outline-cream"
              >
                <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden>
                  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            </form>
            {total > 1 && (
              <div className="absolute inset-x-0 bottom-6 flex justify-center gap-3">
                {([-1, 1] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => step(dir)}
                    aria-label={dir < 0 ? labels.prev : labels.next}
                    className="grid size-12 cursor-pointer place-items-center rounded-full border border-cream/30 bg-charcoal/50 transition-colors duration-500 hover:bg-cream hover:text-ink focus-visible:outline-cream"
                  >
                    <Chevron dir={dir} />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
