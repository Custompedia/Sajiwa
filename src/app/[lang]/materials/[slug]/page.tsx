import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { FAMILY_IDS, PRODUCTS, productIndex } from "@/lib/products";
import { PageShell } from "@/components/page/PageShell";
import { MaterialsProduct } from "@/components/page/MaterialsProduct";
import { MaterialsRelated } from "@/components/page/MaterialsRelated";
import { materialsCardData, productMeta } from "@/components/page/MaterialsCard";

const SPEC_KEYS = ["finish", "size", "variants", "technical"] as const;

/*
 * The page reads `slug` at the top and calls notFound() for unknown slugs (the
 * 404 status itself is set in src/proxy.ts). That top-level read is what
 * instant-navigation validation flags; every slug is prerendered, so a
 * navigation here only waits for a static payload, and we opt out of the check.
 */
export const instant = false;

/**
 * Extra photos after the main one (square crops, at most two), from Drive
 * "Showroom Sajiwa"; alt texts are `galleryAlt` in the piece's copy, same order.
 */
const GALLERY: Record<string, string[]> = {
  "stone-veneer-rack": ["/home/materials/gallery/stone-veneer-rack.webp"],
  "black-and-gold-stone-wall": ["/home/materials/gallery/black-and-gold-stone-wall.webp"],
  "perforated-timber-wall-panel": ["/home/materials/gallery/perforated-timber-wall-panel.webp"],
  "timber-media-wall": ["/home/materials/gallery/timber-media-wall.webp"],
  "interior-door-range": ["/home/materials/gallery/interior-door-range.webp"],
  "pictorial-terrazzo-floor": ["/home/materials/gallery/pictorial-terrazzo-floor.webp"],
};

/**
 * Copy of one piece in `products.items`. Beyond name, text and alt, every
 * field is optional and its block only renders once filled in: `specs` (any of
 * SPEC_KEYS, as written text), `audio` (path of the narration in this
 * language, e.g. "/audio/en/water-heaters.mp3") and `galleryAlt` (see
 * GALLERY). Fill specs and audio only with facts from SAJIWA.
 */
type ProductCopy = {
  name: string;
  text: string;
  alt: string;
  galleryAlt?: string[];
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

/** Up to three pieces of the same material, starting after this one so each page shows a different set. */
function related(t: Dictionary, lang: Locale, index: number) {
  const family = PRODUCTS[index].family;
  const n = PRODUCTS.length;
  return Array.from({ length: n - 1 }, (_, k) => (index + 1 + k) % n)
    .filter((i) => PRODUCTS[i].family === family)
    .slice(0, 3)
    .map((i) => materialsCardData(t, lang, i));
}

/** One piece: photo → name, material, description, WhatsApp actions → more of the same material. */
export default async function ProductPage({ params }: PageProps<"/[lang]/materials/[slug]">) {
  const data = await load(params);
  if (!data) notFound();
  const { lang, index, t, copy } = data;
  const pr = t.products;
  const { slug, image, position, family } = PRODUCTS[index];
  const familyName = t.materials.items[family].name;
  const catalogue = `/${lang}/materials`;
  const say = (message: string) => whatsappHref(message.replace("{product}", copy.name));
  const more = related(t, lang, index);

  return (
    <PageShell lang={lang} t={t} floatingBook={false}>
      <MaterialsProduct
        photos={[{ src: image, alt: copy.alt, position }, ...(GALLERY[slug] ?? []).map((src, i) => ({ src, alt: copy.galleryAlt?.[i] ?? copy.alt }))]}
        name={copy.name}
        meta={PRODUCTS[index].brand === undefined ? undefined : productMeta(t, index)}
        text={copy.text}
        number={`${String(index + 1).padStart(2, "0")} / ${PRODUCTS.length}`}
        breadcrumb={{
          label: pr.breadcrumb,
          items: [
            { href: catalogue, label: t.nav.materials },
            { href: `${catalogue}#${FAMILY_IDS[family]}`, label: familyName },
          ],
        }}
        ask={{ href: say(pr.message), label: pr.ask }}
        secondary={[
          { href: say(pr.sampleMessage), label: pr.sample },
          { href: say(pr.visitMessage), label: pr.visit },
        ]}
        specs={{
          title: pr.specs,
          rows: SPEC_KEYS.flatMap((k) => (copy.specs?.[k] ? [{ label: pr.specLabels[k], value: copy.specs[k] }] : [])),
        }}
        audio={copy.audio ? { src: copy.audio, label: pr.listen, pauseLabel: pr.pause } : undefined}
        photoLabel={pr.gallery}
      />
      {more.length > 0 && (
        <MaterialsRelated title={pr.related.replace("{family}", familyName)} products={more} back={{ href: catalogue, label: pr.back }} />
      )}
    </PageShell>
  );
}
