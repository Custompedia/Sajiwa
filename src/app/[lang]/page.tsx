import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { Hero } from "@/components/home/Hero";
import { Introduction } from "@/components/home/Introduction";
import { FeatureSection } from "@/components/home/FeatureSection";
import { OptionsSection } from "@/components/home/OptionsSection";
import { Values } from "@/components/home/Values";
import { Walkthrough } from "@/components/home/Walkthrough";
import { Services } from "@/components/home/Services";
import { LocationMap } from "@/components/home/location/LocationMap";

/*
 * Hero intro video (sketch → white model → real facade), 15.6 s, built from the
 * Codex keyframes + render script in assets-src/hero/. Mobile is a portrait crop.
 */
const HERO_VIDEO = "/home/hero.mp4";
const HERO_VIDEO_MOBILE = "/home/hero-m.webm";

const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Sajiwa+Gallery+BSB+City+Semarang";

/*
 * Section order follows the reference homepage:
 * Hero → Introduction → Location → Around (map) → Residences → Options →
 * Business → Options → Roots → Amenities → Options → Horizontal → Installment → Footer
 */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  const materialImages = [
    "/home/dim/stone-gallery.webp",
    "/home/materials/panels.webp",
    "/home/dim/experience-corridor.webp",
    "/home/materials/terrazzo.webp",
    "/home/dim/material-library.webp",
  ];
  const showroomImages = [
    "/home/dim/entrance.webp",
    "/home/dim/atrium-stairs.webp",
    "/home/dim/stone-gallery.webp",
    "/home/dim/material-library.webp",
    "/home/dim/meeting-room.webp",
  ];

  return (
    <>
      <Header lang={lang} nav={t.nav} />
      <main className="w-full overflow-x-clip">
        <Hero
          src={HERO_VIDEO}
          mobileSrc={HERO_VIDEO_MOBILE}
          poster="/home/hero-poster.jpg"
          mobilePoster="/home/hero-poster-m.jpg"
          title={t.hero.title}
        />
        <Introduction lang={lang} t={t.intro} />

        <FeatureSection
          id="LocationIntro"
          background="/home/values/exterior-side.webp"
          card="/home/hero/building.webp"
          kicker={t.location.kicker}
          heading={t.location.heading}
          description={t.location.description}
          cta={{ href: MAPS_URL, label: t.location.cta }}
        />

        <LocationMap
          kicker={t.around.kicker}
          siteLabel={t.around.siteLabel}
          heading={t.around.heading}
          description={t.around.description}
          cta={{ href: MAPS_URL, label: t.around.directions }}
          places={[
            { name: "SPBU Pertamina BSB Barat" },
            { name: "Wisma BCA BSB" },
            { name: "Basilia Point BSB City" },
            { name: "Virgin Cake & Bakery BSB" },
            { name: "Suzuki BSB City" },
            { name: "Halmahera Music BSB" },
          ]}
        />

        <FeatureSection
          id="Materials"
          background="/home/dim/stone-gallery.webp"
          card="/home/materials/terrazzo-wall.webp"
          kicker={t.materialsFeature.kicker}
          heading={t.materialsFeature.heading}
          description={t.materialsFeature.description}
          cta={{ href: `/${lang}/brands`, label: t.materialsFeature.cta }}
          flip
        />
        <OptionsSection
          id="MaterialOptions"
          items={t.materialOptions.items.map((it, i) => ({ ...it, image: materialImages[i] }))}
          bigTitle={t.materialOptions.bigTitle}
          stat={t.materialOptions.stat}
          cta={{ href: `/${lang}/brands`, label: t.materialOptions.cta }}
        />

        <FeatureSection
          id="Projects"
          background="/home/projects/sunseeker.webp"
          card="/home/projects/padma.webp"
          kicker={t.projectsFeature.kicker}
          heading={t.projectsFeature.heading}
          description={t.projectsFeature.description}
          cta={{ href: `/${lang}/projects`, label: t.projectsFeature.cta }}
        />
        <OptionsSection
          id="ProjectOptions"
          tone="dark"
          items={t.projects.items.map((p) => ({
            name: p.name,
            text: `${p.type} · ${p.brand}`,
            image: `/home/projects/${p.image}.webp`,
          }))}
          bigTitle={t.projectOptions.bigTitle}
          stat={t.projectOptions.stat}
          cta={{ href: `/${lang}/projects`, label: t.projectOptions.cta }}
        />

        <Values lang={lang} t={t.values} />

        <FeatureSection
          id="Showroom"
          background="/home/showroom/corridor.webp"
          card="/home/dim/meeting-room.webp"
          kicker={t.showroomFeature.kicker}
          heading={t.showroomFeature.heading}
          description={t.showroomFeature.description}
          cta={{ href: `/${lang}/showroom`, label: t.showroomFeature.cta }}
          flip
        />
        <OptionsSection
          id="ShowroomOptions"
          items={t.showroomOptions.items.map((it, i) => ({ ...it, image: showroomImages[i] }))}
          bigTitle={t.showroomOptions.bigTitle}
          stat={t.showroomOptions.stat}
          cta={{ href: `https://wa.me/6282260393160`, label: t.showroomOptions.cta, external: true }}
        />

        <Walkthrough t={t.walkthrough} />
        <Services t={t.services} waMessage={t.whatsapp.message} />
      </main>
      <Footer lang={lang} nav={t.nav} t={t.footer} waMessage={t.whatsapp.message} bookLabel={t.whatsapp.label} />
      <WhatsAppButton label={t.whatsapp.label} message={t.whatsapp.message} />
    </>
  );
}
