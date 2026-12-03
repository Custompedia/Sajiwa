import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Img } from "@/components/ui/Img";
import { MAP_SIZE, MAP_TEXTURE, SITE } from "@/components/home/location/data";
import { EventBackdrop } from "./EventBackdrop";
import { EventCollage } from "./EventCollage";
import { EventRegistration } from "./EventRegistration";
import { EventDetailMotion } from "./EventDetail.motion";

type Props = {
  back: { href: string; label: string };
  /** "# Talk", the tag under the hosts. */
  tag: string;
  title: string;
  poster: { src: string; alt: string; position?: string };
  date: { month: string; day: string; long: string; time?: string };
  venue: { name: string; address: string; city: string; mapsUrl: string; mapsLabel: string };
  hosts: { label: string; items: { name: string; instagram?: string; url?: string }[] };
  registration: ComponentProps<typeof EventRegistration>;
  about: {
    label: string;
    paragraphs: string[];
    sections: { title: string; text?: string[]; list?: string[] }[];
  };
  location: string;
  gallery?: { label: string } & ComponentProps<typeof EventCollage>;
};

/** Section label over a hairline, Luma's "About Event" / "Hosted By". */
const LABEL = "border-b border-cream/15 pb-2 text-[0.875rem] font-semibold text-cream/80";

