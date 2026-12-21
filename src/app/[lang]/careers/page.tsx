import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { applyLinks, BENEFITS_EXAMPLE, ROLE_LOCATION, ROLES, roleAnchor } from "@/lib/careers";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { CareersIntro } from "@/components/page/CareersIntro";
import { CareersValues } from "@/components/page/CareersValues";
import { CareersBenefits } from "@/components/page/CareersBenefits";
import { CareersProcess } from "@/components/page/CareersProcess";
import { CareersOpenings, type OpeningRow } from "@/components/page/CareersOpenings";

export async function generateMetadata({ params }: PageProps<"/[lang]/careers">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.careers;
  return pageMetadata({ lang, page: "careers", title: meta.title, description: meta.description });
}

/**
 * Careers, a skeleton for the client (Dec 2026), told in the order of
 * custompedia.agency/careers in Sajiwa's own look, with the vision, mission and
 * core values (IDEAS) from SAJIWA's own document, alternating white and black:
 * hero → vision and mission (white) → the core values (black) → what you get
 * (white) → how we hire (black) → open roles and the open application
 * (white), then the black footer. Every role is an example for now
 * (src/lib/careers.ts).
 */
export default async function CareersPage({ params }: PageProps<"/[lang]/careers">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.careers;
  const o = p.openings;
  const date = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

  const roles: OpeningRow[] = [...ROLES]
    .sort((a, b) => b.posted.localeCompare(a.posted))
    .map((role) => {
      const copy = p.roles[role.slug as keyof typeof p.roles];
      return {
        id: roleAnchor(role.slug),
        title: copy.title,
        summary: copy.summary,
        responsibilities: copy.responsibilities,
        requirements: copy.requirements,
        meta: [o.departments[role.department], o.types[role.type], o.arrangements[role.arrangement], ROLE_LOCATION],
        competencies: role.competencies,
        posted: o.posted.replace("{date}", date.format(new Date(`${role.posted}T12:00:00+07:00`))),
        example: Boolean(role.example),
        apply: applyLinks({ message: o.message.replace("{role}", copy.title), subject: o.subject.replace("{role}", copy.title) }),
      };
    });

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/showroom/consult-corner.webp"
        position="50% 60%"
        shade={0.45}
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: "#posisi", label: p.hero.cta, arrow: "down" }}
      />
      <CareersIntro t={p.intro} />
      <CareersValues t={p.values} />
      <CareersBenefits t={p.benefits} image={{ src: "/home/walkthrough/lounge.webp", position: "55% 50%" }} example={BENEFITS_EXAMPLE} />
      <CareersProcess t={p.process} />
      <CareersOpenings t={o} roles={roles} open={applyLinks({ message: o.open.message, subject: o.open.subject })} />
    </PageShell>
  );
}
