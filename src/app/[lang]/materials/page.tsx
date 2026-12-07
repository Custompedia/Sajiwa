import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { PRODUCTS, brandId } from "@/lib/products";
import { BRAND_ASSETS, brandSwatches, type BrandCopy } from "@/lib/brands";
import { PageShell } from "@/components/page/PageShell";
import { BrandsList } from "@/components/page/BrandsList";

export async function generateMetadata({ params }: PageProps<"/[lang]/materials">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.materials;
  return pageMetadata({ lang, page: "materials", title: meta.title, description: meta.description });
}

/**
 * Brands & Materials: the index of every brand, on white. Each row opens the
 * brand's own page (/brands/<id>), where its materials, pieces and
 * e-catalogue are.
 */
export default async function MaterialsPage({ params }: PageProps<"/[lang]/materials">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.materials;

  const brands = (t.brandList.items as BrandCopy[]).map((item, i) => {
    const id = brandId(item.name);
    const pieces = PRODUCTS.filter((product) => product.brand === i).length;
    return {
      id,
      name: item.name,
      about: item.about,
      facts: [
        { label: p.facts.material, value: t.materials.items[BRAND_ASSETS[id].family].name },
        ...(item.origin ? [{ label: p.facts.origin, value: item.origin }] : []),
        ...(item.collections ? [{ label: p.facts.range, value: item.collections }] : []),
        ...(pieces ? [{ label: p.facts.onDisplay, value: pieces === 1 ? t.products.countOne : t.products.count.replace("{n}", String(pieces)) }] : []),
      ],
      swatches: brandSwatches(id),
      photo: BRAND_ASSETS[id].photo,
      href: `/${lang}/brands/${id}`,
    };
  });

  return (
    <PageShell lang={lang} t={t}>
      <BrandsList
        title={p.title}
        text={p.text}
        rail={p.rail}
        view={p.view}
        brands={brands}
        closing={{ ...p.closing, href: whatsappHref(t.brandList.message) }}
      />
    </PageShell>
  );
}
