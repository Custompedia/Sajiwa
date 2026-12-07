import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { AboutStory } from "@/components/page/AboutStory";
import { AboutName } from "@/components/page/AboutName";
import { AboutPurpose } from "@/components/page/AboutPurpose";
import { AboutMark } from "@/components/page/AboutMark";
import { AboutBuilding } from "@/components/page/AboutBuilding";
import { AboutAudience } from "@/components/page/AboutAudience";
import { AboutClosing } from "@/components/page/AboutClosing";

// Index-matched to pages.about.building.imageAlts; the first is the building that opens out to fill the screen.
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
 * About as a short walk through the SAJIWA brand guide, alternating black
 * and white: story (black) → the name (white) → the mark (black) → what we do (white) →
 * who we work with (black) → the building (white, its collage opening into a
 * full-screen photo) → one heart (black), then the black footer.
 */
export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.about;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero image="/home/about/facade-grown.webp" position="50% 60%" kicker={p.hero.kicker} title={p.hero.title} description={p.hero.description} />
      <AboutStory t={p.background} images={["/home/intro/entrance.webp", "/home/intro/stone-gallery.webp"]} />
      <AboutName t={p.name} />
      <AboutMark t={p.mark} />
      <AboutPurpose t={p.purpose} />
      <AboutAudience t={p.audience} images={[{ src: "/home/showroom/products/sintered-stone-panel-display.webp", position: "65% 50%" }, { src: "/home/showroom/products/finish-sample-plates.webp" }, { src: "/home/showroom/products/timber-wall-and-ceiling-panelling.webp", position: "45% 50%" }, { src: "/home/about/arrival-facade.webp", position: "62% 50%" }, { src: "/home/showroom/lounge-table.webp", position: "52% 50%" }, { src: "/home/materials/gallery/grey-decking-and-stair-treads-2.webp" }]} />
      <AboutBuilding t={p.building} images={BUILDING} />
      <AboutClosing t={p.closing} next={{ href: `/${lang}/materials`, title: t.nav.materials, image: "/home/about/samples.webp" }} />
    </PageShell>
  );
}
