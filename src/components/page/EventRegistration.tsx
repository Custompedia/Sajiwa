"use client";

import type { Registration } from "@/lib/events";
import { useNow } from "./useNow";

/** The event page's panel, after Luma's: a faint translucent fill over the gradient, a 1px hairline, a 0.75rem radius. */
const GLASS = "overflow-hidden rounded-xl border border-white/12 bg-white/[0.05] shadow-[0_1px_4px_rgb(0_0_0/0.15)] backdrop-blur-md";
/** Its slightly darker header strip with a small label. */
const GLASS_HEAD = "border-b border-white/10 bg-charcoal/20 px-4 py-2 text-[0.8125rem] font-medium text-white/80";

type Link = { href: string; label: string };

type Props = {
  start: number;
  end: number;
  serverNow: number;
  registration: Registration;
  /** Register: on Luma, on the organiser's page, or through WhatsApp. */
  register: Link;
  /** Message the team (full or closed). */
  ask: Link;
  follow: Link;
  hasPhotos: boolean;
  /** "Add to Google Calendar", prefilled. */
  calendar: Link;
  labels: {
    registration: string;
    state: Record<Registration | "live" | "past", string>;
    note: { soon: string; full: string; closed: string; pastPhotos: string; past: string };
  };
};

function Out() {
  return (
    <svg viewBox="0 0 12 12" className="size-3" fill="none" aria-hidden>
      <path d="M3.5 8.5l5-5M4.5 3.5h4v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Google Calendar's icon, simplified: the dated page with its four colours. */
function GoogleCalendar() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden>
      <path d="M17 3H7L3 7v10l4 4h10l4-4V7z" fill="#fff" />
      <path d="M3 7l4-4h10v4z" fill="#4285F4" />
      <path d="M17 3l4 4h-4z" fill="#1967D2" />
      <path d="M3 7h4v10H3z" fill="#34A853" />
      <path d="M17 7h4v10h-4z" fill="#FBBC04" />
      <path d="M17 17h4l-4 4z" fill="#EA4335" />
      <path d="M3 17h4v4z" fill="#188038" />
      <text x="12" y="16.2" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="Arial, sans-serif" fill="#4285F4">
        31
      </text>
    </svg>
  );
}

const ICONS = {
  open: "M5 10.5l3.5 3.5L15 6.5",
  live: "M10 4.5v11M4.5 10h11",
  closed: "M6 6l8 8M14 6l-8 8",
  // a clock: over, or not open yet
  past: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM10 6.5V10l2.5 1.5",
};

/**
 * The registration panel, Luma's: where registration stands and what to do
 * next. Before the event: register (Luma, the organiser's page or WhatsApp)
 * or, when full or closed, message us; while registration has not opened yet
 * ("soon") there is no button, only where it will be announced; plus "Add to
 * Google Calendar". After
 * it ends: "This event has ended", pointing to the photos or to Instagram.
 * The phase follows the visitor's clock (useNow). On phones the floating
 * buttons step aside while it passes (data-book-avoid).
 */
export function EventRegistration({ start, end, serverNow, registration, register, ask, follow, hasPhotos, calendar, labels }: Props) {
  const now = useNow(serverNow);
  const phase = now >= end ? "past" : now >= start ? "live" : "upcoming";
  const state = phase === "past" ? "past" : phase === "live" && registration === "open" ? "live" : registration;
  const canRegister = phase !== "past" && registration === "open";
  const note = phase === "past" ? (hasPhotos ? labels.note.pastPhotos : labels.note.past) : registration === "open" ? undefined : labels.note[registration];
  const icon = state === "past" || state === "soon" ? ICONS.past : state === "live" ? ICONS.live : state === "open" ? ICONS.open : ICONS.closed;
  const action = canRegister ? register : phase === "past" ? (hasPhotos ? undefined : follow) : registration === "soon" ? undefined : ask;

  return (
    <section data-book-avoid aria-label={labels.registration} className={GLASS}>
      <p className={GLASS_HEAD}>{labels.registration}</p>
      <div className="p-4">
        <p className="flex items-center gap-2.5">
          <svg viewBox="0 0 20 20" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <path d={icon} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[1.0625rem] leading-tight font-semibold">{labels.state[state]}</span>
        </p>
        {note && <p className="mt-2 text-[0.875rem] leading-relaxed text-white/80">{note}</p>}
        {action && (
          <a
            href={action.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-4 flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-[0.875rem] font-semibold transition-colors duration-300 focus-visible:outline-white ${
              action === register ? "bg-white text-ink hover:bg-white/85" : "border border-white/25 bg-white/[0.06] text-white hover:bg-white/12"
            }`}
          >
            {action.label}
            <Out />
          </a>
        )}
        {phase !== "past" && (
          <a
            href={calendar.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex h-8 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-[0.8125rem] font-medium text-white/90 transition-colors duration-300 hover:bg-white/12 hover:text-white"
          >
            <GoogleCalendar />
            {calendar.label}
          </a>
        )}
      </div>
    </section>
  );
}
