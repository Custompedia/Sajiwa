import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { contactOf } from "@/lib/contact";
import { aboutLead } from "@/lib/brands";
import { brandGallery, brandSwatches, catalogueLinks, groupLabel, logoOf, materialCard } from "@/lib/catalogue";
import type { Preview } from "@/lib/cms";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { PageShell } from "@/components/page/PageShell";
import { PreviewBar } from "@/components/page/PreviewBar";
import { BrandDetail } from "@/components/page/BrandDetail";

/*
 * Rendered on every visit from the CMS, like the project pages: a new brand has its page as soon as it is published.
 * It calls notFound() for unknown brands (the 404 status itself is set in src/proxy.ts), so it opts out of the
 * instant-navigation check. No generateStaticParams on purpose: see events/[slug]/page.tsx.
 */
export const instant = false;

async function load({ params, searchParams }: PageProps<"/[lang]/brands/[brand]">) {
  const { lang, brand: slug } = await params;
  const { snapshot, preview } = await getView(searchParams, (p: Preview) => p.kind === "brand" && p.ref === slug);
  const brand = snapshot.brands.find((b) => b.slug === slug);
  if (!hasLocale(lang) || !brand) return null;
  return { lang, brand, snapshot, preview };
}

export async function generateMetadata(props: PageProps<"/[lang]/brands/[brand]">): Promise<Metadata> {
  const data = await load(props);
  if (!data) return {};
  const { lang, brand, preview } = data;
  const metadata = pageMetadata({ lang, page: `brands/${brand.slug}`, title: `${brand.name} - SAJIWA`, description: `${brand.category[lang]}. ${aboutLead(brand.about[lang])}` });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/** One brand: what it makes, its materials, its pieces in the showroom, its e-catalogue. */
export default async function BrandPage(props: PageProps<"/[lang]/brands/[brand]">) {
  const data = await load(props);
  if (!data) notFound();
  const { lang, brand, snapshot, preview } = data;
  const { media, materialsPage } = snapshot;
  const t = await getDictionary(lang);
  const p = t.pages.materials;
  const b = t.brandList;
  const pieces = snapshot.materials.filter((m) => m.brand === brand.slug);
  const catalogues = catalogueLinks(brand, lang, b.download);
  const ask = (message: string) => contactOf(snapshot.site).whatsapp(message.replace("{brand}", brand.name));
  const fact = (label: string, value: string | undefined) => (value ? [{ label, value }] : []);

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <BrandDetail
        logo={logoOf(brand, media)}
        name={brand.name}
        category={brand.category[lang]}
        about={brand.about[lang]}
        photos={brandGallery(brand, pieces, media, lang)}
        galleryLabels={{ list: t.products.galleryLabel.replace("{product}", brand.name), count: t.products.gallery, enlarge: t.products.enlarge, close: t.products.close, prev: t.products.prev, next: t.products.next }}
        breadcrumb={{ label: p.detail.breadcrumb, list: { href: `/${lang}/materials`, label: snapshot.site.nav.materials[lang] } }}
        facts={[
          ...fact(p.facts.material, groupLabel(snapshot, brand.group, lang)),
          ...fact(p.facts.origin, brand.origin[lang]),
          ...fact(p.facts.onDisplay, pieces.length ? (pieces.length === 1 ? t.products.countOne : t.products.count.replace("{n}", String(pieces.length))) : ""),
        ]}
        materials={{ label: b.fromCatalogue, swatches: brandSwatches(brand, media, lang), collections: brand.collections[lang], more: brand.more[lang] }}
        catalogues={catalogues}
        ask={catalogues.length ? { href: ask(materialsPage.messages.brand[lang]), label: b.ask } : { href: ask(materialsPage.messages.brandCatalogue[lang]), label: b.itemCta }}
        products={pieces.length ? { label: b.onDisplay, items: pieces.map((m) => materialCard(snapshot, lang, m)), save: { save: t.products.saveCard, remove: t.products.unsaveCard } } : undefined}
        back={{ href: `/${lang}/materials`, label: p.detail.back }}
      />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
