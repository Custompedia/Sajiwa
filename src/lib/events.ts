import type { Locale } from "@/i18n/config";
import { lines, paragraphs, TIMEZONE, type EventContent } from "@shared/content";
import { photoPosition, photoSrc, type PhotoSrc } from "./cms/photo";
import type { Snapshot } from "./cms/types";

/*
 * Talks & Events. The website shows the events of the CMS (src/lib/cms); the helpers at the end of this file turn
 * them into what the pages need. The entries below are the built-in ones: they filled the CMS to start with
 * (admin/scripts/seed.mjs) and are shown when its database cannot be read (src/lib/cms/builtin.ts). They are shaped
 * after Luma's event object (start_at / end_at / timezone / geo_address / cover_url / url); their text lives in the
 * dictionaries under `events.items.<slug>`, proper names (sessions, speakers, hosts, venue) stay here.
 *
 * Only real events go in EVENTS. EXAMPLE_EVENTS are placeholders for the client
 * pitch, so the Upcoming tab has something to show; SHOW_EXAMPLE_EVENTS turns
 * them all off.
 */

export type EventType = "talk" | "workshop" | "exhibition" | "tour";
export type EventFormat = "offline" | "online" | "hybrid";
/** What the organiser says about registration. Whether the event is over comes from its end time. */
export type Registration = "soon" | "open" | "full" | "closed";

export type EventCopy = {
  title: string;
  /** One or two sentences: the card, the share preview and search results. */
  summary: string;
  /** The opening of "About the event", one string per paragraph. */
  about: string[];
  /** Further parts of "About the event" (what to expect, practical info…): paragraphs, a list, or both. */
  sections?: { title: string; text?: string[]; list?: string[] }[];
  posterAlt: string;
  /** Alt text per gallery photo, same order as `gallery`. */
  galleryAlt?: string[];
};

export type EventEntry = {
  /** URL of the event page, /<lang>/events/<slug>. Do not change once shared. */
  slug: string;
  type: EventType;
  /** ISO 8601 with offset, e.g. "2026-10-23T13:30:00+07:00". */
  startsAt: string;
  endsAt?: string;
  /** The time was never announced: pages and calendar files show the date only. */
  dateOnly?: boolean;
  /** IANA zone the times are shown in (WIB for Semarang). */
  timezone: "Asia/Jakarta";
  venue: { name: string; address: string; city: string; mapsUrl: string };
  /** 4:5 poster (Instagram feed size), or a photo cropped to 4:5 with posterPosition. Its key colour tints the event page. */
  poster: string;
  posterPosition?: string;
  /** Documentation photos, added after the event. */
  gallery?: string[];
  sessions?: { name: string; startsAt: string; endsAt: string; format: EventFormat; speakers?: string[] }[];
  /** People leading the event when it has no sessions (a guide, a speaker). */
  speakers?: string[];
  hosts: { name: string; instagram?: string; url?: string }[];
  lumaUrl?: string;
  /** Registration page outside Luma. Without either link, an open registration goes through WhatsApp. */
  registrationUrl?: string;
  registration: Registration;
  /** Placeholder for the client pitch, not a real announcement: kept out of search engines and the sitemap. */
  example?: true;
};

const SAJIWA_MAPS = "https://www.google.com/maps/search/?api=1&query=Sajiwa+Gallery+BSB+City+Semarang";
const SAJIWA_VENUE = { name: "SAJIWA", address: "Jalan Puri Arga Golf, BSB City, Semarang", city: "BSB City, Semarang", mapsUrl: SAJIWA_MAPS };
const SAJIWA_HOST = { name: "SAJIWA", instagram: "https://www.instagram.com/bysajiwa/" };

