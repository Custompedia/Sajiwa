import type { Locale } from "@/i18n/config";
import type { ProductCardData } from "@/components/page/ProductCard";
import { BRAND_ASSETS } from "@/lib/brands";
import { photoPosition, photoSrc, photoUrl } from "@/lib/cms/photo";
import type { Snapshot } from "@/lib/cms/types";
import type { BrandContent, FramedPhoto, MaterialContent } from "@shared/content";

/* What the pages make of the CMS's brands and materials, in one language. */

type Media = Snapshot["media"];

export type Logo = { src: string; w: number; h: number };

/** A brand's logo with its size; undefined when it has none. */
export function logoOf(b: BrandContent, media: Media): Logo | undefined {
  if (!b.logo.id) return undefined;
  const src = photoSrc(b.logo.id, media);
  if (typeof src !== "string") return media[b.logo.id] && { src: src.src, w: src.w, h: src.h };
  const [w, h] = BRAND_ASSETS[b.slug].logo;
  return { src, w, h };
}

/** The label of a group of materials; undefined for a key the page does not have. */
export const groupLabel = ({ materialsPage }: Snapshot, key: string, lang: Locale) => materialsPage.groups.find((g) => g.key === key)?.label[lang];

const framed = (photo: FramedPhoto, media: Media) => ({ src: photoSrc(photo.id, media), position: photoPosition(photo.focus) });

export const brandPhoto = (b: BrandContent, media: Media) => framed(b.photo, media);

export const brandSwatches = (b: BrandContent, media: Media, lang: Locale) => b.swatches.map((s) => ({ name: s.alt[lang], src: photoSrc(s.id, media) }));

/** A brand's PDFs to download: "Download e-catalogue", or "… · Portfolio" where one has a name. */
export const catalogueLinks = (b: BrandContent, lang: Locale, download: string) =>
  b.catalogues
    .filter((c) => c.file)
    .map((c) => ({
      href: c.file.startsWith("/") ? c.file : `/media/${c.file}.pdf`,
      file: c.name,
      label: c.label[lang] ? `${download} · ${c.label[lang]}` : download,
    }));

/** The photo that stands for a material: its first, or a grey tile while a draft has none. */
export function materialCover(m: MaterialContent, media: Media, lang: Locale) {
  const photo = m.photos[0];
  return photo ? { ...framed(photo, media), alt: photo.alt[lang] } : { src: photoSrc("", media), alt: "", position: undefined };
}

/** A material as the cards show it. */
export function materialCard(snapshot: Snapshot, lang: Locale, m: MaterialContent): ProductCardData {
  const { src, alt, position } = materialCover(m, snapshot.media, lang);
  const brand = snapshot.brands.find((b) => b.slug === m.brand)?.name;
  return {
    href: `/${lang}/materials/${m.slug}`,
    slug: m.slug,
    number: snapshot.materials.indexOf(m) + 1,
    name: m.title[lang],
    // "Astral · Aluminium", or just the material when it is none of the brands'
    meta: [brand, groupLabel(snapshot, m.group, lang)].filter(Boolean).join(" · "),
    image: src,
    alt,
    position,
  };
}

/** The brand's photo, then its pieces' covers; a photo that is both shows once. */
export function brandGallery(b: BrandContent, pieces: MaterialContent[], media: Media, lang: Locale) {
  const own = b.photo.id ? [{ ...brandPhoto(b, media), alt: b.photo.alt[lang] || b.name }] : [];
  const seen = new Set(own.map((p) => photoUrl(p.src)));
  return [...own, ...pieces.filter((m) => m.photos.length).map((m) => materialCover(m, media, lang)).filter((p) => !seen.has(photoUrl(p.src)))];
}
