import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { AboutBackground } from "@/components/page/AboutBackground";
import { AboutName } from "@/components/page/AboutName";
import { AboutConcept } from "@/components/page/AboutConcept";
import { AboutMark } from "@/components/page/AboutMark";
import { AboutBuilding } from "@/components/page/AboutBuilding";
import { AboutClosing } from "@/components/page/AboutClosing";

// Index-matched to pages.about.building.imageAlts; the first is the facade the collage zooms into.
const BUILDING = [
  { src: "/home/about/facade-grown.webp", position: "50% 60%" },
  { src: "/home/about/entrance.webp", position: "50% 60%" },
  { src: "/home/about/exterior-bloom.webp", position: "40% 50%" },
  { src: "/home/about/arrival-empty.webp" },
  { src: "/home/about/atrium-empty.webp", position: "60% 50%" },
  { src: "/home/dim/atrium-stairs.webp" },
  { src: "/home/showroom/wood-doors.webp" },
];

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.about;
  return pageMetadata({ lang, page: "about", title: meta.title, description: meta.description });
}

/**
 * About as the SAJIWA brand book come alive, one guide chapter per surface:
 * background (taupe) → the name (cream) → the concept (terracotta) → the mark
 * (black) → the building (cream) → one heart (terracotta), then the black footer.
 */
export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.about;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/about/facade-grown.webp"
        position="50% 60%"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: `/${lang}/showroom`, label: p.hero.cta }}
      />
      <AboutBackground t={p.background} images={["/home/about/samples.webp", "/home/about/terrazzo.webp"]} />
      <AboutName t={p.name} image="/home/dim/conversation.webp" />
      <AboutConcept t={p.concept} />
      <AboutMark t={p.mark} image="/home/about/mark.webp" />
      <AboutBuilding t={p.building} images={BUILDING} />
      <AboutClosing
        t={p.closing}
        next={{ href: `/${lang}/materials`, title: t.nav.materials, image: "/home/dim/stone-gallery.webp" }}
        visitHref={`/${lang}/showroom`}
      />
    </PageShell>
  );
}
