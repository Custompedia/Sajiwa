import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { MoodboardButton } from "@/components/moodboard/MoodboardButton";
import { Hero } from "@/components/home/Hero";
import { Introduction } from "@/components/home/Introduction";
import { FeatureSection } from "@/components/home/FeatureSection";
import { OptionsSection } from "@/components/home/OptionsSection";
import { Values } from "@/components/home/Values";
import { Walkthrough } from "@/components/home/Walkthrough";
import { Services } from "@/components/home/Services";
import { Events } from "@/components/home/Events";
import { LocationMap } from "@/components/home/location/LocationMap";
import { INSTAGRAM_URL, MAPS_URL, PHONE_E164 } from "@/lib/contact";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { PROJECTS } from "@/lib/projects";

/*
 * Hero intro video (sketch → white model → real facade), 15.6 s, built from the
 * Codex keyframes + render script in assets-src/hero/. Mobile is a portrait crop.
 */
const HERO_VIDEO = [
  { src: "/home/hero-av1.mp4", type: 'video/mp4; codecs="av01.0.08M.08"' }, // 2.5 MB
  { src: "/home/hero.mp4", type: 'video/mp4; codecs="avc1.640029"' }, // 4.0 MB, plays everywhere
];
const HERO_VIDEO_MOBILE = [
  { src: "/home/hero-m-av1.mp4", type: 'video/mp4; codecs="av01.0.05M.08"' }, // 0.9 MB
  { src: "/home/hero-m.mp4", type: 'video/mp4; codecs="avc1.640028"' }, // 1.1 MB
];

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
    "/home/showroom/atrium-court.webp",
    "/home/dim/stone-gallery.webp",
    "/home/dim/material-library.webp",
    "/home/showroom/meeting-table.webp",
  ];

  // Structured data for search engines and maps: who and where the showroom is.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${SITE_URL}/#showroom`,
    name: SITE_NAME,
    description: t.meta.description,
    url: `${SITE_URL}/${lang}`,
    image: SITE_URL + OG_IMAGE.url,
    logo: `${SITE_URL}/icon-512.png`,
    telephone: PHONE_E164,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jalan Puri Arga Golf, BSB City",
      addressLocality: "Semarang",
      addressRegion: "Jawa Tengah",
      addressCountry: "ID",
    },
    // the Google Maps "Sajiwa Gallery" pin (same point the location map is built around)
    geo: { "@type": "GeoCoordinates", latitude: -7.0392078, longitude: 110.3297333 },
    hasMap: MAPS_URL,
    sameAs: [INSTAGRAM_URL],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Header lang={lang} nav={t.nav} />
      <main className="w-full overflow-x-clip">
        <Hero
          src={HERO_VIDEO}
          mobileSrc={HERO_VIDEO_MOBILE}
          poster="/home/hero-poster.jpg"
          mobilePoster="/home/hero-poster-m.jpg"
          title={t.hero.title}
          loadingLabel={t.hero.loading}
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
          cta={{ href: `/${lang}/materials`, label: t.materialsFeature.cta }}
          flip
        />
        <OptionsSection
          id="MaterialOptions"
          items={t.materialOptions.items.map((it, i) => ({ ...it, image: materialImages[i] }))}
          bigTitle={t.materialOptions.bigTitle}
          stat={t.materialOptions.stat}
          cta={{ href: `/${lang}/materials`, label: t.materialOptions.cta }}
        />

        <FeatureSection
          id="Projects"
          background="/home/projects/sun-seeker-house/1.webp"
          card="/home/projects/padma-piazza/1.webp"
          kicker={t.projectsFeature.kicker}
          heading={t.projectsFeature.heading}
          description={t.projectsFeature.description}
          cta={{ href: `/${lang}/projects`, label: t.projectsFeature.cta }}
        />
        <OptionsSection
          id="ProjectOptions"
          tone="dark"
          items={PROJECTS.filter((p) => p.featured).map((p) => {
            const copy = (t.projects.items as Record<string, { name: string; scope: string }>)[p.slug];
            return {
              name: copy.name,
              text: `${p.brands.map((b) => t.brandList.items[b].name).join(" & ")} · ${copy.scope}`,
              image: p.photos[0].src,
              href: `/${lang}/projects/${p.slug}`,
            };
          })}
          bigTitle={t.projectOptions.bigTitle}
          stat={{ value: String(PROJECTS.length), label: t.projectOptions.stat.label }}
          cta={{ href: `/${lang}/projects`, label: t.projectOptions.cta }}
          itemCta={t.projectOptions.itemCta}
        />

        <Values lang={lang} t={t.values} />

        <FeatureSection
          id="Showroom"
          background="/home/dim/atrium-stairs.webp"
          backgroundClassName="object-[40%_50%] max-md:top-1/2"
          card="/home/showroom/consult-corner.webp"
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
        {/* the next event (deck: "Event terdekat"), on cream between the black Services and footer */}
        <Events lang={lang} t={t.events} />
      </main>
      <Footer lang={lang} nav={t.nav} t={t.footer} waMessage={t.whatsapp.message} bookLabel={t.whatsapp.label} />
      <WhatsAppButton label={t.whatsapp.label} message={t.whatsapp.message} />
      <MoodboardButton lang={lang} label={t.moodboard.button} countLabel={t.moodboard.buttonCount} />
    </>
  );
}