export const EVENTS: EventEntry[] = [
  {
    // Deck "Rincian Fitur" slide 17 and the poster: Friday 23 Oct 2026, 13.30–18.00 WIB, two sessions.
    slug: "grand-opening-sajiwa",
    type: "talk",
    startsAt: "2026-10-23T13:30:00+07:00",
    endsAt: "2026-10-23T18:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue: SAJIWA_VENUE,
    poster: "/home/events/grand-opening.webp",
    sessions: [
      {
        name: "Special Tour",
        startsAt: "2026-10-23T13:30:00+07:00",
        endsAt: "2026-10-23T15:00:00+07:00",
        format: "offline",
        speakers: ["Ady Putra", "Felix Sidharta", "Juju"],
      },
      {
        name: "Talkshow",
        startsAt: "2026-10-23T16:00:00+07:00",
        endsAt: "2026-10-23T18:00:00+07:00",
        format: "hybrid",
        speakers: ["Tamara Wibowo", "Oscar Randy", "Priska Leta"],
      },
    ],
    hosts: [
      { name: "THINK.LAB Collective", instagram: "https://www.instagram.com/think.lab_collective/", url: "https://thinklabcollective.id" },
      SAJIWA_HOST,
    ],
    registrationUrl: "https://thinklabcollective.id",
    registration: "open",
  },
  {
    // Date from the photos' capture time (21 Nov 2026, morning); no start time was announced.
    slug: "arsitektour-sajiwa",
    type: "tour",
    startsAt: "2026-11-21T00:00:00+07:00",
    dateOnly: true,
    timezone: "Asia/Jakarta",
    venue: SAJIWA_VENUE,
    poster: "/home/events/arsitektour-sajiwa-11.webp",
    posterPosition: "44% 50%",
    gallery: Array.from({ length: 12 }, (_, i) => `/home/events/arsitektour-sajiwa-${i + 1}.webp`),
    speakers: ["Ady Putra"],
    hosts: [SAJIWA_HOST],
    registration: "closed",
  },
];

/** Set to false (or delete EXAMPLE_EVENTS, their `events.items` copy and their posters) before the public launch. */
export const SHOW_EXAMPLE_EVENTS = true;

/*
 * Made-up dates with "registration opens soon", so nobody is sent to a
 * registration page or asked to message the team about them.
 */
export const EXAMPLE_EVENTS: EventEntry[] = [
  {
    slug: "material-talk-natural-stone",
    type: "talk",
    startsAt: "2026-12-19T15:00:00+07:00",
    endsAt: "2026-12-19T17:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue: SAJIWA_VENUE,
    poster: "/home/events/material-talk-natural-stone.webp",
    sessions: [
      { name: "Showroom walk", startsAt: "2026-12-19T15:00:00+07:00", endsAt: "2026-12-19T15:45:00+07:00", format: "offline" },
      { name: "Material talk", startsAt: "2026-12-19T16:00:00+07:00", endsAt: "2026-12-19T17:00:00+07:00", format: "offline" },
    ],
    hosts: [SAJIWA_HOST],
    registration: "soon",
    example: true,
  },
  {
    slug: "material-palette-workshop",
    type: "workshop",
    startsAt: "2027-01-23T10:00:00+07:00",
    endsAt: "2027-01-23T13:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue: SAJIWA_VENUE,
    poster: "/home/events/material-palette-workshop.webp",
    hosts: [SAJIWA_HOST],
    registration: "soon",
    example: true,
  },
  {
    slug: "architects-open-house",
    type: "tour",
    startsAt: "2027-02-20T09:30:00+07:00",
    endsAt: "2027-02-20T11:30:00+07:00",
    timezone: "Asia/Jakarta",
    venue: SAJIWA_VENUE,
    poster: "/home/events/architects-open-house.webp",
    hosts: [SAJIWA_HOST],
    registration: "soon",
    example: true,
  },
  {
    slug: "surfaces-in-light",
    type: "exhibition",
    startsAt: "2027-03-20T10:00:00+07:00",
    endsAt: "2027-03-20T17:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue: SAJIWA_VENUE,
    poster: "/home/events/surfaces-in-light.webp",
    hosts: [SAJIWA_HOST],
    registration: "soon",
    example: true,
  },
];

/** The built-in events; the live ones come from getCms() (src/lib/cms). */
export function getEvents(): EventEntry[] {
  return SHOW_EXAMPLE_EVENTS ? [...EVENTS, ...EXAMPLE_EVENTS] : EVENTS;
}

const ms = (iso: string) => new Date(iso).getTime();
const DAY = 24 * 60 * 60 * 1000;

/** Start and end in epoch ms; an event without an end time runs to the end of its day. */
export function eventSpan(e: EventContent) {
  const start = ms(e.startsAt);
  const end = e.endsAt && !e.dateOnly ? ms(e.endsAt) : ms(e.startsAt.slice(0, 10) + "T00:00:00" + e.startsAt.slice(19)) + DAY;
  return { start, end };
}

/** Upcoming soonest first, past most recent first. */
export function splitEvents(events: EventContent[], now: number) {
  const upcoming = events.filter((e) => eventSpan(e).end > now).sort((a, b) => ms(a.startsAt) - ms(b.startsAt));
  const past = events.filter((e) => eventSpan(e).end <= now).sort((a, b) => ms(b.startsAt) - ms(a.startsAt));
  return { upcoming, past };
}

