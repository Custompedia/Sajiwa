"use client";

import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import { Lightbox, fillCount, type LightboxHandle, type LightboxLabels, type LightboxPhoto } from "./Lightbox";

type Photos = { open: (index: number) => void; label: (index: number) => string };
const PhotosContext = createContext<Photos>({ open: () => {}, label: () => "" });

/**
 * A project's photos, any of which opens large in one shared lightbox: the
 * cover and the gallery are rendered on the server between other sections,
 * and each photo's PhotoButton reaches the lightbox through this context.
 */
export function ProjectPhotos({ photos, labels, children }: { photos: LightboxPhoto[]; labels: LightboxLabels & { enlarge: string }; children: ReactNode }) {
  const lightbox = useRef<LightboxHandle>(null);
  const value = useMemo<Photos>(
    () => ({ open: (i) => lightbox.current?.open(i), label: (i) => fillCount(labels.enlarge, i + 1, photos.length) }),
    [labels.enlarge, photos.length],
  );
  return (
    <PhotosContext value={value}>
      {children}
      <Lightbox ref={lightbox} photos={photos} labels={labels} />
    </PhotosContext>
  );
}

/** Photo `index` of the project, opening large in the lightbox. */
export function PhotoButton({ index, className = "", children }: { index: number; className?: string; children: ReactNode }) {
  const { open, label } = useContext(PhotosContext);
  return (
    <button type="button" onClick={() => open(index)} aria-label={label(index)} className={`block cursor-zoom-in focus-visible:-outline-offset-4 focus-visible:outline-white ${className}`}>
      {children}
    </button>
  );
}
