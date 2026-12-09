import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { whatsappHref } from "@/lib/contact";
import { AboutIntro } from "@/components/page/AboutIntro";
import { AboutStory } from "@/components/page/AboutStory";
import { AboutPurpose } from "@/components/page/AboutPurpose";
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
 * About, told after the launch post on Instagram (bysajiwa, Nov 2026) and
 * the brand guide, alternating white and black: what Sajiwa is, its name and
 * its mark (white) → every material has a role (black) → materials up close
 * (white) → who we work with (black) → the showroom (white, its collage
 * opening into a full-screen photo) → an invitation to visit (white), then
 * the black footer.
 */
export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.about;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero image="/home/about/facade-grown.webp" position="50% 60%" kicker={p.hero.kicker} title={p.hero.title} description={p.hero.description} />
      <AboutIntro t={p.intro} />
      <AboutStory t={p.background} images={["/home/intro/entrance.webp", "/home/intro/stone-gallery.webp"]} />
      <AboutPurpose t={p.purpose} />
      <AboutAudience t={p.audience} images={[{ src: "/home/showroom/products/sintered-stone-panel-display.webp", position: "65% 50%" }, { src: "/home/showroom/consult-corner.webp" }, { src: "/home/showroom/products/timber-wall-and-ceiling-panelling.webp", position: "45% 50%" }, { src: "/home/about/arrival-facade.webp", position: "62% 50%" }, { src: "/home/showroom/lounge-table.webp", position: "52% 50%" }, { src: "/home/materials/gallery/grey-decking-and-stair-treads-2.webp" }]} />
      <AboutBuilding t={p.building} images={BUILDING} />
      <AboutClosing t={p.closing} visit={whatsappHref(t.whatsapp.message)} next={{ href: `/${lang}/materials`, title: t.nav.materials, image: "/home/about/samples.webp" }} />
    </PageShell>
  );
}