const INTL: Record<Locale, string> = { en: "en-GB", id: "id-ID" };

/** Dates and times in Semarang's zone (WIB), so the server's zone never shifts them. */
export function eventDates(e: EventContent, lang: Locale) {
  const tz = { timeZone: TIMEZONE };
  const start = new Date(e.startsAt);
  const f = (o: Intl.DateTimeFormatOptions, d = start) => new Intl.DateTimeFormat(INTL[lang], { ...tz, ...o }).format(d);
  const time = (iso: string) => f({ hour: "2-digit", minute: "2-digit", hour12: false }, new Date(iso));
  const range = (from: string, to?: string) => (to ? `${time(from)}–${time(to)}` : time(from));
  // an exhibition over several days shows its first and last day; a night that ends after midnight is still one date
  const last = !e.dateOnly && e.endsAt && ms(e.endsAt) - ms(e.startsAt) > DAY / 2 && e.endsAt.slice(0, 10) !== e.startsAt.slice(0, 10) ? new Date(e.endsAt) : undefined;
  // Intl puts thin spaces around the dash of a range; the site's own ranges have none or a normal one
  const days = (o: Intl.DateTimeFormatOptions) => (last ? new Intl.DateTimeFormat(INTL[lang], { ...tz, ...o }).formatRange(start, last).replace(/[\u2009\u202f]/g, " ") : f(o));
  return {
    month: f({ month: "short" }).replace(".", "").toUpperCase(),
    day: f({ day: "numeric" }),
    /** "Friday, 23 October 2026"; first to last day when it runs for more than one. */
    long: days({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    /** "Fri, 23 Oct 2026", likewise. */
    short: days({ weekday: "short", day: "numeric", month: "short", year: "numeric" }),
    /** "13:30–18:00 WIB", or undefined when only the date is known. */
    time: e.dateOnly ? undefined : `${range(e.startsAt, e.endsAt)} WIB`,
    range,
    /** "Fri, 23 Oct" for a session of an event of several days; undefined when all are on one. */
    sessionDay: (iso: string) => (last ? f({ weekday: "short", day: "numeric", month: "short" }, new Date(iso)) : undefined),
  };
}

/** An event's text in one language, split into the paragraphs and list items the page sets. */
export function eventText(e: EventContent, lang: Locale): EventCopy {
  const some = (items: string[]) => (items.length ? items : undefined);
  return {
    title: e.title[lang],
    summary: e.summary[lang],
    about: paragraphs(e.about[lang]),
    sections: e.sections.map((s) => ({ title: s.title[lang], text: some(paragraphs(s.text[lang])), list: some(lines(s.list[lang])) })),
    posterAlt: e.poster.alt[lang],
    galleryAlt: e.gallery.map((p) => p.alt[lang] || e.title[lang]),
  };
}

/** An event's documentation photos with their alt text in one language. */
export const eventPhotos = (e: EventContent, lang: Locale, media: Snapshot["media"]) => e.gallery.map((p) => ({ src: photoSrc(p.id, media), alt: p.alt[lang] || e.title[lang] }));

/** An event as the announcement cards show it, in one language. */
export type EventCard = {
  slug: string;
  href: string;
  type: EventType;
  title: string;
  /** One or two sentences, from the copy. */
  summary: string;
  month: string;
  day: string;
  /** "Fri, 23 Oct 2026 · 13:30–18:00 WIB" */
  when: string;
  place: string;
  poster: PhotoSrc;
  posterPosition?: string;
  posterAlt: string;
  start: number;
  end: number;
};

/** Every live event as a card; the client sorts them by its own clock. */
export function eventCards(lang: Locale, { events, media }: Pick<Snapshot, "events" | "media">): EventCard[] {
  return events.map((e) => {
    const d = eventDates(e, lang);
    return {
      slug: e.slug,
      href: `/${lang}/events/${e.slug}`,
      type: e.type,
      title: e.title[lang],
      summary: e.summary[lang],
      month: d.month,
      day: d.day,
      when: d.time ? `${d.short} · ${d.time}` : d.short,
      place: [e.venue.name, e.venue.city].filter(Boolean).join(", "),
      poster: photoSrc(e.poster.id, media),
      posterPosition: photoPosition(e.poster.focus),
      posterAlt: e.poster.alt[lang],
      ...eventSpan(e),
    };
  });
}
