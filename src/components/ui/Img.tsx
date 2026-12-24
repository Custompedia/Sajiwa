import type { ImgHTMLAttributes } from "react";
import type { PhotoSrc } from "@/lib/cms/photo";
import manifest from "@/lib/image-manifest.json";

type Entry = { w: number; h: number; v: number[] };
const MANIFEST: Record<string, Entry> = manifest;

const variant = (src: string, w: number) => src.replace(/\.(webp|jpe?g|png)$/i, `-${w}w.webp`);

/** `srcset` for a CMS photo, or for a file that has variants from `npm run images`; else undefined. */
function srcSetFor(src: PhotoSrc) {
  if (typeof src !== "string") return src.srcSet || undefined;
  const m = MANIFEST[src];
  return m ? [...m.v.map((w) => `${variant(src, w)} ${w}w`), `${src} ${m.w}w`].join(", ") : undefined;
}

/** One address of a photo, at least `width` wide where there is one: for places without a srcset (an SVG <image>). */
export function photoAt(src: PhotoSrc, width: number) {
  if (typeof src === "string") {
    const w = MANIFEST[src]?.v.find((v) => v >= width);
    return w ? variant(src, w) : src;
  }
  return src.srcSet.split(", ").map((s) => s.split(" ")).find(([, w]) => parseInt(w) >= width)?.[0] ?? src.src;
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  /** A file under public/, or a photo from the CMS (photoSrc in src/lib/cms/photo.ts). */
  src: PhotoSrc;
  /** How wide the image renders, e.g. "(max-width: 1024px) 100vw, 50vw". Defaults to full width. */
  sizes?: string;
};

/**
 * Plain <img> with responsive `srcset` from pre-built static variants, so a
 * phone downloads a 640–1080px file instead of the 2000px original and a
 * thumbnail a 320px one. Photos from the CMS bring their own widths. No
 * image-optimisation service. Lazy + async decoding by default; pass
 * loading="eager" for above-the-fold. Lazy photos are fetched a few screens
 * ahead by <PhotoWarmup> (in the layout).
 */
export function Img({ src, sizes = "100vw", alt = "", loading = "lazy", decoding = "async", ...rest }: Props) {
  const srcSet = srcSetFor(src);
  return (
    // PhotoWarmup may switch `loading` to eager before a late-streamed part of the page hydrates: not a mismatch to report
    // eslint-disable-next-line @next/next/no-img-element -- static responsive variants, see scripts/image-variants.mjs
    <img suppressHydrationWarning src={typeof src === "string" ? src : src.src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={alt} loading={loading} decoding={decoding} {...rest} />
  );
}
