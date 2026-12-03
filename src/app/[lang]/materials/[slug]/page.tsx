import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { FAMILY_IDS, PRODUCTS, brandId, productIndex } from "@/lib/products";
import { catalogueLinks, type BrandCopy } from "@/lib/brands";
import { PageShell } from "@/components/page/PageShell";
import { MaterialsProduct } from "@/components/page/MaterialsProduct";
import { MaterialsRelated } from "@/components/page/MaterialsRelated";
import { materialsCardData } from "@/components/page/MaterialsCard";
import type { ProductCardData } from "@/components/page/ProductCard";

const SPEC_KEYS = ["finish", "size", "variants", "technical"] as const;

/*
 * The page reads `slug` at the top and calls notFound() for unknown slugs (the
 * 404 status itself is set in src/proxy.ts). That top-level read is what
 * instant-navigation validation flags; every slug is prerendered, so a
 * navigation here only waits for a static payload, and we opt out of the check.
 */
export const instant = false;

/**
 * Extra photos after the main one (at most three), from Drive "Showroom
 * Sajiwa" and "FOTO", without people; alt texts are `galleryAlt` in the
 * piece's copy, same order.
 */
const GALLERY: Record<string, string[]> = {
  "rust-veined-stone-slab": ["/home/materials/gallery/rust-veined-stone-slab-2.webp"],
  "wave-patterned-stone-slab": ["/home/materials/gallery/wave-patterned-stone-slab-2.webp"],
  "red-stone-table-top": ["/home/materials/gallery/red-stone-table-top-2.webp", "/home/materials/gallery/red-stone-table-top-3.webp"],
  "stone-veneer-rack": ["/home/materials/gallery/stone-veneer-rack.webp"],
  "black-and-gold-stone-wall": ["/home/materials/gallery/black-and-gold-stone-wall.webp", "/home/materials/gallery/black-and-gold-stone-wall-3.webp", "/home/materials/gallery/black-and-gold-stone-wall-4.webp"],
  "red-stone-shelving": ["/home/materials/gallery/red-stone-shelving-2.webp"],
  "sintered-stone-panel-display": ["/home/materials/gallery/sintered-stone-panel-display-2.webp"],
  "standing-stone-monolith": ["/home/materials/gallery/standing-stone-monolith-2.webp"],
  "blue-grey-slate-cladding": ["/home/materials/gallery/blue-grey-slate-cladding-2.webp"],
  "grey-stone-facade-cladding": ["/home/materials/gallery/grey-stone-facade-cladding-2.webp", "/home/materials/gallery/grey-stone-facade-cladding-3.webp", "/home/materials/gallery/grey-stone-facade-cladding-4.webp"],
  "rust-toned-ceiling-beams": ["/home/materials/gallery/rust-toned-ceiling-beams-2.webp", "/home/materials/gallery/rust-toned-ceiling-beams-3.webp"],
  "perforated-timber-wall-panel": ["/home/materials/gallery/perforated-timber-wall-panel.webp", "/home/materials/gallery/perforated-timber-wall-panel-3.webp", "/home/materials/gallery/perforated-timber-wall-panel-4.webp"],
  "timber-media-wall": ["/home/materials/gallery/timber-media-wall.webp"],
  "full-height-timber-doors": ["/home/materials/gallery/full-height-timber-doors-2.webp", "/home/materials/gallery/full-height-timber-doors-3.webp", "/home/materials/gallery/full-height-timber-doors-4.webp"],
  "carved-timber-door": ["/home/materials/gallery/carved-timber-door-2.webp", "/home/materials/gallery/carved-timber-door-3.webp"],
  "timber-door-with-stone-handle": ["/home/materials/gallery/timber-door-with-stone-handle-2.webp", "/home/materials/gallery/timber-door-with-stone-handle-3.webp"],
  "timber-wall-and-ceiling-panelling": ["/home/materials/gallery/timber-wall-and-ceiling-panelling-2.webp"],
  "solid-timber-bench": ["/home/materials/gallery/solid-timber-bench-2.webp", "/home/materials/gallery/solid-timber-bench-3.webp"],
  "vertical-slat-screen": ["/home/materials/gallery/vertical-slat-screen-2.webp", "/home/materials/gallery/vertical-slat-screen-3.webp"],
  "grey-decking-and-stair-treads": ["/home/materials/gallery/grey-decking-and-stair-treads-2.webp", "/home/materials/gallery/grey-decking-and-stair-treads-3.webp", "/home/materials/gallery/grey-decking-and-stair-treads-4.webp"],
  "aluminium-window-system": ["/home/materials/gallery/aluminium-window-system-2.webp"],
  "interior-door-range": ["/home/materials/gallery/interior-door-range.webp", "/home/materials/gallery/interior-door-range-3.webp"],
  "black-framed-glass-partition": ["/home/materials/gallery/black-framed-glass-partition-2.webp"],
  "fluted-glass-sliding-partition": ["/home/materials/gallery/fluted-glass-sliding-partition-2.webp", "/home/materials/gallery/fluted-glass-sliding-partition-3.webp", "/home/materials/gallery/fluted-glass-sliding-partition-4.webp"],
  "black-glazed-double-doors": ["/home/materials/gallery/black-glazed-double-doors-2.webp"],
  "finish-sample-plates": ["/home/materials/gallery/finish-sample-plates-2.webp"],
  "colour-profile-wall": ["/home/materials/gallery/colour-profile-wall-2.webp", "/home/materials/gallery/colour-profile-wall-3.webp", "/home/materials/gallery/colour-profile-wall-4.webp"],
  "pictorial-terrazzo-floor": ["/home/materials/gallery/pictorial-terrazzo-floor.webp", "/home/materials/gallery/pictorial-terrazzo-floor-3.webp"],
  "water-heaters": ["/home/materials/gallery/water-heaters-2.webp"],
  "textured-wall-finish": ["/home/materials/gallery/textured-wall-finish-2.webp", "/home/materials/gallery/textured-wall-finish-3.webp", "/home/materials/gallery/textured-wall-finish-4.webp"],
};

