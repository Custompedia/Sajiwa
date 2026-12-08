import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { PRODUCTS, brandId } from "@/lib/products";
import { BRAND_ASSETS, aboutLead, brandSwatches, catalogueLinks, type BrandCopy } from "@/lib/brands";
import { PageShell } from "@/components/page/PageShell";
import { productCardData } from "@/components/page/ProductCard";
import { BrandDetail } from "@/components/page/BrandDetail";

/*
 * Like the product page: `brand` is read at the top and unknown ids get
 * notFound() (the 404 status itself is set in src/proxy.ts). Every brand is
 * prerendered, so a navigation here only waits for a static payload, and we
 * opt out of the instant-navigation check that top-level read trips.
 */
export const instant = false;

/** Every locale × brand is prerendered; the locales come from the [lang] layout. */
export function generateStaticParams() {
  return Object.keys(BRAND_ASSETS).map((brand) => ({ brand }));
}

async function load(params: PageProps<"/[lang]/brands/[brand]">["params"]) {
  const { lang, brand: id } = await params;
  if (!hasLocale(lang)) return null;
  const t = await getDictionary(lang);
  const index = t.brandList.items.findIndex((item) => brandId(item.name) === id);
  if (index < 0) return null;
  return { lang, id, index, t, copy: t.brandList.items[index] as BrandCopy };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/brands/[brand]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { lang, id, copy } = data;
  return pageMetadata({ lang, page: `brands/${id}`, title: `${copy.name} - SAJIWA`, description: `${copy.category}. ${aboutLead(copy.about)}` });
}

/** One brand: what it makes, its materials, its pieces in the showroom, its e-catalogue. */
export default async function BrandPage({ params }: PageProps<"/[lang]/brands/[brand]">) {
  const data = await load(params);
  if (!data) notFound();
  const { lang, id, index, t, copy } = data;
  const p = t.pages.materials;
  const b = t.brandList;
  const fill = (s: string) => s.replace("{brand}", copy.name);

  const pieces = PRODUCTS.flatMap((product, i) => (product.brand === index ? [productCardData(t, lang, i)] : []));
  const catalogues = catalogueLinks(id, copy.catalogues).map((c) => ({ href: c.href, label: c.label ? `${b.download} · ${c.label}` : b.download }));

  return (
    <PageShell lang={lang} t={t}>
      <BrandDetail
        id={id}
        name={copy.name}
        category={copy.category}
        about={copy.about}
        photos={[
          ...(BRAND_ASSETS[id].photo ? [{ ...BRAND_ASSETS[id].photo!, alt: copy.name }] : []),
          // the brand's photo is often one of its pieces' covers: show that photo once
          ...pieces.filter((piece) => piece.image !== BRAND_ASSETS[id].photo?.src).map((piece) => ({ src: piece.image, alt: piece.alt, position: piece.position })),
        ]}
        galleryLabels={{ list: t.products.galleryLabel.replace("{product}", copy.name), count: t.products.gallery, enlarge: t.products.enlarge, close: t.products.close, prev: t.products.prev, next: t.products.next }}
        breadcrumb={{ label: p.detail.breadcrumb, list: { href: `/${lang}/materials`, label: t.nav.materials } }}
        facts={[
          { label: p.facts.material, value: t.materials.items[BRAND_ASSETS[id].family].name },
          ...(copy.origin ? [{ label: p.facts.origin, value: copy.origin }] : []),
          ...(pieces.length ? [{ label: p.facts.onDisplay, value: pieces.length === 1 ? t.products.countOne : t.products.count.replace("{n}", String(pieces.length)) }] : []),
        ]}
        materials={{ label: b.fromCatalogue, swatches: brandSwatches(id), collections: copy.collections, more: copy.more }}
        catalogues={catalogues}
        ask={catalogues.length ? { href: whatsappHref(fill(b.askMessage)), label: b.ask } : { href: whatsappHref(fill(b.itemMessage)), label: b.itemCta }}
        products={pieces.length ? { label: b.onDisplay, items: pieces, save: { save: t.products.saveCard, remove: t.products.unsaveCard } } : undefined}
        back={{ href: `/${lang}/materials`, label: p.detail.back }}
      />
    </PageShell>
  );
}
