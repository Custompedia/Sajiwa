import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/site";
import { INSTAGRAM_URL, whatsappHref } from "@/lib/contact";
import { eventCopy, eventDates, eventSpan, findEvent, getEvents, type EventEntry } from "@/lib/events";
import { googleCalendarUrl } from "@/lib/calendar";
import { renderTime } from "@/lib/now";
import imageManifest from "@/lib/image-manifest.json";
import { PageShell } from "@/components/page/PageShell";
import { EventDetail } from "@/components/page/EventDetail";

/*
 * The page reads `slug` at the top and calls notFound() for unknown slugs (the
 * 404 status itself is set in src/proxy.ts), like the product pages; every
 * slug is prerendered, so we opt out of the instant-navigation check.
 */
export const instant = false;

/** Every locale × event; the locales come from the [lang] layout. */
export function generateStaticParams() {
  return getEvents().map((e) => ({ slug: e.slug }));
}

async function load(params: PageProps<"/[lang]/events/[slug]">["params"]) {
  const { lang, slug } = await params;
  const event = findEvent(slug);
  if (!hasLocale(lang) || !event) return null;
  const t = await getDictionary(lang);
  return { lang, event, t, copy: eventCopy(event, lang, t.events.items) };
}

const MANIFEST: Record<string, { w: number; h: number }> = imageManifest;

export async function generateMetadata({ params }: PageProps<"/[lang]/events/[slug]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { lang, event, copy } = data;
  const size = MANIFEST[event.poster];
  const metadata = pageMetadata({
    lang,
    page: `events/${event.slug}`,
    title: `${copy.title} - SAJIWA`,
    description: copy.summary,
    image: { url: event.poster, width: size?.w, height: size?.h, alt: copy.posterAlt },
  });
  // a placeholder date must not turn up in search results as a real event
  return event.example ? { ...metadata, robots: { index: false } } : metadata;
}

/** schema.org Event, for search results and maps. */
function eventJsonLd(e: EventEntry, lang: string, title: string, description: string) {
  const attendance = e.sessions?.some((s) => s.format === "hybrid") ? "MixedEventAttendanceMode" : e.sessions?.every((s) => s.format === "online") ? "OnlineEventAttendanceMode" : "OfflineEventAttendanceMode";
  const date = (iso: string) => (e.dateOnly ? iso.slice(0, 10) : iso);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: title,
    description,
    url: `${SITE_URL}/${lang}/events/${e.slug}`,
    image: [SITE_URL + e.poster],
    startDate: date(e.startsAt),
    ...(e.endsAt && !e.dateOnly ? { endDate: e.endsAt } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: `https://schema.org/${attendance}`,
    location: {
      "@type": "Place",
      name: SITE_NAME,
      address: { "@type": "PostalAddress", streetAddress: "Jalan Puri Arga Golf, BSB City", addressLocality: "Semarang", addressRegion: "Jawa Tengah", addressCountry: "ID" },
    },
    organizer: e.hosts.map((h) => ({ "@type": "Organization", name: h.name, ...(h.url || h.instagram ? { url: h.url ?? h.instagram } : {}) })),
    ...(e.sessions?.some((s) => s.speakers) || e.speakers
      ? { performer: [...new Set([...(e.speakers ?? []), ...(e.sessions ?? []).flatMap((s) => s.speakers ?? [])])].map((name) => ({ "@type": "Person", name })) }
      : {}),
    ...(e.lumaUrl || e.registrationUrl ? { offers: { "@type": "Offer", url: e.lumaUrl ?? e.registrationUrl } } : {}),
  };
}

/** One event, Luma-style: poster and hosts beside the title, date, place, registration, about and location; photos once it is over. */
export default async function EventPage({ params }: PageProps<"/[lang]/events/[slug]">) {
  const data = await load(params);
  if (!data) notFound();
  const { lang, event: e, t, copy } = data;
  const now = await renderTime();
  const p = t.pages.events;
  const d = p.detail;
  const dates = eventDates(e, lang);
  const fill = (s: string) => s.replace("{event}", copy.title).replace("{date}", dates.long);
  // one label wherever registration happens: Luma, the organiser's page, or WhatsApp (shown only while registration is open)
  const register = { href: e.lumaUrl ?? e.registrationUrl ?? whatsappHref(fill(d.message)), label: d.register };
  const gallery = e.gallery?.map((src, i) => ({ src, alt: copy.galleryAlt?.[i] ?? copy.title }));

  return (
    <PageShell lang={lang} t={t}>
      {!e.example && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd(e, lang, copy.title, copy.summary)).replace(/</g, "\\u003c") }} />}
      <EventDetail
        back={{ href: `/${lang}/events`, label: d.back }}
        tag={`# ${p.board.type[e.type]}`}
        title={copy.title}
        poster={{ src: e.poster, alt: copy.posterAlt, position: e.posterPosition }}
        date={{ month: dates.month, day: dates.day, long: dates.long, time: dates.time }}
        venue={{ ...e.venue, mapsLabel: d.maps }}
        hosts={{ label: d.hostedBy, items: e.hosts }}
        registration={{
          ...eventSpan(e),
          serverNow: now,
          registration: e.registration,
          register,
          ask: { href: whatsappHref(fill(d.askMessage)), label: d.ask },
          follow: { href: INSTAGRAM_URL, label: p.board.follow },
          hasPhotos: Boolean(gallery?.length),
          calendar: { href: googleCalendarUrl(e, lang, copy), label: d.google },
          labels: { registration: d.registration, state: d.state, note: d.note },
        }}
        about={{
          label: d.about,
          paragraphs: copy.about,
          // the agenda comes from the sessions, so times and names live in one place
          sections: [
            ...(e.sessions
              ? [
                  {
                    title: d.agenda,
                    list: e.sessions.map((s) =>
                      [`${dates.range(s.startsAt, s.endsAt)} WIB`, s.name, d.formats[s.format], s.speakers && `${d.with} ${s.speakers.join(", ")}`].filter(Boolean).join(" · "),
                    ),
                  },
                ]
              : []),
            ...(e.speakers ? [{ title: d.with, text: [e.speakers.join(", ")] }] : []),
            ...(copy.sections ?? []),
          ],
        }}
        location={d.location}
        gallery={gallery?.length ? { label: d.gallery, photos: gallery, labels: { ...d.photos, list: fill(d.photos.list) } } : undefined}
      />
    </PageShell>
  );
}
