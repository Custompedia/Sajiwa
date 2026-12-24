import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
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
  poster: { src: PhotoSrc; alt: string; position?: string };
  date: { month: string; day: string; long: string; time?: string };
  /** `here`: at SAJIWA, so the small map (drawn around the building) belongs to it. */
  venue: { name: string; address: string; city: string; mapsUrl: string; mapsLabel: string; here: boolean };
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
const LABEL = "border-b border-white/15 pb-2 text-[0.875rem] font-semibold text-white/80";

function Out() {
  return (
    <svg viewBox="0 0 12 12" className="size-3 shrink-0" fill="none" aria-hidden>
      <path d="M3.5 8.5l5-5M4.5 3.5h4v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tile({ children }: { children: ReactNode }) {
  return <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/15 bg-white/[0.06]">{children}</span>;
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
 * One event, laid out like a Luma event page on a dark ground with soft grey lights:
 * a ~56rem column, poster and hosts on the left; on the right the
 * title, date, place, the registration panel, "About the event" as plain
 * text, and the location with a small map. Both columns scroll together. On
 * phones a single column, title first. A past event ends with its photos.
 */
export function EventDetail({ back, tag, title, poster, date, venue, hosts, registration, about, location, gallery }: Props) {
  return (
    <>
      <EventBackdrop />
      <EventDetailMotion className="relative z-1 font-body text-white">
        <div className="mx-auto w-full max-w-[56rem] px-5 pt-28 pb-24 md:px-8 lg:px-0 lg:pt-32">
          <div className="flex flex-col gap-7 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-x-8 lg:gap-y-0">
            <aside className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-7">
              <div className="ed-poster order-2 mx-auto w-full max-w-[22rem] overflow-hidden shadow-[0_20px_50px_-24px_rgb(0_0_0/0.8)] lg:max-w-none">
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
                    {hosts.items.map((h, i) => (
                      <li key={i} className="flex items-center gap-2.5">
                        <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 text-[0.5625rem] font-bold">
                          {initials(h.name)}
                        </span>
                        <span className="flex-1 text-[0.9375rem] font-semibold">{h.name}</span>
                        {h.instagram && (
                          <a href={h.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${h.name} · Instagram`} className="grid size-7 place-items-center rounded-md text-white/80 transition-colors duration-300 hover:bg-white/12 hover:text-white">
                            <Glyph d={INSTAGRAM} className="size-4" />
                          </a>
                        )}
                        {h.url && (
                          <a href={h.url} target="_blank" rel="noopener noreferrer" aria-label={`${h.name} · ${h.url.replace(/^https?:\/\//, "")}`} className="grid size-7 place-items-center rounded-md text-white/80 transition-colors duration-300 hover:bg-white/12 hover:text-white">
                            <Out />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
                <div className="flex flex-col items-start gap-3 text-[0.875rem]">
                  <Link href={back.href} className="inline-flex items-center gap-2 text-white/80 transition-colors duration-300 hover:text-white">
                    <svg viewBox="0 0 16 10" className="w-3.5" fill="none" aria-hidden>
                      <path d="M15.5 5H.5M5 .5.5 5 5 9.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {back.label}
                  </Link>
                  <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-white/80">{tag}</span>
                </div>
              </div>
            </aside>

            <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-7">
              <header className="order-1">
                <h1 className="ed-title font-heading text-[clamp(2.25rem,9vw,3rem)] leading-[1.05] font-light tracking-[-0.01em]">{title}</h1>
                <ul className="mt-4 flex flex-col gap-3">
                  <li className="ed-rise flex items-center gap-3.5">
                    <span className="flex w-10 shrink-0 flex-col items-center overflow-hidden rounded-lg border border-white/15 bg-white/[0.06]">
                      <span className="w-full bg-white/12 py-px text-center text-[0.5625rem] font-bold tracking-[0.08em] text-white/90">{date.month}</span>
                      <span className="py-0.5 text-[1rem] leading-tight font-semibold tabular-nums">{date.day}</span>
                    </span>
                    <span className="leading-snug">
                      <span className="block text-[1rem] font-semibold">{date.long}</span>
                      {date.time && <span className="block text-[0.875rem] text-white/80">{date.time}</span>}
                    </span>
                  </li>
                  <li className="ed-rise flex items-center gap-3.5">
                    <Tile>
                      <Glyph d={PIN} />
                    </Tile>
                    <span className="leading-snug">
                      {venue.mapsUrl ? (
                        <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={`${venue.name}, ${venue.city} · ${venue.mapsLabel}`} className="inline-flex items-center gap-1.5 text-[1rem] font-semibold underline-offset-4 hover:underline">
                          {venue.name}
                          <Out />
                        </a>
                      ) : (
                        <span className="text-[1rem] font-semibold">{venue.name}</span>
                      )}
                      <span className="block text-[0.875rem] text-white/80">{venue.city}</span>
                    </span>
                  </li>
                </ul>
              </header>

              <div className="ed-rise order-3">
                <EventRegistration {...registration} />
              </div>

              <section className="ed-rise order-4">
                <h2 className={LABEL}>{about.label}</h2>
                <div className="mt-3 flex flex-col gap-3 text-[0.9375rem] leading-relaxed text-white/90">
                  {about.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {about.sections.map((s, i) => (
                    <div key={i} className="mt-1.5">
                      <h3 className="font-semibold text-white">{s.title}</h3>
                      {s.text?.map((p, j) => (
                        <p key={j} className="mt-1">
                          {p}
                        </p>
                      ))}
                      {s.list && (
                        <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-5 marker:text-white/60">
                          {s.list.map((item, j) => (
                            <li key={j}>{item}</li>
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
                <p className="text-[0.875rem] text-white/80">{venue.address}</p>
                {venue.here && venue.mapsUrl && (
                  <a
                    href={venue.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={venue.mapsLabel}
                    className="group relative mt-3 block aspect-[2/1] overflow-hidden border border-white/12 bg-white [container-type:inline-size]"
                  >
                    {/* PhotoWarmup may switch `loading` to eager before this part hydrates (as in Img) */}
                    {/* eslint-disable-next-line @next/next/no-img-element -- static texture shared with the home page's map */}
                    <img suppressHydrationWarning src={MAP_TEXTURE} alt="" loading="lazy" decoding="async" className="absolute aspect-square max-w-none" style={MAP_STYLE} />
                    <span aria-hidden className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-[calc(100%-0.375rem)] flex-col items-center">
                      <span className="mb-1.5 rounded-full border border-neutral-400/50 bg-white px-2.5 py-0.5 text-[0.6875rem] font-bold tracking-[0.12em] text-ink shadow-[0_4px_12px_-4px_rgb(0_0_0/0.35)]">{venue.name}</span>
                      <span className="size-3 rounded-full border-2 border-white bg-charcoal shadow-[0_0_0_6px_rgb(159_87_56/0.25)]" />
                    </span>
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-charcoal/75 px-2 py-1 text-[0.75rem] font-medium text-white backdrop-blur-sm">
                      {venue.mapsLabel}
                      <Out />
                    </span>
                  </a>
                )}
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
