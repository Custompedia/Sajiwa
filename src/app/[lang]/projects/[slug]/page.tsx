import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_URL, pageMetadata } from "@/lib/site";
import type { Preview, Snapshot } from "@/lib/cms";
import { photoPosition, photoSrc, photoUrl } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { aboutLead } from "@/lib/brands";
import { materialCover } from "@/lib/catalogue";
import { photoSize, projectCard, rowPhoto, videoOf } from "@/lib/projects";
import type { ProjectContent } from "@shared/content";
import { PageShell } from "@/components/page/PageShell";
import { PreviewBar } from "@/components/page/PreviewBar";
import { ProjectDetail } from "@/components/page/ProjectDetail";
import { ProjectsMore } from "@/components/page/ProjectsMore";

/*
 * Rendered on every visit from the CMS, like the event pages: a new project has its page as soon as it is published.
 * It calls notFound() for unknown slugs (the 404 status itself is set in src/proxy.ts), so it opts out of the
 * instant-navigation check. No generateStaticParams on purpose: see events/[slug]/page.tsx.
 */
export const instant = false;

async function load({ params, searchParams }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  const { snapshot, preview } = await getView(searchParams, (p: Preview) => p.kind === "project" && p.ref === slug);
  const project = snapshot.projects.find((p) => p.slug === slug);
  if (!hasLocale(lang) || !project) return null;
  return { lang, project, snapshot, preview };
}

export async function generateMetadata(props: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const data = await load(props);
  if (!data) return {};
  const { lang, project, snapshot, preview } = data;
  const cover = project.photos[0];
  const src = photoSrc(cover?.id ?? "", snapshot.media);
  const size = photoSize(src);
  const metadata = pageMetadata({
    lang,
    page: `projects/${project.slug}`,
    title: `${project.title[lang]} - SAJIWA`,
    description: project.text[lang],
    // the site's own image while a draft has no photo
    image: cover && photoUrl(src).startsWith("/") ? { url: photoUrl(src), width: size?.w, height: size?.h, alt: cover.alt[lang] } : undefined,
  });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/**
 * Up to three more by the project's brands, starting after this one so each
 * page shows a different set, topped up with other brands' projects.
 * `sameBrand` is false once another brand's project is in.
 */
function more(project: ProjectContent, { projects, media }: Snapshot, lang: Locale) {
  const n = projects.length;
  const index = projects.indexOf(project);
  const after = Array.from({ length: n - 1 }, (_, k) => projects[(index + 1 + k) % n]);
  const own = after.filter((p) => p.brands.some((b) => project.brands.includes(b))).slice(0, 3);
  const others = after.filter((p) => !own.includes(p)).slice(0, 3 - own.length);
  return { cards: [...own, ...others].map((p) => projectCard(p, lang, media, p.brands[0])), sameBrand: others.length === 0 };
}

/** schema.org CreativeWork: the finished project, its photos, and the brands behind it. */
function projectJsonLd(project: ProjectContent, media: Snapshot["media"], lang: Locale, brands: { name: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title[lang],
    description: project.text[lang],
    url: `${SITE_URL}/${lang}/projects/${project.slug}`,
    inLanguage: lang,
    image: project.photos.map((p) => SITE_URL + photoUrl(photoSrc(p.id, media))),
    about: brands.map((b) => ({ "@type": "Brand", name: b.name })),
    ...(project.place ? { locationCreated: { "@type": "Place", name: project.place } } : {}),
    isPartOf: { "@type": "CollectionPage", url: `${SITE_URL}/${lang}/projects` },
  };
}

/** The catalogue pieces seen in the photos that are live, each linked to its page. */
const usedPieces = (slugs: string[], { materials, media }: Snapshot, lang: Locale) =>
  slugs.flatMap((slug) => {
    const m = materials.find((x) => x.slug === slug);
    if (!m) return [];
    const { src, position } = materialCover(m, media, lang);
    return [{ href: `/${lang}/materials/${slug}`, name: m.title[lang], src, position }];
  });

/** One project: brand and title, the cover, the description and facts, the other photos, the brand behind it, then more projects. */
export default async function ProjectPage(props: PageProps<"/[lang]/projects/[slug]">) {
  const data = await load(props);
  if (!data) notFound();
  const { lang, project, snapshot, preview } = data;
  const { media, projectsPage } = snapshot;
  const t = await getDictionary(lang);
  const d = t.pages.projects.detail;
  const name = project.title[lang];
  const scope = project.scope[lang];
  const spec = project.spec[lang];
  const brands = snapshot.brands.filter((b) => project.brands.includes(b.slug)).sort((a, b) => project.brands.indexOf(a.slug) - project.brands.indexOf(b.slug));
  const list = `/${lang}/projects`;
  const { cards, sameBrand } = more(project, snapshot, lang);
  const used = usedPieces(project.products, snapshot, lang);
  const loop = videoOf(project);
  const beside = project.photos.findIndex((p) => p.id === project.videoBeside);
  // a draft without photos yet still opens: one grey tile
  const photos = project.photos.length ? project.photos : [{ id: "", alt: { en: "", id: "" }, focus: { x: 50, y: 50 } }];

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      {!preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(project, media, lang, brands)).replace(/</g, "\\u003c") }} />}
      <ProjectDetail
        breadcrumb={{
          label: d.breadcrumb,
          items: [{ href: list, label: snapshot.site.nav.projects[lang] }, ...brands.map((b) => ({ href: `${list}#brand-${b.slug}`, label: b.name }))],
        }}
        name={name}
        meta={[scope, project.place].filter(Boolean).join(" · ")}
        photos={photos.map((photo, i) => ({ ...rowPhoto(photo, i, name, lang, media, d.photoAlt), position: photoPosition(photo.focus) }))}
        labels={{ ...d.gallery, list: d.gallery.list.replace("{project}", name), photos: d.photos }}
        video={loop ? { loop, labels: d.video, beside: beside < 0 ? undefined : beside } : undefined}
        lede={project.text[lang]}
        facts={[
          { label: brands.length > 1 ? d.facts.brands : d.facts.brand, value: brands.map((b) => b.name).join(", ") },
          { label: d.facts.material, value: brands.map((b) => b.category[lang]).join(", ") },
          ...(project.place ? [{ label: d.facts.location, value: project.place }] : []),
          ...(project.capacity ? [{ label: d.facts.capacity, value: d.litres.replace("{n}", String(project.capacity)) }] : []),
          ...(spec ? [{ label: d.facts.spec, value: spec }] : []),
        ]}
        brand={{
          kicker: d.brandKicker,
          items: brands.map((b) => ({
            name: b.name,
            category: b.category[lang],
            line: projectsPage.brands[b.slug]?.line[lang] || aboutLead(b.about[lang]),
            link: { href: `/${lang}/brands/${b.slug}`, label: d.brandLink.replace("{brand}", b.name) },
          })),
          used: used.length ? { label: d.used, items: used } : undefined,
        }}
      />
      {cards.length > 0 && (
        <ProjectsMore
          title={sameBrand ? d.more.replace("{brand}", brands.map((b) => b.name).join(" & ")) : d.moreMixed}
          projects={cards}
          back={{ href: list, label: d.back }}
        />
      )}
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
