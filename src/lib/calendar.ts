import type { Locale } from "@/i18n/config";
import { SITE_URL } from "./site";
import { TIMEZONE, type EventContent } from "@shared/content";
import { eventSpan, type EventCopy } from "./events";

/** "20261023T063000Z" */
const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** UTC start/end, or for a date-only event its day and the (exclusive) day after. */
function dates(e: EventContent) {
  if (e.dateOnly) {
    const [y, m, d] = e.startsAt.slice(0, 10).split("-").map(Number);
    const day = (n: number) => new Date(Date.UTC(y, m - 1, n)).toISOString().slice(0, 10).replace(/-/g, "");
    return { start: day(d), end: day(d + 1) };
  }
  const { start, end } = eventSpan(e);
  return { start: utc(start), end: utc(end) };
}

/** Google Calendar's "add event" page, prefilled with the event. */
export function googleCalendarUrl(e: EventContent, lang: Locale, copy: EventCopy) {
  const d = dates(e);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: copy.title,
    dates: `${d.start}/${d.end}`,
    details: `${copy.summary}\n${SITE_URL}/${lang}/events/${e.slug}`,
    location: `${e.venue.name}, ${e.venue.city}`,
    ctz: TIMEZONE,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
