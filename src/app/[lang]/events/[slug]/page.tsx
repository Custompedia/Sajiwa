import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/site";
import { contactOf } from "@/lib/contact";
import type { Preview } from "@/lib/cms";
import { photoPosition, photoSrc, type PhotoSrc } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { eventDates, eventPhotos, eventSpan, eventText } from "@/lib/events";
import { googleCalendarUrl } from "@/lib/calendar";
import imageManifest from "@/lib/image-manifest.json";
import { SAJIWA_VENUE, type EventContent } from "@shared/content";
import { PageShell } from "@/components/page/PageShell";
import { EventDetail } from "@/components/page/EventDetail";
import { PreviewBar } from "@/components/page/PreviewBar";

/*
 * Rendered on every visit from the CMS: a new event has its page as soon as it is published. The page waits for its
 * content and calls notFound() for unknown slugs (the 404 status itself is set in src/proxy.ts), so it opts out of
 * the instant-navigation check.
 *
 * No generateStaticParams on purpose: with it, Next.js keeps a shell per event once a link to it was prefetched, and
 * OpenNext on Cloudflare then answers the page itself with a 500 (seen with OpenNext 1.20.19 and Next.js 16.4.6).
 */
export const instant = false;

async function load({ params, searchParams }: PageProps<"/[lang]/events/[slug]">) {
  const { lang, slug } = await params;
  const { snapshot, preview, now } = await getView(searchParams, (p: Preview) => p.kind === "event" && p.ref === slug);
  const event = snapshot.events.find((e) => e.slug === slug);
  if (!hasLocale(lang) || !event) return null;
  return { lang, event, snapshot, preview, now, copy: eventText(event, lang) };
}

const MANIFEST: Record<string, { w: number; h: number }> = imageManifest;

/** The poster as a share image; undefined (the site's own) while a draft has none. */
function shareImage(photo: PhotoSrc, alt: string) {
  if (typeof photo === "string") return { url: photo, width: MANIFEST[photo]?.w, height: MANIFEST[photo]?.h, alt };
  return photo.src.startsWith("/") ? { url: photo.src, width: photo.w, height: photo.h, alt } : undefined;
}

export async function generateMetadata(props: PageProps<"/[lang]/events/[slug]">): Promise<Metadata> {
  const data = await load(props);
  if (!data) return {};
  const { lang, event, copy, snapshot, preview } = data;
  const metadata = pageMetadata({
    lang,
    page: `events/${event.slug}`,
    title: `${copy.title} - SAJIWA`,
    description: copy.summary,
    image: shareImage(photoSrc(event.poster.id, snapshot.media), copy.posterAlt),
  });
  if (preview) return { ...metadata, robots: NO_INDEX };
  // a placeholder date must not turn up in search results as a real event
  return event.example ? { ...metadata, robots: { index: false } } : metadata;
}

/** The event is at SAJIWA itself, whose full address and map the site knows. */
const atSajiwa = (e: EventContent) => e.venue.name.trim().toUpperCase() === SITE_NAME || e.venue.mapsUrl === SAJIWA_VENUE.mapsUrl;

