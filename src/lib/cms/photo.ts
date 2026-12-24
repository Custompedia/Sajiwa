import { objectPosition, type FramedPhoto, type Focus, type MediaMeta } from "@shared/content";

/** A photo from the CMS library: every width is ready, listed in `srcSet`. */
export type LibraryPhoto = { src: string; srcSet: string; w: number; h: number };
/** What <Img> takes: a file under public/ (its widths are in image-manifest.json) or a library photo. */
export type PhotoSrc = string | LibraryPhoto;

/** Shown where a draft has no photo yet: a plain grey tile. */
const EMPTY: LibraryPhoto = { src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='5'%3E%3Crect width='4' height='5' fill='%23d6d3d1'/%3E%3C/svg%3E", srcSet: "", w: 4, h: 5 };

/** A photo id as the content holds it (a media id, or a path for the built-in content) to what <Img> takes. */
export function photoSrc(id: string, media: Record<string, MediaMeta>): PhotoSrc {
  if (id.startsWith("/")) return id;
  const m = media[id];
  if (!m) {
    if (id) console.error(`CMS: photo ${id} is not in the library`);
    return EMPTY;
  }
  const url = (w: number) => `/media/${id}-${w}.webp`;
  return { src: url(m.s[m.s.length - 1]), srcSet: m.s.map((w) => `${url(w)} ${w}w`).join(", "), w: m.w, h: m.h };
}

/** The address of a photo, for share previews and React keys. */
export const photoUrl = (photo: PhotoSrc) => (typeof photo === "string" ? photo : photo.src);

/** object-position for a cropped photo; undefined when it is simply centred (the browser's default). */
export const photoPosition = (focus: Focus) => (focus.x === 50 && focus.y === 50 ? undefined : objectPosition(focus));

/** A cropped photo as components take it. */
export const framedPhoto = (photo: FramedPhoto, media: Record<string, MediaMeta>) => ({ src: photoSrc(photo.id, media), position: photoPosition(photo.focus) });
