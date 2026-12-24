import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_URL, pageMetadata } from "@/lib/site";
import type { Preview } from "@/lib/cms";
import { projectsCopy } from "@/lib/cms/copy";
import { photoPosition, photoSrc } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { aboutLead } from "@/lib/brands";
import { projectCard, rowPhoto } from "@/lib/projects";
import { inBrandOrder } from "@shared/content";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { PreviewBar } from "@/components/page/PreviewBar";
import { ProjectsOpening } from "@/components/page/ProjectsOpening";
import { ProjectsBrands, type BrandChapter, type ChapterLayout } from "@/components/page/ProjectsBrands";

/*
 * Rendered on every visit from the CMS, so a Publish shows at once. The page waits for that content rather than
 * showing a placeholder first (a few milliseconds), so it opts out of the instant-navigation check.
 */
export const instant = false;

/** The drafts this page can preview: its own settings. */
const shows = (p: Preview) => p.kind === "page" && p.ref === "projects";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = snapshot.projectsPage;
  const metadata = pageMetadata({ lang, page: "projects", title: meta.title[lang], description: meta.description[lang] });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/** Each brand's chapter has a layout of its own so they read apart (see ProjectsBrands); a newer brand takes the next of NEXT_LAYOUTS. */
const LAYOUTS: Record<string, ChapterLayout> = {
  astral: "feature",
  primestone: "tower",
  smartwood: "mosaic",
  skayu: "split",
  daalderop: "ledger",
};
const NEXT_LAYOUTS: ChapterLayout[] = ["feature", "tower", "mosaic", "split"];

/**
 * Projects, brand by brand: hero → the opening and the index of brands
 * (black) → one chapter per brand with projects, white and black in turn → footer (black).
 */
export default async function ProjectsPage({ params, searchParams }: PageProps<"/[lang]/projects">) {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { projects, projectOrder, projectsPage, brands, media } = snapshot;
  const p = projectsCopy(t.pages.projects, projectsPage, lang);
  const hero = projectsPage.hero.photo;
  const count = (n: number) => (n === 1 ? p.opening.countOne : p.opening.count.replace("{n}", String(n)));

  const chapters: BrandChapter[] = brands.flatMap((brand, i) => {
    const { slug: id, name } = brand;
    const own = inBrandOrder(projects, id, projectOrder, (x) => x.slug);
    if (!own.length) return [];
    const { line, more } = projectsPage.brands[id] ?? { line: { en: "", id: "" }, more: [] };
    return {
      id,
      name,
      category: brand.category[lang],
      line: line[lang] || aboutLead(brand.about[lang]),
      href: `/${lang}/brands/${id}`,
      count: count(own.length),
      layout: LAYOUTS[id] ?? NEXT_LAYOUTS[i % NEXT_LAYOUTS.length],
      projects: own.map((project) => ({ ...projectCard(project, lang, media, id), capacity: project.capacity || undefined })),
      more: more.length
        ? {
            label: p.chapters.more,
            photos: more.map((photo, n) => rowPhoto(photo, n, name, lang, media, p.detail.photoAlt)),
            labels: { ...p.detail.gallery, list: `${name}: ${p.chapters.more}` },
          }
        : undefined,
    };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: p.meta.title,
    description: p.meta.description,
    url: `${SITE_URL}/${lang}/projects`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/${lang}/projects/${project.slug}`,
        name: project.title[lang],
      })),
    },
  };

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero image={photoSrc(hero.id, media)} position={photoPosition(hero.focus)} shade={0.45} kicker={p.hero.kicker} title={p.hero.title} description={p.hero.description} />
      <ProjectsOpening t={p.opening} brands={chapters.map(({ id, name, category, count }) => ({ id, name, category, count }))} />
      <ProjectsBrands rail={p.chapters.rail} brandLabel={p.chapters.brand} chapters={chapters} />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
