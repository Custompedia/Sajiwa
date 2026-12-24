import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import type { Preview } from "@/lib/cms";
import { careersCopy, competencyNames, departmentLabel } from "@/lib/cms/copy";
import { photoPosition, photoSrc } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { applyLinks, roleAnchor } from "@/lib/careers";
import { lines } from "@shared/content";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { CareersIntro } from "@/components/page/CareersIntro";
import { CareersValues } from "@/components/page/CareersValues";
import { CareersBenefits } from "@/components/page/CareersBenefits";
import { CareersProcess } from "@/components/page/CareersProcess";
import { CareersOpenings, type OpeningRow } from "@/components/page/CareersOpenings";
import { PreviewBar } from "@/components/page/PreviewBar";

/** Rendered on every visit from the CMS, like the events page: it waits for the content instead of showing a placeholder. */
export const instant = false;

/** The drafts this page can preview: its own settings, or one role among the live ones. */
const shows = (p: Preview) => p.kind === "role" || (p.kind === "page" && p.ref === "careers");

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/careers">): Promise<Metadata> {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = snapshot.careers;
  const metadata = pageMetadata({ lang, page: "careers", title: meta.title[lang], description: meta.description[lang] });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/**
 * Careers, a skeleton for the client (Dec 2026), told in the order of
 * custompedia.agency/careers in Sajiwa's own look, with the vision, mission and
 * core values (IDEAS) from SAJIWA's own document, alternating white and black:
 * hero → vision and mission (white) → the core values (black) → what you get
 * (white) → how we hire (black) → open roles and the open application
 * (white), then the black footer. Text, photos and roles come from the CMS.
 */
export default async function CareersPage({ params, searchParams }: PageProps<"/[lang]/careers">) {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { careers, media } = snapshot;
  // applications go to the site's own number unless Careers has another
  const apply = { ...careers.apply, whatsapp: careers.apply.whatsapp || snapshot.site.contact.whatsapp };
  const p = careersCopy(t.pages.careers, careers, lang);
  const o = p.openings;
  const date = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

  const roles: OpeningRow[] = [...snapshot.roles]
    .sort((a, b) => b.posted.localeCompare(a.posted))
    .map((role) => {
      const title = role.title[lang];
      return {
        id: roleAnchor(role.slug),
        title,
        summary: role.summary[lang],
        responsibilities: lines(role.duties[lang]),
        requirements: lines(role.qualifications[lang]),
        meta: [departmentLabel(careers, role.department, lang), o.types[role.type], o.arrangements[role.arrangement], role.location].filter((m): m is string => Boolean(m)),
        competencies: competencyNames(careers, role.competencies),
        posted: o.posted.replace("{date}", date.format(new Date(`${role.posted}T12:00:00+07:00`))),
        example: role.example,
        apply: applyLinks(apply, { message: o.message.replace("{role}", title), subject: o.subject.replace("{role}", title) }),
      };
    });

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <PageHero
        image={photoSrc(careers.hero.photo.id, media)}
        position={photoPosition(careers.hero.photo.focus)}
        shade={0.45}
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: "#posisi", label: p.hero.cta, arrow: "down" }}
      />
      <CareersIntro t={p.intro} />
      <CareersValues t={p.values} />
      <CareersBenefits t={p.benefits} image={{ src: photoSrc(careers.benefits.photo.id, media), position: photoPosition(careers.benefits.photo.focus) }} example={careers.benefits.example} />
      <CareersProcess t={p.process} />
      <CareersOpenings t={o} roles={roles} open={applyLinks(apply, { message: o.open.message, subject: o.open.subject })} />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