/**
 * Copy of one piece in `products.items`. Beyond name, text and alt, every
 * field is optional and its block only renders once filled in: `story` (the
 * full description, one string per paragraph), `specs` (any of SPEC_KEYS, as
 * written text), `audio` (path of the narration in this language, e.g.
 * "/audio/en/water-heaters.mp3") and `galleryAlt` (see GALLERY). Fill story,
 * specs and audio only with facts from SAJIWA or printed on the piece's own
 * label in a photo.
 */
type ProductCopy = {
  name: string;
  text: string;
  alt: string;
  galleryAlt?: string[];
  story?: string[];
  specs?: Partial<Record<(typeof SPEC_KEYS)[number], string>>;
  audio?: string;
};

/** Every locale × piece is prerendered; the locales come from the [lang] layout. */
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

async function load(params: PageProps<"/[lang]/materials/[slug]">["params"]) {
  const { lang, slug } = await params;
  const index = productIndex(slug);
  if (!hasLocale(lang) || index < 0) return null;
  const t = await getDictionary(lang);
  const copy: ProductCopy = t.products.items[index];
  return { lang, slug, index, t, copy };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/materials/[slug]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { lang, slug, copy } = data;
  return pageMetadata({ lang, page: `materials/${slug}`, title: `${copy.name} - SAJIWA`, description: copy.text });
}

/**
 * Up to three more of the same material and up to three by the same brand,
 * starting after this piece so each page shows a different set; topped up
 * from the rest of the showroom when the material has fewer than three.
 * `sameFamily` is false once anything but the material's own pieces is in.
 */
function related(t: Dictionary, lang: Locale, index: number) {
  const { family, brand } = PRODUCTS[index];
  const n = PRODUCTS.length;
  const after = Array.from({ length: n - 1 }, (_, k) => (index + 1 + k) % n);
  const material = after.filter((i) => PRODUCTS[i].family === family).slice(0, 3);
  const maker = brand === undefined ? [] : after.filter((i) => PRODUCTS[i].brand === brand && !material.includes(i)).slice(0, 3);
  const picked = [...material, ...maker];
  const rest = after.filter((i) => !picked.includes(i)).slice(0, Math.max(0, 3 - picked.length));
  const cards: ProductCardData[] = [...picked, ...rest].map((i) => ({ ...materialsCardData(t, lang, i), slug: PRODUCTS[i].slug }));
  return { cards, sameFamily: maker.length + rest.length === 0 };
}

