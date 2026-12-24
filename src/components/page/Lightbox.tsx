"use client";

import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { useLenis } from "@/components/providers/SmoothScroll";

export type LightboxPhoto = { src: PhotoSrc; alt: string };

export type LightboxLabels = {
  /** The dialog's name, e.g. "Photos of the …" */
  list: string;
  /** "Photo {n} of {total}" */
  count: string;
  close: string;
  prev: string;
  next: string;
};

export type LightboxHandle = { open: (index: number) => void };

type Props = {
  ref: Ref<LightboxHandle>;
  photos: LightboxPhoto[];
  labels: LightboxLabels;
  /** Runs once the dialog has closed, with the photo it was showing. */
  onClose?: (index: number) => void;
  /** Size limits of the large photo. */
  imgClassName?: string;
};

export const fillCount = (s: string, n: number, total: number) => s.replace("{n}", String(n)).replace("{total}", String(total));

function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg viewBox="0 0 10 16" className="h-4 w-2.5" fill="none" aria-hidden>
      <path d={dir < 0 ? "M8.5 1.5L2 8l6.5 6.5" : "M1.5 1.5L8 8l-6.5 6.5"} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ROUND = "grid size-12 cursor-pointer place-items-center rounded-full border border-white/30 bg-charcoal/50 transition-colors duration-500 hover:bg-white hover:text-ink focus-visible:outline-white";

/**
 * One photo large in a modal <dialog> over the page (product gallery, event
 * photos, project photos): Escape, the close button or a click beside the
 * photo closes it, arrow keys and the round buttons step through, and the
 * page behind stops scrolling while it is open. Opened with `ref.open(i)`.
 */
export function Lightbox({ ref, photos, labels, onClose, imgClassName = "max-h-[86svh]" }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [large, setLarge] = useState<number | null>(null);
  const lenis = useLenis();
  const total = photos.length;

  // the photo on show, read by the close listener (which outlives renders)
  const shown = useRef(0);
  const closed = useRef(onClose);
  useLayoutEffect(() => {
    if (large !== null) shown.current = large;
    closed.current = onClose;
  });

  useImperativeHandle(ref, () => ({
    open: (i: number) => {
      setLarge(i);
      dialog.current!.showModal();
      lenis.current?.stop();
    },
  }), [lenis]);

  // a layout effect: its cleanup also runs as Next.js hides this page (Back with the dialog open), before the next page paints
  useLayoutEffect(() => {
    const d = dialog.current!;
    const scroll = lenis; // Lenis can be recreated; the cleanup must reach the current instance
    // fires for the close button, Escape and the backdrop alike
    const onDialogClose = () => {
      setLarge(null);
      scroll.current?.start();
      closed.current?.(shown.current);
    };
    d.addEventListener("close", onDialogClose);
    return () => {
      d.removeEventListener("close", onDialogClose);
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
    <dialog
      ref={dialog}
      aria-label={labels.list}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-charcoal/95 p-0 text-white backdrop:bg-charcoal/70 open:grid open:place-items-center"
    >
      {large !== null && (
        <>
          <Img
            sizes="100vw"
            src={photos[large].src}
            alt={photos[large].alt}
            className={`max-w-[min(92vw,80rem)] object-contain max-md:max-w-full ${imgClassName}`}
          />
          <p className="small absolute top-6 left-6 text-white/80 tabular-nums">{fillCount(labels.count, large + 1, total)}</p>
          <form method="dialog" className="absolute top-4 right-4">
            <button autoFocus aria-label={labels.close} className={ROUND}>
              <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden>
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
          </form>
          {total > 1 && (
            <div className="absolute inset-x-0 bottom-6 flex justify-center gap-3">
              {([-1, 1] as const).map((dir) => (
                <button key={dir} type="button" onClick={() => step(dir)} aria-label={dir < 0 ? labels.prev : labels.next} className={ROUND}>
                  <Chevron dir={dir} />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
