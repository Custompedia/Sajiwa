import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { CtaSection } from "@/components/page/CtaSection";
import { Projects } from "@/components/home/Projects";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.projects;
  return pageMetadata({ lang, page: "projects", title: meta.title, description: meta.description });
}

/** Projects: every project with a filter, then a closing call to action. */
export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.projects;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/projects/sunseeker.webp"
        shade={0.5}
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
      />
      <Projects t={t.projects} />
      <CtaSection
        id="Start"
        image="/home/dim/consultation.webp"
        kicker={p.closing.kicker}
        heading={p.closing.heading}
        description={p.closing.description}
        primary={{ href: whatsappHref(p.closing.message), label: p.closing.cta, external: true }}
        secondary={{ href: `/${lang}/materials#brands`, label: p.closing.secondary }}
      />
    </PageShell>
  );
}
