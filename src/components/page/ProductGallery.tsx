"use client";

import { useRef, useState } from "react";
import { Img } from "@/components/ui/Img";
import { photoUrl, type PhotoSrc } from "@/lib/cms/photo";
import { prefersReducedMotion } from "@/lib/gsap";
import { Lightbox, fillCount as fill, type LightboxHandle } from "./Lightbox";

export type Photo = { src: PhotoSrc; alt: string; position?: string };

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

/**
 * The cover photos. One frame that swipes (scroll snap) between the main
 * photo and the extra shots, with a counter and, from 1024px, thumbnails in
 * the corner. Tapping a photo opens it large in a modal <dialog> (Escape,
 * arrow keys, close button), while the page behind stops scrolling.
 */
export function ProductGallery({ photos, labels, className = "" }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const lightbox = useRef<LightboxHandle>(null);
  const [current, setCurrent] = useState(0);
  const many = photos.length > 1;
  const total = photos.length;

  const goTo = (i: number) => {
    const el = track.current!;
    el.scrollTo({ left: i * el.clientWidth, behavior: prefersReducedMotion() ? "instant" : "smooth" });
  };

  // closing leaves the frame on the photo last shown large
  const onClose = (i: number) => {
    const el = track.current!;
    el.scrollLeft = i * el.clientWidth;
  };

  return (
    <div className={`relative overflow-hidden bg-neutral-100 ${className}`}>
      <ul
        ref={track}
        aria-label={labels.list}
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className={`flex h-full ${many ? "snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]" : ""}`}
      >
        {photos.map((p, i) => (
          <li key={photoUrl(p.src)} className="h-full w-full shrink-0 snap-start overflow-hidden">
            <button type="button" onClick={() => lightbox.current?.open(i)} aria-label={fill(labels.enlarge, i + 1, total)} className="block h-full w-full cursor-zoom-in focus-visible:-outline-offset-4 focus-visible:outline-white">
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
          <p className="small pointer-events-none absolute top-4 right-4 rounded-full bg-charcoal/45 px-3 py-1.5 text-white tabular-nums backdrop-blur-md lg:top-5 lg:right-5">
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
                key={photoUrl(p.src)}
                type="button"
                onClick={() => goTo(i)}
                aria-label={fill(labels.count, i + 1, total)}
                aria-current={i === current}
                className={`size-16 cursor-pointer overflow-hidden border-2 transition-[border-color,opacity] duration-500 focus-visible:outline-white ${
                  i === current ? "border-white" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Img sizes="64px" src={p.src} alt="" className="h-full w-full object-cover" style={p.position ? { objectPosition: p.position } : undefined} />
              </button>
            ))}
          </div>
        </>
      )}

      <Lightbox ref={lightbox} photos={photos} labels={labels} onClose={onClose} />
    </div>
  );
}
