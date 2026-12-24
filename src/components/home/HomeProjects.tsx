import type { Locale } from "@/i18n/config";
import { getCms } from "@/lib/cms";
import { visitTime } from "@/lib/cms/view";
import { coverOf } from "@/lib/projects";
import { OptionsSection } from "./OptionsSection";

/** The home page's projects ("Tampil di Beranda" in the CMS), read on every visit. Goes in a <Suspense>. */
export async function HomeProjects({ lang }: { lang: Locale }) {
  await visitTime();
  const { projects, projectsPage, brands, media } = await getCms();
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

/** Its place until it arrives: the section's white ground, about as tall. */
export const HomeProjectsFallback = () => <section aria-hidden className="min-h-screen bg-white max-lg:min-h-[72rem]" />;
