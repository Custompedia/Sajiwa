import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { brandId } from "@/lib/products";
import { BRAND, BRAND_MORE, PROJECTS, PROJECT_BRANDS, coverFor, loopFor, projectsOf } from "@/lib/projects";
import imageManifest from "@/lib/image-manifest.json";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { CtaSection } from "@/components/page/CtaSection";
import { ProjectsOpening } from "@/components/page/ProjectsOpening";
import { ProjectsBrands, chapterTone, type BrandChapter, type ChapterLayout } from "@/components/page/ProjectsBrands";

const MANIFEST: Record<string, { w: number; h: number }> = imageManifest;

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.projects;
  return pageMetadata({ lang, page: "projects", title: meta.title, description: meta.description });
}

/**
 * Each brand's chapter has a layout of its own so the five read apart (see
 * ProjectsBrands); a brand added later without one gets `feature`, which also
 * suits a single project.
 */
const LAYOUTS: Partial<Record<number, ChapterLayout>> = {
  [BRAND.astral]: "feature",
  [BRAND.primestone]: "tower",
  [BRAND.smartwood]: "mosaic",
  [BRAND.skayu]: "split",
  [BRAND.daalderop]: "ledger",
};

/**
 * Projects, brand by brand: hero → the opening and the index of brands
 * (cream) → one chapter per brand, black and cream in turn, the compact
 * ledger on terracotta → start your project (on the surface the last chapter
 * is not) → footer (black).
 */
export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.projects;
  const items = t.projects.items as Record<string, { name: string; scope: string }>;
  const brandLines = t.projects.brands as Record<string, string>;
  const moreAlts = t.projects.more as Record<string, string[]>;
  const count = (n: number) => (n === 1 ? p.opening.countOne : p.opening.count.replace("{n}", String(n)));

  const chapters: BrandChapter[] = PROJECT_BRANDS.map((b) => {
    const { name, category } = t.brandList.items[b];
    const id = brandId(name);
    const projects = projectsOf(b);
    return {
      id,
      name,
      category,
      line: brandLines[id],
      href: `/${lang}/materials#brand-${id}`,
      count: count(projects.length),
      layout: LAYOUTS[b] ?? "feature",
      projects: projects.map((project) => ({
        href: `/${lang}/projects/${project.slug}`,
        name: items[project.slug].name,
        scope: items[project.slug].scope,
        place: project.place,
        capacity: project.capacity,
        image: coverFor(project, b),
        loop: project.video ? loopFor(project.slug) : undefined,
      })),
      more: BRAND_MORE[b] && {
        label: p.chapters.more,
        photos: BRAND_MORE[b].map((photo, i) => ({ src: photo.src, alt: moreAlts[id][i], ratio: MANIFEST[photo.src] ? MANIFEST[photo.src].w / MANIFEST[photo.src].h : 1.5 })),
        labels: { ...p.detail.gallery, list: `${name}: ${p.chapters.more}` },
      },
    };
  });
  const lastTone = chapterTone(chapters.at(-1)!, chapters.length - 1);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: p.meta.title,
    description: p.meta.description,
    url: `${SITE_URL}/${lang}/projects`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: PROJECTS.map((project, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/${lang}/projects/${project.slug}`,
        name: items[project.slug].name,
      })),
    },
  };

  return (
    <PageShell lang={lang} t={t}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero image="/home/projects/sun-seeker-house/1.webp" position="50% 40%" shade={0.45} kicker={p.hero.kicker} title={p.hero.title} description={p.hero.description} />
      <ProjectsOpening t={p.opening} brands={chapters.map(({ id, name, category, count }) => ({ id, name, category, count }))} />
      <ProjectsBrands rail={p.chapters.rail} brandLabel={p.chapters.brand} chapters={chapters} />
      <CtaSection
        id="Start"
        tone={lastTone === "light" ? "dark" : "light"}
        image="/home/dim/material-library.webp"
        kicker={p.closing.kicker}
        heading={p.closing.heading}
        description={p.closing.description}
        primary={{ href: whatsappHref(p.closing.message), label: p.closing.cta, external: true }}
        secondary={{ href: `/${lang}/materials#brands`, label: p.closing.secondary }}
      />
    </PageShell>
  );
}
