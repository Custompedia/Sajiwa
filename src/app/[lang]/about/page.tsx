import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { AboutOpening } from "@/components/page/AboutOpening";
import { StoryPin } from "@/components/page/StoryPin";
import { ChapterStack } from "@/components/page/ChapterStack";
import { AboutPeople } from "@/components/page/AboutPeople";

// Index-matched to pages.about.building.chapters (facade, mark, arrival, inside).
const BUILDING = [
  { image: "/home/about/facade.webp", position: "62% 50%" },
  { image: "/home/about/mark.webp", position: "55% 50%" },
  { image: "/home/about/arrival.webp", position: "50% 50%" },
  { image: "/home/about/inside.webp", position: "62% 50%" },
];

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.about;
  return pageMetadata({ lang, page: "about", title: meta.title, description: meta.description });
}

/** About, after belgradearbor.rs/about-the-investor: opening → philosophy (pinned story) → the building → one heart. */
export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.about;
  const last = p.building.chapters.length - 1;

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
      <AboutOpening t={p.opening} images={["/home/about/entrance.webp", "/home/about/bench.webp"]} />
      <StoryPin
        id="Philosophy"
        tone="charcoal"
        t={{ ...p.story, link: { href: `/${lang}/brands`, label: p.story.link } }}
        images={["/home/about/samples.webp", "/home/about/consultation.webp", "/home/about/terrazzo.webp", "/home/about/meeting.webp"]}
      />
      <ChapterStack
        id="Building"
        tone="taupe"
        kicker={p.building.kicker}
        chapters={p.building.chapters.map((ch, i) => ({
          ...ch,
          ...BUILDING[i],
          link: i === last ? { href: `/${lang}/showroom`, label: p.building.cta } : undefined,
        }))}
      />
      <AboutPeople t={p.heart} image="/home/dim/conversation.webp" />
    </PageShell>
  );
}
