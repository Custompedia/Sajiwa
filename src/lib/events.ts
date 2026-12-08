import type { Locale } from "@/i18n/config";

/*
 * Talks & Events. One entry per event, shaped after Luma's event object
 * (start_at / end_at / timezone / geo_address / cover_url / url) so a later
 * import from Luma's API or a CMS can fill the same fields. Text that changes
 * per language lives in the dictionaries under `events.items.<slug>`;
 * proper names (sessions, speakers, hosts, venue) stay here.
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

export function getEvents(): EventEntry[] {
  return SHOW_EXAMPLE_EVENTS ? [...EVENTS, ...EXAMPLE_EVENTS] : EVENTS;
}

export function findEvent(slug: string) {
  return getEvents().find((e) => e.slug === slug);
}

const ms = (iso: string) => new Date(iso).getTime();
const DAY = 24 * 60 * 60 * 1000;

/** Start and end in epoch ms; an event without an end time runs to the end of its day. */
export function eventSpan(e: EventEntry) {
  const start = ms(e.startsAt);
  const end = e.endsAt && !e.dateOnly ? ms(e.endsAt) : ms(e.startsAt.slice(0, 10) + "T00:00:00" + e.startsAt.slice(19)) + DAY;
  return { start, end };
}

/** Upcoming soonest first, past most recent first. */
export function splitEvents(events: EventEntry[], now: number) {
  const upcoming = events.filter((e) => eventSpan(e).end > now).sort((a, b) => ms(a.startsAt) - ms(b.startsAt));
  const past = events.filter((e) => eventSpan(e).end <= now).sort((a, b) => ms(b.startsAt) - ms(a.startsAt));
  return { upcoming, past };
}

const INTL: Record<Locale, string> = { en: "en-GB", id: "id-ID" };

/** Dates and times in the event's own zone, so the server's zone never shifts them. */
export function eventDates(e: EventEntry, lang: Locale) {
  const tz = { timeZone: e.timezone };
  const start = new Date(e.startsAt);
  const f = (o: Intl.DateTimeFormatOptions, d = start) => new Intl.DateTimeFormat(INTL[lang], { ...tz, ...o }).format(d);
  const time = (iso: string) => f({ hour: "2-digit", minute: "2-digit", hour12: false }, new Date(iso));
  const range = (from: string, to?: string) => (to ? `${time(from)}–${time(to)}` : time(from));
  return {
    month: f({ month: "short" }).replace(".", "").toUpperCase(),
    day: f({ day: "numeric" }),
    /** "Friday, 23 October 2026" */
    long: f({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    /** "Fri, 23 Oct 2026" */
    short: f({ weekday: "short", day: "numeric", month: "short", year: "numeric" }),
    /** "13:30–18:00 WIB", or undefined when only the date is known. */
    time: e.dateOnly ? undefined : `${range(e.startsAt, e.endsAt)} WIB`,
    range,
  };
}

/** An event's text in one language, from `events.items.<slug>` in the dictionary. */
export function eventCopy(e: EventEntry, lang: Locale, items: Record<string, EventCopy>): EventCopy {
  const copy = items[e.slug];
  if (!copy) throw new Error(`Events: no copy for "${e.slug}" in ${lang}`);
  return copy;
}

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
  poster: string;
  posterPosition?: string;
  posterAlt: string;
  start: number;
  end: number;
};

/** Every shown event as a card, in the order of getEvents(); the client sorts them by its own clock. */
export function eventCards(lang: Locale, items: Record<string, EventCopy>): EventCard[] {
  return getEvents().map((e) => {
    const copy = eventCopy(e, lang, items);
    const d = eventDates(e, lang);
    return {
      slug: e.slug,
      href: `/${lang}/events/${e.slug}`,
      type: e.type,
      title: copy.title,
      summary: copy.summary,
      month: d.month,
      day: d.day,
      when: d.time ? `${d.short} · ${d.time}` : d.short,
      place: `${e.venue.name}, ${e.venue.city}`,
      poster: e.poster,
      posterPosition: e.posterPosition,
      posterAlt: copy.posterAlt,
      ...eventSpan(e),
    };
  });
}
