"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Img } from "@/components/ui/Img";
import { useLenis } from "@/components/providers/SmoothScroll";
import { prefersReducedMotion } from "@/lib/gsap";

export type Photo = { src: string; alt: string; position?: string };

type Labels = {
  /** "Photos of the …" */
  list: string;
  /** "Photo {n} of {total}" */
  count: string;
  /** "View photo {n} large" */
  enlarge: string;
  close: string;
  prev: string;
  next: string;
};

type Props = {
  photos: Photo[];
  labels: Labels;
  className?: string;
};

const fill = (s: string, n: number, total: number) => s.replace("{n}", String(n)).replace("{total}", String(total));

function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg viewBox="0 0 10 16" className="h-4 w-2.5" fill="none" aria-hidden>
      <path d={dir < 0 ? "M8.5 1.5L2 8l6.5 6.5" : "M1.5 1.5L8 8l-6.5 6.5"} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The cover photos. One frame that swipes (scroll snap) between the main
 * photo and the extra shots, with a counter and, from 1024px, thumbnails in
 * the corner. Tapping a photo opens it large in a modal <dialog> (Escape,
 * arrow keys, close button), while the page behind stops scrolling.
 */
export function ProductGallery({ photos, labels, className = "" }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [large, setLarge] = useState<number | null>(null);
  const lenis = useLenis();
  const many = photos.length > 1;
  const total = photos.length;

  const goTo = (i: number) => {
    const el = track.current!;
    el.scrollTo({ left: i * el.clientWidth, behavior: prefersReducedMotion() ? "instant" : "smooth" });
  };

  const open = (i: number) => {
    setLarge(i);
    dialog.current!.showModal();
    lenis.current?.stop();
  };

  // the photo on show in the dialog, so closing it leaves the frame on that photo
  const shown = useRef(0);
  useEffect(() => {
    if (large !== null) shown.current = large;
  }, [large]);

  // a layout effect: its cleanup runs as Next.js hides this page (Back with the dialog open), before the next page paints
  useLayoutEffect(() => {
    const d = dialog.current!;
    const el = track.current!;
    const scroll = lenis; // Lenis can be recreated; the cleanup must reach the current instance
    // fires for the close button, Escape and the backdrop alike
    const onClose = () => {
      el.scrollLeft = shown.current * el.clientWidth;
      setLarge(null);
      lenis.current?.start();
    };
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("close", onClose);
      // a modal left open in a hidden page would keep scrolling stopped on the page shown next
      if (d.open) {
        d.close();
        setLarge(null);
        scroll.current?.start();
      }
    };
  }, [lenis]);

  const step = (dir: -1 | 1) => setLarge((i) => (i === null ? i : (i + dir + total) % total));

  return (
    <div className={`relative overflow-hidden bg-cream-dark ${className}`}>
      <ul
        ref={track}
        aria-label={labels.list}
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className={`flex h-full ${many ? "snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]" : ""}`}
      >
        {photos.map((p, i) => (
          <li key={p.src} className="h-full w-full shrink-0 snap-start overflow-hidden">
            <button type="button" onClick={() => open(i)} aria-label={fill(labels.enlarge, i + 1, total)} className="block h-full w-full cursor-zoom-in focus-visible:-outline-offset-4 focus-visible:outline-cream">
              <Img
                sizes="(max-width: 1279px) 100vw, 90vw"
                src={p.src}
                alt={p.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                style={p.position ? { objectPosition: p.position } : undefined}
                className="pg-img h-full w-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {many && (
        <>
          <p className="small pointer-events-none absolute top-4 right-4 rounded-full bg-charcoal/45 px-3 py-1.5 text-cream tabular-nums backdrop-blur-md lg:top-5 lg:right-5">
            <span aria-hidden>
              {current + 1} / {total}
            </span>
            <span className="sr-only" aria-live="polite">
              {fill(labels.count, current + 1, total)}
            </span>
          </p>
          <div className="absolute right-5 bottom-5 flex gap-2 max-lg:hidden">
            {photos.map((p, i) => (
              <button
                key={p.src}
                type="button"
                onClick={() => goTo(i)}
                aria-label={fill(labels.count, i + 1, total)}
                aria-current={i === current}
                className={`size-16 cursor-pointer overflow-hidden rounded-xl border-2 transition-[border-color,opacity] duration-500 focus-visible:outline-cream ${
                  i === current ? "border-cream" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Img sizes="64px" src={p.src} alt="" className="h-full w-full object-cover" style={p.position ? { objectPosition: p.position } : undefined} />
              </button>
            ))}
          </div>
        </>
      )}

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
              className="max-h-[86svh] max-w-[min(92vw,80rem)] rounded-[1.25rem] object-contain max-md:max-w-full max-md:rounded-none"
            />
            <p className="small absolute top-6 left-6 tabular-nums text-cream/80">{fill(labels.count, large + 1, total)}</p>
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
            {many && (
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
