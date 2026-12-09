import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { MoodboardButton } from "@/components/moodboard/MoodboardButton";
import { Hero } from "@/components/home/Hero";
import { Introduction } from "@/components/home/Introduction";
import { OptionsSection } from "@/components/home/OptionsSection";
import { Values } from "@/components/home/Values";
import { Walkthrough } from "@/components/home/Walkthrough";
import { LocationMap } from "@/components/home/location/LocationMap";
import { INSTAGRAM_URL, MAPS_URL, PHONE_E164 } from "@/lib/contact";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { PROJECTS } from "@/lib/projects";
import { BRAND_ASSETS, aboutLead } from "@/lib/brands";
import { brandId } from "@/lib/products";
import { eventCards } from "@/lib/events";
import { renderTime } from "@/lib/now";
import { EventsPreview } from "@/components/home/EventsPreview";
import { HomeTransitions } from "@/components/home/HomeTransitions";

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
 * A summary of the whole site, black and white in turn: Hero → Introduction (black) →
 * Around Sajiwa, the map (white) → Values (black) → Walkthrough (white) → Brands &
 * Materials (black) → Projects (white) → Events & Activity (black) → Footer (black). One
 * idea per section and one photo at a time: the client found photos stacked on background
 * photos tiring.
 */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [t, now] = await Promise.all([getDictionary(lang), renderTime()]);
  const ev = t.pages.events;

  const brands = t.brandList.items.map((b) => {
    const id = brandId(b.name);
    return { name: b.name, text: aboutLead(b.about), image: BRAND_ASSETS[id].photo!.src, href: `/${lang}/brands/${id}` };
  });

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

        {/* cream behind the card: Values opens out of the map's cream ground (see HomeTransitions) */}
        <div className="bg-cream">
          <Values lang={lang} t={t.values} />
        </div>

        <Walkthrough t={t.walkthrough} />

        <OptionsSection
          id="MaterialOptions"
          tone="dark"
          items={brands}
          title={t.materialOptions.bigTitle}
          stat={{ value: String(brands.length), label: t.materialOptions.stat.label }}
          cta={{ href: `/${lang}/materials`, label: t.materialOptions.cta }}
          itemCta={t.materialOptions.itemCta}
        />

        <OptionsSection
          id="ProjectOptions"
          mediaSide="left"
          items={PROJECTS.filter((p) => p.featured).map((p) => {
            const copy = (t.projects.items as Record<string, { name: string; scope: string }>)[p.slug];
            return {
              name: copy.name,
              text: `${p.brands.map((b) => t.brandList.items[b].name).join(" & ")} · ${copy.scope}`,
              image: p.photos[0].src,
              href: `/${lang}/projects/${p.slug}`,
            };
          })}
          title={t.projectOptions.bigTitle}
          stat={{ value: String(PROJECTS.length), label: t.projectOptions.stat.label }}
          cta={{ href: `/${lang}/projects`, label: t.projectOptions.cta }}
          itemCta={t.projectOptions.itemCta}
        />

        <EventsPreview
          events={eventCards(lang, t.events.items)}
          serverNow={now}
          href={`/${lang}/events`}
          instagram={INSTAGRAM_URL}
          labels={{
            ...t.homeEvents,
            kicker: t.nav.events,
            types: ev.board.types,
            type: ev.board.type,
            ended: ev.board.ended,
            all: ev.detail.back,
            follow: ev.follow.cta,
          }}
        />
        <HomeTransitions />
      </main>
      <Footer lang={lang} nav={t.nav} t={t.footer} waMessage={t.whatsapp.message} bookLabel={t.whatsapp.label} />
      <WhatsAppButton label={t.whatsapp.label} message={t.whatsapp.message} />
      <MoodboardButton lang={lang} label={t.moodboard.button} countLabel={t.moodboard.buttonCount} />
    </>
  );
}
