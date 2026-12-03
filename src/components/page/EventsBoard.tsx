"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { Img } from "@/components/ui/Img";
import { PillButton } from "@/components/ui/PillButton";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import type { EventType } from "@/lib/events";
import { Mixed } from "./About.parts";
import { useNow } from "./useNow";

export type EventCard = {
  slug: string;
  href: string;
  type: EventType;
  title: string;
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
  sample?: boolean;
};

type Labels = {
  views: string;
  upcoming: string;
  past: string;
  filter: string;
  all: string;
  types: Record<EventType, string>;
  type: Record<EventType, string>;
  live: string;
  ended: string;
  sample: string;
  empty: string;
  emptyNote: string;
  follow: string;
};

type View = "upcoming" | "past";

/** The type filter only shows once a view is long enough to need it and mixes types. */
const FILTER_FROM = 4;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" className="mt-[0.2em] size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const CLOCK = "M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM8 4.5V8l2.5 1.5";
const PIN = "M8 14.5s4.5-4.2 4.5-8a4.5 4.5 0 0 0-9 0c0 3.8 4.5 8 4.5 8Zm0-6.3a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4Z";

function Card({ e, labels, ended, live }: { e: EventCard; labels: Labels; ended: boolean; live: boolean }) {
  return (
    <li className="eb-card w-full max-w-[24rem] md:w-[calc((100%-2rem)/2)] lg:w-[calc((100%-4rem)/3)] xl:w-[calc((100%-6rem)/4)]">
      <Link href={e.href} className="group block focus-visible:outline-offset-8">
        <span className="relative block aspect-[4/5] overflow-hidden rounded-[1rem] bg-cream-dark shadow-[0_20px_40px_-28px_rgb(0_0_0/0.55)] transition-shadow duration-700 group-hover:shadow-[0_28px_50px_-26px_rgb(0_0_0/0.6)]">
          <Img
            sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, (max-width: 1279px) 30vw, 22vw"
            src={e.poster}
            alt={e.posterAlt}
            style={e.posterPosition ? { objectPosition: e.posterPosition } : undefined}
            className={`eb-poster h-full w-full object-cover transition-[scale,filter] duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.04] ${ended ? "saturate-[0.85]" : ""}`}
          />
          {/* the calendar tile, the same one the event page opens with */}
          {/* frosted glass date tile, like the other chips on the poster */}
          <span className="absolute top-3 left-3 flex w-12 flex-col items-center overflow-hidden rounded-lg border border-cream/30 bg-charcoal/45 text-cream shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)] backdrop-blur-md">
            <span className="w-full border-b border-cream/20 bg-charcoal/35 py-0.5 text-center text-[0.5625rem] font-semibold tracking-[0.16em] uppercase">{e.month}</span>
            <span className="py-1 font-heading text-[1.375rem] leading-none tabular-nums">{e.day}</span>
          </span>
          {e.sample && (
            <span className="absolute top-3 right-3 rounded-full border border-cream/50 bg-charcoal/65 px-2.5 py-0.5 text-[0.625rem] font-semibold tracking-[0.16em] text-cream uppercase backdrop-blur-md">
              {labels.sample}
            </span>
          )}
          {live && (
            <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-charcoal/65 px-2.5 py-0.5 text-[0.625rem] font-semibold tracking-[0.16em] text-cream uppercase backdrop-blur-md">
              <span className="size-1.5 animate-pulse rounded-full bg-terracotta-light" />
              {labels.live}
            </span>
          )}
        </span>
        <span className="mt-4 block">
          <span className="block text-[0.6875rem] tracking-[0.12em] text-taupe-dark uppercase">
            {labels.type[e.type]}
            {ended && ` · ${labels.ended}`}
          </span>
          <span className="mt-1.5 block font-heading text-[1.375rem] leading-[1.12] transition-colors duration-500 group-hover:text-terracotta xl:text-[1.3125rem]">{e.title}</span>
          <span className="mt-3 flex flex-col gap-1 text-[0.8125rem] leading-snug text-ink/75">
            <span className="flex gap-2.5">
              <Icon d={CLOCK} />
              {e.when}
            </span>
            <span className="flex gap-2.5">
              <Icon d={PIN} />
              {e.place}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}

/**
 * The announcements: Upcoming and Past, each with its count, an optional type
 * filter, and a centred row of poster cards (the whole card is the link).
 * Which event sits in which view is decided by the visitor's clock (useNow),
 * so an event that ended after the last deploy moves to Past by itself.
 * Cards rise in one after another when the board scrolls in and again
 * whenever the view or the filter changes; the selected tab's pill slides.
 */
export function EventsBoard({ events, serverNow, labels, instagram }: { events: EventCard[]; serverNow: number; labels: Labels; instagram: string }) {
  const now = useNow(serverNow);
  const upcoming = events.filter((e) => e.end > now).sort((a, b) => a.start - b.start);
  const past = events.filter((e) => e.end <= now).sort((a, b) => b.start - a.start);
  const [view, setView] = useState<View>(upcoming.length ? "upcoming" : "past");
  const [type, setType] = useState<EventType | "all">("all");
  const shown = view === "upcoming" ? upcoming : past;
  const types = [...new Set(shown.map((e) => e.type))];
  const filterable = shown.length >= FILTER_FROM && types.length > 1;
  const cards = filterable && type !== "all" ? shown.filter((e) => e.type === type) : shown;

  const scope = useRef<HTMLDivElement>(null);
  const tabs = useRef<Record<View, HTMLButtonElement | null>>({ upcoming: null, past: null });
  const pill = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  // the pill sits under the selected tab; measured, since the labels differ in length per language
  useLayoutEffect(() => {
    const place = () => {
      const tab = tabs.current[view];
      if (!tab || !pill.current) return;
      pill.current.style.width = `${tab.offsetWidth}px`;
      pill.current.style.transform = `translateX(${tab.offsetLeft}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(scope.current!);
    return () => ro.disconnect();
  }, [view]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = gsap.utils.toArray<HTMLElement>(".eb-card, .eb-empty", scope.current);
      if (!items.length) return;
      const from = { opacity: 0, y: "2.5rem" };
      const to = { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, ease: "power3.out" };
      if (first.current) {
        first.current = false;
        gsap.fromTo(items, from, { ...to, scrollTrigger: { trigger: items[0], start: "top 88%" } });
        return;
      }
      gsap.fromTo(items, from, { ...to, duration: 0.8, stagger: 0.07 });
    },
    { scope, dependencies: [view, type] },
  );

  const select = (v: View) => {
    setView(v);
    setType("all");
  };

  const tab = (v: View, label: string, count: number) => (
    <button
      ref={(el) => {
        tabs.current[v] = el;
      }}
      type="button"
      role="tab"
      id={`events-tab-${v}`}
      aria-selected={view === v}
      aria-controls="events-panel"
      onClick={() => select(v)}
      className={`relative z-1 flex h-9 cursor-pointer items-center gap-2 rounded-full px-4.5 text-[0.6875rem] font-semibold tracking-[0.18em] uppercase transition-colors duration-500 ${
        view === v ? "text-cream" : "text-ink/70 hover:text-ink"
      }`}
    >
      {label}
      <span className={`grid h-4.5 min-w-4.5 place-items-center rounded-full px-1.5 text-[0.625rem] tracking-normal tabular-nums transition-colors duration-500 ${view === v ? "bg-cream/20" : "bg-ink/8"}`}>
        {count}
      </span>
    </button>
  );

  return (
    <div ref={scope}>
      <div className="flex flex-col items-center gap-4">
        <div role="tablist" aria-label={labels.views} className="relative inline-flex rounded-full border border-taupe/40 p-1">
          <span ref={pill} aria-hidden className="absolute top-1 left-0 h-9 rounded-full bg-ink transition-[transform,width] duration-600 ease-(--ease-sajiwa)" />
          {tab("upcoming", labels.upcoming, upcoming.length)}
          {tab("past", labels.past, past.length)}
        </div>

        {filterable && (
          <div role="group" aria-label={labels.filter} className="flex flex-wrap justify-center gap-1.5">
            {(["all", ...types] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={type === t}
                onClick={() => setType(t)}
                className={`h-8 cursor-pointer rounded-full border px-3.5 text-[0.75rem] transition-colors duration-500 ${
                  type === t ? "border-terracotta bg-terracotta text-cream" : "border-taupe/40 text-ink/75 hover:border-ink hover:text-ink"
                }`}
              >
                {t === "all" ? labels.all : labels.types[t]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div id="events-panel" role="tabpanel" aria-labelledby={`events-tab-${view}`} className="mt-12 max-md:mt-10">
        {cards.length ? (
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-12 max-md:gap-y-10">
            {cards.map((e) => (
              <Card key={e.slug} e={e} labels={labels} ended={view === "past"} live={view === "upcoming" && e.start <= now} />
            ))}
          </ul>
        ) : (
          <div className="eb-empty mx-auto flex max-w-xl flex-col items-center rounded-[1.5rem] border border-taupe/30 px-8 py-14 text-center max-md:px-6 max-md:py-12">
            <p className="font-heading text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.1] font-light">
              <Mixed text={labels.empty} />
            </p>
            <p className="paragraph mt-4 text-ink/70">{labels.emptyNote}</p>
            <div className="mt-8">
              <PillButton href={instagram} external>
                {labels.follow}
              </PillButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
