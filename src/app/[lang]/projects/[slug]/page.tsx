import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { PRODUCTS, brandId, productIndex } from "@/lib/products";
import { PROJECTS, coverFor, findProject, loopFor, type Project } from "@/lib/projects";
import imageManifest from "@/lib/image-manifest.json";
import { PageShell } from "@/components/page/PageShell";
import { ProjectDetail } from "@/components/page/ProjectDetail";
import { ProjectsMore } from "@/components/page/ProjectsMore";
import type { ProjectCardData } from "@/components/page/ProjectCard";

/*
 * The page reads `slug` at the top and calls notFound() for unknown slugs (the
 * 404 status itself is set in src/proxy.ts), like the product and event
 * pages; every slug is prerendered, so we opt out of the instant-navigation check.
 */
export const instant = false;

/** `spec`: what the brand's own portfolio states it supplied (see the entry's comment in src/lib/projects.ts). */
type ProjectCopy = { name: string; scope: string; spec?: string; text: string; alts: string[] };

const MANIFEST: Record<string, { w: number; h: number }> = imageManifest;

/** Every locale × project; the locales come from the [lang] layout. */
export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

async function load(params: PageProps<"/[lang]/projects/[slug]">["params"]) {
  const { lang, slug } = await params;
  const project = findProject(slug);
  if (!hasLocale(lang) || !project) return null;
  const t = await getDictionary(lang);
  const items = t.projects.items as Record<string, ProjectCopy>;
  return { lang, project, t, items, copy: items[slug] };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { lang, project, copy } = data;
  const cover = project.photos[0].src;
  return pageMetadata({
    lang,
    page: `projects/${project.slug}`,
    title: `${copy.name} - SAJIWA`,
    description: copy.text,
    image: { url: cover, width: MANIFEST[cover]?.w, height: MANIFEST[cover]?.h, alt: copy.alts[0] },
  });
}

/**
 * Up to three more by the project's brands, starting after this one so each
 * page shows a different set, topped up with other brands' projects.
 * `sameBrand` is false once another brand's project is in.
 */
function more(project: Project, lang: Locale, items: Record<string, ProjectCopy>) {
  const n = PROJECTS.length;
  const index = PROJECTS.indexOf(project);
  const after = Array.from({ length: n - 1 }, (_, k) => PROJECTS[(index + 1 + k) % n]);
  const own = after.filter((p) => p.brands.some((b) => project.brands.includes(b))).slice(0, 3);
  const others = after.filter((p) => !own.includes(p)).slice(0, 3 - own.length);
  const cards: ProjectCardData[] = [...own, ...others].map((p) => ({
    href: `/${lang}/projects/${p.slug}`,
    name: items[p.slug].name,
    scope: items[p.slug].scope,
    place: p.place,
    image: coverFor(p, p.brands[0]),
    loop: p.video ? loopFor(p.slug) : undefined,
  }));
  return { cards, sameBrand: others.length === 0 };
}

/** schema.org CreativeWork: the finished project, its photos, and the brands behind it. */
function projectJsonLd(project: Project, lang: Locale, copy: ProjectCopy, t: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: copy.name,
    description: copy.text,
    url: `${SITE_URL}/${lang}/projects/${project.slug}`,
    inLanguage: lang,
    image: project.photos.map((p) => SITE_URL + p.src),
    about: project.brands.map((b) => ({ "@type": "Brand", name: t.brandList.items[b].name })),
    ...(project.place ? { locationCreated: { "@type": "Place", name: project.place } } : {}),
    isPartOf: { "@type": "CollectionPage", url: `${SITE_URL}/${lang}/projects` },
  };
}

/** One project: brand and title, the cover, the description and facts, the other photos, the brand behind it, then more projects. */
export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const data = await load(params);
  if (!data) notFound();
  const { lang, project, t, items, copy } = data;
  const p = t.pages.projects;
  const d = p.detail;
  const brands = project.brands.map((b) => ({ ...t.brandList.items[b], id: brandId(t.brandList.items[b].name) }));
  const lines = t.projects.brands as Record<string, string>;
  const list = `/${lang}/projects`;
  const { cards, sameBrand } = more(project, lang, items);
  const used = project.products?.map((slug) => {
    const i = productIndex(slug);
    return { href: `/${lang}/materials/${slug}`, name: t.products.items[i].name, src: PRODUCTS[i].image, position: PRODUCTS[i].position };
  });

  return (
    <PageShell lang={lang} t={t}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(project, lang, copy, t)).replace(/</g, "\\u003c") }} />
      <ProjectDetail
        breadcrumb={{
          label: d.breadcrumb,
          items: [{ href: list, label: t.nav.projects }, ...brands.map((b) => ({ href: `${list}#brand-${b.id}`, label: b.name }))],
        }}
        name={copy.name}
        meta={[copy.scope, project.place].filter(Boolean).join(" · ")}
        photos={project.photos.map((photo, i) => {
          const size = MANIFEST[photo.src];
          return { ...photo, alt: copy.alts[i], ratio: size ? size.w / size.h : 1.5 };
        })}
        labels={{ ...d.gallery, list: d.gallery.list.replace("{project}", copy.name), photos: d.photos }}
        video={project.video ? { loop: loopFor(project.slug), labels: d.video, beside: project.videoBeside } : undefined}
        lede={copy.text}
        facts={[
          { label: brands.length > 1 ? d.facts.brands : d.facts.brand, value: brands.map((b) => b.name).join(", ") },
          { label: d.facts.material, value: brands.map((b) => b.category).join(", ") },
          ...(project.place ? [{ label: d.facts.location, value: project.place }] : []),
          ...(project.capacity ? [{ label: d.facts.capacity, value: d.litres.replace("{n}", String(project.capacity)) }] : []),
          ...(copy.spec ? [{ label: d.facts.spec, value: copy.spec }] : []),
        ]}
        brand={{
          kicker: d.brandKicker,
          items: brands.map((b) => ({
            name: b.name,
            category: b.category,
            line: lines[b.id],
            link: { href: `/${lang}/materials#brand-${b.id}`, label: d.brandLink.replace("{brand}", b.name) },
          })),
          used: used?.length ? { label: d.used, items: used } : undefined,
        }}
      />
      <ProjectsMore
        title={sameBrand ? d.more.replace("{brand}", brands.map((b) => b.name).join(" & ")) : d.moreMixed}
        projects={cards}
        back={{ href: list, label: d.back }}
      />
    </PageShell>
  );
}