/** schema.org Event, for search results and maps. */
function eventJsonLd(e: EventContent, poster: PhotoSrc, lang: string, title: string, description: string) {
  const performers = [...new Set([...e.speakers, ...e.sessions.flatMap((s) => s.speakers)])];
  const registration = e.lumaUrl || e.registrationUrl;
  const image = shareImage(poster, "");
  const attendance = e.sessions.some((s) => s.format === "hybrid") ? "MixedEventAttendanceMode" : e.sessions.length && e.sessions.every((s) => s.format === "online") ? "OnlineEventAttendanceMode" : "OfflineEventAttendanceMode";
  const date = (iso: string) => (e.dateOnly ? iso.slice(0, 10) : iso);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: title,
    description,
    url: `${SITE_URL}/${lang}/events/${e.slug}`,
    ...(image ? { image: [SITE_URL + image.url] } : {}),
    startDate: date(e.startsAt),
    ...(e.endsAt && !e.dateOnly ? { endDate: e.endsAt } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: `https://schema.org/${attendance}`,
    location: {
      "@type": "Place",
      ...(atSajiwa(e)
        ? {
            name: SITE_NAME,
            address: { "@type": "PostalAddress", streetAddress: "Jalan Puri Arga Golf, BSB City", addressLocality: "Semarang", addressRegion: "Jawa Tengah", addressCountry: "ID" },
          }
        : { name: e.venue.name, address: e.venue.address }),
    },
    organizer: e.hosts.map((h) => ({ "@type": "Organization", name: h.name, ...(h.url || h.instagram ? { url: h.url || h.instagram } : {}) })),
    ...(performers.length ? { performer: performers.map((name) => ({ "@type": "Person", name })) } : {}),
    ...(registration ? { offers: { "@type": "Offer", url: registration } } : {}),
  };
}

/** One event, Luma-style: poster and hosts beside the title, date, place, registration, about and location; photos once it is over. */
export default async function EventPage(props: PageProps<"/[lang]/events/[slug]">) {
  const data = await load(props);
  if (!data) notFound();
  const { lang, event: e, snapshot, copy, preview, now } = data;
  const { media } = snapshot;
  const contact = contactOf(snapshot.site);
  const t = await getDictionary(lang);
  const p = t.pages.events;
  const d = p.detail;
  const dates = eventDates(e, lang);
  const fill = (s: string) => s.replace("{event}", copy.title).replace("{date}", dates.long);
  // one label wherever registration happens: Luma, the organiser's page, or WhatsApp (shown only while registration is open)
  const register = { href: e.lumaUrl || e.registrationUrl || contact.whatsapp(fill(d.message)), label: d.register };
  const poster = photoSrc(e.poster.id, media);
  const gallery = eventPhotos(e, lang, media);

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      {!e.example && !preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd(e, poster, lang, copy.title, copy.summary)).replace(/</g, "\\u003c") }} />}
      <EventDetail
        back={{ href: `/${lang}/events`, label: d.back }}
        tag={`# ${p.board.type[e.type]}`}
        title={copy.title}
        poster={{ src: poster, alt: copy.posterAlt, position: photoPosition(e.poster.focus) }}
        date={{ month: dates.month, day: dates.day, long: dates.long, time: dates.time }}
        venue={{ ...e.venue, mapsLabel: d.maps, here: atSajiwa(e) }}
        hosts={{ label: d.hostedBy, items: e.hosts }}
        registration={{
          ...eventSpan(e),
          serverNow: now,
          registration: e.registration,
          register,
          ask: { href: contact.whatsapp(fill(d.askMessage)), label: d.ask },
          follow: { href: contact.instagram, label: p.board.follow },
          hasPhotos: gallery.length > 0,
          calendar: { href: googleCalendarUrl(e, lang, copy), label: d.google },
          labels: { registration: d.registration, state: d.state, note: d.note },
        }}
        about={{
          label: d.about,
          paragraphs: copy.about,
          // the agenda comes from the sessions, so times and names live in one place
          sections: [
            ...(e.sessions.length
              ? [
                  {
                    title: d.agenda,
                    list: e.sessions.map((s) =>
                      [dates.sessionDay(s.startsAt), `${dates.range(s.startsAt, s.endsAt)} WIB`, s.name, d.formats[s.format], s.speakers.length > 0 && `${d.with} ${s.speakers.join(", ")}`].filter(Boolean).join(" · "),
                    ),
                  },
                ]
              : []),
            ...(e.speakers.length ? [{ title: d.with, text: [e.speakers.join(", ")] }] : []),
            ...(copy.sections ?? []),
          ],
        }}
        location={d.location}
        gallery={gallery.length ? { label: d.gallery, photos: gallery, labels: { ...d.photos, list: fill(d.photos.list) } } : undefined}
      />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
