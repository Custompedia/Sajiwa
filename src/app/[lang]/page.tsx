import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageShell } from "@/components/page/PageShell";
import { PreviewBar } from "@/components/page/PreviewBar";
import { Hero } from "@/components/home/Hero";
import { Introduction } from "@/components/home/Introduction";
import { Values } from "@/components/home/Values";
import { Walkthrough } from "@/components/home/Walkthrough";
import { LocationMap } from "@/components/home/location/LocationMap";
import type { Preview } from "@/lib/cms";
import { homeCopy } from "@/lib/cms/copy";
import { framedPhoto, photoSrc } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { contactOf } from "@/lib/contact";
import { OG_IMAGE, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/site";
import { HomeBrands } from "@/components/home/HomeBrands";
import { HomeEvents } from "@/components/home/HomeEvents";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeTransition } from "@/components/home/HomeTransitions";

/** Rendered on every visit from the CMS; see materials/page.tsx. */
export const instant = false;

/** The drafts this page can preview: its own settings, and the contact details and footer every page shares. */
const shows = (p: Preview) => p.kind === "page" && (p.ref === "home" || p.ref === "site");

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]">): Promise<Metadata> {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = snapshot.homePage;
  const metadata = pageMetadata({ lang, page: "", title: meta.title[lang], description: meta.description[lang] });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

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
export default async function Home({ params, searchParams }: PageProps<"/[lang]">) {
  const { snapshot, preview, now } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { homePage: page, site, media } = snapshot;
  const p = homeCopy(t, page, lang);
  const contact = contactOf(site);
  const { intro, values, walkthrough, around } = page;

  // Structured data for search engines and maps: who and where the showroom is.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${SITE_URL}/#showroom`,
    name: SITE_NAME,
    description: page.meta.description[lang],
    url: `${SITE_URL}/${lang}`,
    image: SITE_URL + OG_IMAGE.url,
    logo: `${SITE_URL}/icon-512.png`,
    telephone: contact.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.contact.street,
      addressLocality: site.contact.city,
      addressRegion: site.contact.region,
      addressCountry: "ID",
    },
    // the Google Maps "Sajiwa Gallery" pin (same point the location map is built around)
    geo: { "@type": "GeoCoordinates", latitude: -7.0392078, longitude: 110.3297333 },
    hasMap: contact.maps,
    sameAs: [contact.instagram],
  };

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero
        src={HERO_VIDEO}
        mobileSrc={HERO_VIDEO_MOBILE}
        poster="/home/hero-poster.jpg"
        mobilePoster="/home/hero-poster-m.jpg"
        title={p.hero.title}
        loadingLabel={p.hero.loading}
      />
      <Introduction
        lang={lang}
        t={p.intro}
        photos={{ tall1: photoSrc(intro.tall1.id, media), square1: photoSrc(intro.square1.id, media), tall2: photoSrc(intro.tall2.id, media), square2: photoSrc(intro.square2.id, media) }}
      />

      <LocationMap
        kicker={p.around.kicker}
        siteLabel={p.around.siteLabel}
        heading={p.around.heading}
        description={p.around.description}
        cta={{ href: contact.maps, label: p.around.directions }}
        places={around.places.map((name) => ({ name }))}
      />

      {/* cream behind the card: Values opens out of the map's cream ground (see HomeTransitions) */}
      <div className="bg-cream">
        <Values lang={lang} t={p.values} photos={[framedPhoto(values.wide, media), framedPhoto(values.tall, media)]} />
        <HomeTransition id="Values" />
      </div>

      <Walkthrough
        heading={walkthrough.heading[lang]}
        stops={walkthrough.stops.map((s) => ({ label: s.label[lang], alt: s.photo.alt[lang] || s.label[lang], ...framedPhoto(s.photo, media) }))}
      />

      <HomeBrands lang={lang} cms={snapshot} />
      <HomeProjects lang={lang} cms={snapshot} />
      <HomeEvents lang={lang} t={t} cms={snapshot} now={now} />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
