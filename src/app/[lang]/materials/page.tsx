import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { contactOf } from "@/lib/contact";
import { brandPhoto, brandSwatches, groupLabel, logoOf } from "@/lib/catalogue";
import type { Preview } from "@/lib/cms";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { PageShell } from "@/components/page/PageShell";
import { PreviewBar } from "@/components/page/PreviewBar";
import { BrandsList } from "@/components/page/BrandsList";

/*
 * Rendered on every visit from the CMS, so a Publish shows at once. The page waits for that content rather than
 * showing a placeholder first (a few milliseconds), so it opts out of the instant-navigation check.
 */
export const instant = false;

/** The drafts this page can preview: its own settings. */
const shows = (p: Preview) => p.kind === "page" && p.ref === "materials";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/materials">): Promise<Metadata> {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = snapshot.materialsPage;
  const metadata = pageMetadata({ lang, page: "materials", title: meta.title[lang], description: meta.description[lang] });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/**
 * Brands & Materials: the index of every brand, on white. Each row opens the
 * brand's own page (/brands/<slug>), where its materials, pieces and
 * e-catalogue are.
 */
export default async function MaterialsPage({ params, searchParams }: PageProps<"/[lang]/materials">) {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.materials;
  const { materialsPage: page, media } = snapshot;

  const brands = snapshot.brands.map((b) => {
    const pieces = snapshot.materials.filter((m) => m.brand === b.slug).length;
    const fact = (label: string, value: string | undefined) => (value ? [{ label, value }] : []);
    return {
      id: b.slug,
      name: b.name,
      logo: logoOf(b, media),
      about: b.about[lang],
      facts: [
        ...fact(p.facts.material, groupLabel(snapshot, b.group, lang)),
        ...fact(p.facts.origin, b.origin[lang]),
        ...fact(p.facts.range, b.collections[lang]),
        ...fact(p.facts.onDisplay, pieces ? (pieces === 1 ? t.products.countOne : t.products.count.replace("{n}", String(pieces))) : ""),
      ],
      swatches: brandSwatches(b, media, lang),
      photo: b.photo.id ? brandPhoto(b, media) : undefined,
      href: `/${lang}/brands/${b.slug}`,
    };
  });

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <BrandsList
        title={page.title[lang]}
        text={page.text[lang]}
        rail={p.rail}
        view={p.view}
        brands={brands}
        closing={{ title: page.closing.title[lang], text: page.closing.text[lang], cta: page.closing.cta[lang], href: contactOf(snapshot.site).whatsapp(page.messages.catalogue[lang]) }}
      />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