function Out() {
  return (
    <svg viewBox="0 0 12 12" className="size-3 shrink-0" fill="none" aria-hidden>
      <path d="M3.5 8.5l5-5M4.5 3.5h4v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tile({ children }: { children: ReactNode }) {
  return <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-cream/15 bg-cream/[0.06]">{children}</span>;
}

function Glyph({ d, className = "size-[1.125rem]" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const PIN = "M10 17.5s5.5-5 5.5-9.5a5.5 5.5 0 0 0-11 0c0 4.5 5.5 9.5 5.5 9.5Zm0-7.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z";
const INSTAGRAM = "M6.5 2.5h7a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Zm3.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm4.25-7.75h.01";

const initials = (name: string) =>
  name
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/*
 * The site's own flat street map (OpenStreetMap render used by the home
 * page's location section), zoomed onto the building: no embed, no cookies,
 * no API key. ZOOM is texture widths per map width (about 350 m across).
 */
const ZOOM = 2.85;
const FX = (SITE.position[0] + MAP_SIZE / 2) / MAP_SIZE;
const FY = (MAP_SIZE / 2 - SITE.position[1]) / MAP_SIZE;
const MAP_STYLE: CSSProperties = {
  width: `${ZOOM * 100}cqw`,
  left: `calc(50% - ${FX * ZOOM * 100}cqw)`,
  top: `calc(50% - ${FY * ZOOM * 100}cqw)`,
};

/**
 * One event, laid out like a Luma event page on a gradient tinted after its
 * poster: a ~56rem column, poster and hosts on the left; on the right the
 * title, date, place, the registration panel, "About the event" as plain
 * text, and the location with a small map. Both columns scroll together. On
 * phones a single column, title first. A past event ends with its photos.
 */
export function EventDetail({ back, tag, title, poster, date, venue, hosts, registration, about, location, gallery }: Props) {
  return (
    <>
      <EventBackdrop poster={poster.src} />
      <EventDetailMotion className="relative z-1 font-body text-cream">
        <div className="mx-auto w-full max-w-[56rem] px-5 pt-28 pb-24 md:px-8 lg:px-0 lg:pt-32">
          <div className="flex flex-col gap-7 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-x-8 lg:gap-y-0">
            <aside className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-7">
              <div className="ed-poster order-2 mx-auto w-full max-w-[22rem] overflow-hidden rounded-xl shadow-[0_20px_50px_-24px_rgb(0_0_0/0.8)] lg:max-w-none">
                <Img
                  sizes="(max-width: 1023px) 92vw, 20rem"
                  src={poster.src}
                  alt={poster.alt}
                  loading="eager"
                  fetchPriority="high"
                  style={poster.position ? { objectPosition: poster.position } : undefined}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="ed-rise order-7 flex flex-col gap-6">
                <section>
                  <h2 className={LABEL}>{hosts.label}</h2>
                  <ul className="mt-3 flex flex-col gap-2">
                    {hosts.items.map((h) => (
                      <li key={h.name} className="flex items-center gap-2.5">
                        <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-cream/15 text-[0.5625rem] font-bold">
                          {initials(h.name)}
                        </span>
                        <span className="flex-1 text-[0.9375rem] font-semibold">{h.name}</span>
                        {h.instagram && (
                          <a href={h.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${h.name} · Instagram`} className="grid size-7 place-items-center rounded-md text-cream/80 transition-colors duration-300 hover:bg-cream/12 hover:text-cream">
                            <Glyph d={INSTAGRAM} className="size-4" />
                          </a>
                        )}
                        {h.url && (
                          <a href={h.url} target="_blank" rel="noopener noreferrer" aria-label={`${h.name} · ${h.url.replace(/^https?:\/\//, "")}`} className="grid size-7 place-items-center rounded-md text-cream/80 transition-colors duration-300 hover:bg-cream/12 hover:text-cream">
                            <Out />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
                <div className="flex flex-col items-start gap-3 text-[0.875rem]">
                  <Link href={back.href} className="inline-flex items-center gap-2 text-cream/80 transition-colors duration-300 hover:text-cream">
                    <svg viewBox="0 0 16 10" className="w-3.5" fill="none" aria-hidden>
                      <path d="M15.5 5H.5M5 .5.5 5 5 9.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {back.label}
                  </Link>
                  <span className="rounded-full border border-cream/20 px-2.5 py-0.5 text-cream/80">{tag}</span>
                </div>
              </div>
            </aside>

            <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-7">
              <header className="order-1">
                <h1 className="ed-title text-[clamp(1.75rem,6.5vw,2.125rem)] leading-[1.15] font-semibold tracking-[-0.01em] lg:text-[2.125rem]">{title}</h1>
                <ul className="mt-4 flex flex-col gap-3">
                  <li className="ed-rise flex items-center gap-3.5">
                    <span className="flex w-10 shrink-0 flex-col items-center overflow-hidden rounded-lg border border-cream/15 bg-cream/[0.06]">
                      <span className="w-full bg-cream/12 py-px text-center text-[0.5625rem] font-bold tracking-[0.08em] text-cream/90">{date.month}</span>
                      <span className="py-0.5 text-[1rem] leading-tight font-semibold tabular-nums">{date.day}</span>
                    </span>
                    <span className="leading-snug">
                      <span className="block text-[1rem] font-semibold">{date.long}</span>
                      {date.time && <span className="block text-[0.875rem] text-cream/80">{date.time}</span>}
                    </span>
                  </li>
                  <li className="ed-rise flex items-center gap-3.5">
                    <Tile>
                      <Glyph d={PIN} />
                    </Tile>
                    <span className="leading-snug">
                      <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={`${venue.name}, ${venue.city} · ${venue.mapsLabel}`} className="inline-flex items-center gap-1.5 text-[1rem] font-semibold underline-offset-4 hover:underline">
                        {venue.name}
                        <Out />
                      </a>
                      <span className="block text-[0.875rem] text-cream/80">{venue.city}</span>
                    </span>
                  </li>
                </ul>
              </header>

              <div className="ed-rise order-3">
                <EventRegistration {...registration} />
              </div>

              <section className="ed-rise order-4">
                <h2 className={LABEL}>{about.label}</h2>
                <div className="mt-3 flex flex-col gap-3 text-[0.9375rem] leading-relaxed text-cream/90">
                  {about.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {about.sections.map((s) => (
                    <div key={s.title} className="mt-1.5">
                      <h3 className="font-semibold text-cream">{s.title}</h3>
                      {s.text?.map((p) => (
                        <p key={p} className="mt-1">
                          {p}
                        </p>
                      ))}
                      {s.list && (
                        <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-5 marker:text-cream/60">
                          {s.list.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="ed-rise order-5">
                <h2 className={LABEL}>{location}</h2>
                <p className="mt-3 text-[1rem] font-semibold">{venue.name}</p>
                <p className="text-[0.875rem] text-cream/80">{venue.address}</p>
                <a
                  href={venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={venue.mapsLabel}
                  className="group relative mt-3 block aspect-[2/1] overflow-hidden rounded-xl border border-cream/12 bg-cream [container-type:inline-size]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static texture shared with the home page's map */}
                  <img src={MAP_TEXTURE} alt="" loading="lazy" decoding="async" className="absolute aspect-square max-w-none" style={MAP_STYLE} />
                  <span aria-hidden className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-[calc(100%-0.375rem)] flex-col items-center">
                    <span className="mb-1.5 rounded-full border border-taupe/50 bg-cream px-2.5 py-0.5 text-[0.6875rem] font-bold tracking-[0.12em] text-ink shadow-[0_4px_12px_-4px_rgb(0_0_0/0.35)]">{venue.name}</span>
                    <span className="size-3 rounded-full border-2 border-cream bg-terracotta shadow-[0_0_0_6px_rgb(159_87_56/0.25)]" />
                  </span>
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-charcoal/75 px-2 py-1 text-[0.75rem] font-medium text-cream backdrop-blur-sm">
                    {venue.mapsLabel}
                    <Out />
                  </span>
                </a>
              </section>
            </div>

            {/* full width under both columns from 1024px; before the hosts on phones */}
            {gallery && (
              <section id="photos" className="order-6 lg:col-span-2 lg:row-start-2 lg:mt-12">
                <h2 className={LABEL}>{gallery.label}</h2>
                <div className="mt-4">
                  <EventCollage photos={gallery.photos} labels={gallery.labels} inColumn />
                </div>
              </section>
            )}
          </div>
        </div>
      </EventDetailMotion>
    </>
  );
}
