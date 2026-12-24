import type { Locale } from "@/i18n/config";
import type { Snapshot } from "@/lib/cms";
import { coverOf } from "@/lib/projects";
import { OptionsSection } from "./OptionsSection";

/** The home page's projects ("Tampil di Beranda" in the CMS). */
export function HomeProjects({ lang, cms }: { lang: Locale; cms: Snapshot }) {
  const { projects, projectsPage, brands, media } = cms;
  const nameOf = (slug: string) => brands.find((b) => b.slug === slug)?.name;
  const { home } = projectsPage;
  const featured = projects.filter((p) => p.featured);
  if (!featured.length) return null;
  return (
    <OptionsSection
      id="ProjectOptions"
      mediaSide="left"
      items={featured.map((p) => ({
        name: p.title[lang],
        text: `${p.brands.map(nameOf).join(" & ")} · ${p.scope[lang]}`,
        image: coverOf(p, media).src,
        href: `/${lang}/projects/${p.slug}`,
      }))}
      title={home.title[lang]}
      stat={{ value: String(projects.length), label: home.stat[lang] }}
      cta={{ href: `/${lang}/projects`, label: home.cta[lang] }}
      itemCta={home.itemCta[lang]}
    />
  );
}