/** One piece: title and photos → the article (description, story, specifications) → actions → more pieces; the narration floats. */
export default async function ProductPage({ params }: PageProps<"/[lang]/materials/[slug]">) {
  const data = await load(params);
  if (!data) notFound();
  const { lang, slug, index, t, copy } = data;
  const pr = t.products;
  const { image, position, family, brand } = PRODUCTS[index];
  const familyName = t.materials.items[family].name;
  const maker = brand === undefined ? undefined : (t.brandList.items[brand] as BrandCopy);
  const brandName = maker?.name;
  const catalogue = `/${lang}/materials`;
  const fill = (s: string) => s.replace("{product}", copy.name);
  // the link lets the team see which piece the guest means without asking (deck slide 18)
  const say = (message: string) => whatsappHref(`${fill(message)}\n${SITE_URL}/${lang}/materials/${slug}`);
  const more = related(t, lang, index);

  return (
    <PageShell lang={lang} t={t}>
      <MaterialsProduct
        photos={[{ src: image, alt: copy.alt, position }, ...(GALLERY[slug] ?? []).map((src, i) => ({ src, alt: copy.galleryAlt?.[i] ?? copy.alt }))]}
        galleryLabels={{ list: fill(pr.galleryLabel), count: pr.gallery, enlarge: pr.enlarge, close: pr.close, prev: pr.prev, next: pr.next }}
        name={copy.name}
        breadcrumb={{
          label: pr.breadcrumb,
          items: [
            { href: catalogue, label: t.nav.materials },
            { href: `${catalogue}#${FAMILY_IDS[family]}`, label: familyName },
            ...(brandName ? [{ href: `${catalogue}#${brandId(brandName)}`, label: brandName }] : []),
          ],
        }}
        lede={copy.text}
        story={copy.story}
        specs={SPEC_KEYS.flatMap((k) => (copy.specs?.[k] ? [{ label: pr.specLabels[k], value: copy.specs[k] }] : []))}
        onRequest={pr.onRequest}
        maker={
          maker && {
            id: brandId(maker.name),
            name: maker.name,
            origin: maker.origin,
            about: maker.about,
            label: pr.brandLabel,
            more: { href: `${catalogue}#brand-${brandId(maker.name)}`, label: pr.brandMore.replace("{brand}", maker.name) },
            catalogues: catalogueLinks(brandId(maker.name), maker.catalogues).map((c) => ({
              href: c.href,
              label: c.label ? `${t.brandList.download} · ${c.label}` : t.brandList.download,
            })),
          }
        }
        lang={lang}
        listen={{
          src: copy.audio,
          labels: {
            listen: pr.listen,
            play: fill(pr.play),
            pause: pr.pause,
            seek: pr.seek,
            timeOf: pr.timeOf,
            speed: pr.speed,
            voice: pr.voice,
            noVoice: pr.noVoice,
            unavailable: pr.unavailable,
          },
        }}
        actions={{
          slug,
          labels: {
            save: pr.save,
            saved: pr.saved,
            savedStatus: pr.savedStatus,
            removedStatus: pr.removedStatus,
            viewMoodboard: pr.viewMoodboard,
            count: pr.count,
            countOne: pr.countOne,
          },
          moodboardHref: `/${lang}/moodboard`,
          ask: { href: say(pr.message), label: pr.ask },
          more: [
            { href: say(pr.sampleMessage), label: pr.sample },
            { href: say(pr.visitMessage), label: pr.visit },
          ],
        }}
      />
      <MaterialsRelated
        title={more.sameFamily ? pr.related.replace("{family}", `*${familyName}*`) : pr.relatedMixed}
        products={more.cards}
        saveLabels={{ save: pr.saveCard, remove: pr.unsaveCard }}
        back={{ href: catalogue, label: pr.back }}
      />
    </PageShell>
  );
}
