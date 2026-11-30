import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { StorySection } from "@/components/page/StorySection";
import { PeopleSection } from "@/components/page/PeopleSection";
import { Values } from "@/components/home/Values";
import { Services } from "@/components/home/Services";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.about;
  return pageMetadata({ lang, page: "about", title: meta.title, description: meta.description });
}

/** About: story → values → services → people & partners. */
export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.about;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/values/exterior.webp"
        position="50% 60%"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: `/${lang}/showroom`, label: p.hero.cta }}
      />
      <StorySection t={p.story} images={["/home/hero/building.webp", "/home/intro/sign.webp"]} />
      <Values lang={lang} t={{ ...t.values, cta: p.valuesCta }} ctaHref={`/${lang}/showroom`} />
      <Services t={t.services} waMessage={t.whatsapp.message} />
      <PeopleSection t={p.people} partners={t.brandList.items.map((b) => b.name)} image="/home/dim/conversation.webp" />
    </PageShell>
  );
}
