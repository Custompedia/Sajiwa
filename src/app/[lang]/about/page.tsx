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
import { AboutPurpose } from "@/components/page/AboutPurpose";
import { AboutMark } from "@/components/page/AboutMark";
import { AboutBuilding } from "@/components/page/AboutBuilding";
import { AboutAudience } from "@/components/page/AboutAudience";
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

// Index-matched to pages.about.audience.items: architects, interior designers, project owners, developers, homeowners, contractors.
const AUDIENCE = [
  { src: "/home/materials/gallery/grey-decking-and-stair-treads-3.webp", position: "45% 50%" },
  { src: "/home/materials/gallery/colour-profile-wall-4.webp", position: "76% 50%" },
  { src: "/home/materials/gallery/red-stone-table-top-3.webp", position: "52% 50%" },
  { src: "/home/materials/gallery/grey-stone-facade-cladding-2.webp", position: "48% 50%" },
  { src: "/home/materials/gallery/perforated-timber-wall-panel-3.webp", position: "55% 50%" },
  { src: "/home/showroom/products/sintered-stone-panel-display.webp", position: "62% 50%" },
];

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.about;
  return pageMetadata({ lang, page: "about", title: meta.title, description: meta.description });
}

/**
 * About as the SAJIWA brand book come alive, one guide chapter per surface
 * (no two neighbours alike): background (black) → the name (cream) → the
 * concept (terracotta) → what we do (cream) → the mark (black) → the building
 * (cream) → who we work with (taupe) → one heart (terracotta), then the black
 * footer.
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
      <AboutName t={p.name} image="/home/showroom/consult-corner.webp" />
      <AboutConcept t={p.concept} />
      <AboutPurpose t={p.purpose} />
      <AboutMark t={p.mark} image="/home/about/mark.webp" />
      <AboutBuilding t={p.building} images={BUILDING} />
      <AboutAudience t={p.audience} images={AUDIENCE} />
      <AboutClosing
        t={p.closing}
        next={{ href: `/${lang}/materials`, title: t.nav.materials, image: "/home/dim/stone-gallery.webp" }}
        visitHref={`/${lang}/showroom`}
      />
    </PageShell>
  );
}
