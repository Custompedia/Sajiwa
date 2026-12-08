"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Img } from "@/components/ui/Img";
import { PillButton } from "@/components/ui/PillButton";
import { Mixed } from "@/components/page/About.parts";
import { useNow } from "@/components/page/useNow";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import type { EventCard, EventType } from "@/lib/events";

type Labels = {
  kicker: string;
  /** Heading while there are dates ahead, and once there are only past ones. */
  upcomingTitle: string;
  pastTitle: string;
  description: string;
  all: string;
  upcoming: string;
  past: string;
  ended: string;
  type: Record<EventType, string>;
};

/** Enough to show what kind of events happen here; the rest is one click away. */
const SHOWN = 3;

/**
 * Events & Activity on the home page, on black lit behind the poster: the next dates as a
 * short index (date in the serif, title, time) beside the poster of the one
 * pointed at, which crossfades as the pointer or focus moves down the list.
 * Once nothing is ahead, the latest past events take their place. Which is
 * which follows the visitor's clock, as on the events page.
 */
export function EventsPreview({ events, serverNow, labels, href }: { events: EventCard[]; serverNow: number; labels: Labels; href: string }) {
  const now = useNow(serverNow);
  const upcoming = events.filter((e) => e.end > now).sort((a, b) => a.start - b.start);
  const ahead = upcoming.length > 0;
  const shown = (ahead ? upcoming : events.filter((e) => e.end <= now).sort((a, b) => b.start - a.start)).slice(0, SHOWN);
  const [active, setActive] = useState(0);
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: scope.current, start: "top 65%" } });
      tl.fromTo(".ev-frame", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.inOut" }, 0)
        .fromTo(".ev-frame img", { scale: 1.15 }, { scale: 1, duration: 2, ease: "power2.out" }, 0)
        .from(".ev-rise", { opacity: 0, y: "1.5rem", duration: 0.9, stagger: 0.08, ease: "power2.out" }, 0.3);
    },
    { scope },
  );

  if (!shown.length) return null;
  const current = Math.min(active, shown.length - 1);

  return (
    <section ref={scope} id="Events" className="relative overflow-x-clip bg-charcoal bg-[radial-gradient(ellipse_50%_75%_at_76%_50%,rgb(255_255_255/0.13),transparent_72%)] py-32 max-lg:bg-[radial-gradient(ellipse_90%_45%_at_50%_30%,rgb(255_255_255/0.12),transparent_72%)] text-white max-lg:py-24 max-md:py-20">
      <div className="wrapper grid grid-cols-[minmax(0,40rem)_minmax(0,30rem)] items-center justify-between gap-x-20 max-lg:grid-cols-1 max-lg:gap-y-12">
        <div className="self-end">
          <p className="ev-rise kicker text-neutral-400">{labels.kicker}</p>
          <h2 className="ev-rise mt-6 font-heading text-[length:clamp(3rem,5.6vw,6rem)] leading-[0.95] font-light tracking-[-0.01em]">
            <Mixed text={ahead ? labels.upcomingTitle : labels.pastTitle} />
          </h2>
          <p className="ev-rise mt-6 max-w-md text-[0.9375rem] leading-[1.65] text-white/70">{labels.description}</p>
        </div>

        <div className="self-start lg:col-start-1">
          <ol className="mt-10 flex flex-col gap-2 max-md:mt-10">
            {shown.map((e, i) => (
              <li key={e.slug} className="ev-rise">
                <Link
                  href={e.href}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={`group grid grid-cols-[4.5rem_1fr_auto] items-center gap-x-6 py-4 transition-colors duration-500 max-md:grid-cols-[3.5rem_1fr] max-md:gap-x-4 ${
                    i === current ? "text-white" : "text-white/40 hover:text-white max-lg:text-white"
                  }`}
                >
                  <span className="flex flex-col items-start">
                    <span className="font-heading text-[2.75rem] leading-none tabular-nums max-md:text-[2.25rem]">{e.day}</span>
                    <span className="mt-1 text-[0.625rem] font-semibold tracking-[0.18em]">{e.month}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.6875rem] tracking-[0.14em] uppercase opacity-70">
                      {labels.type[e.type]}
                      {!ahead && ` · ${labels.ended}`}
                    </span>
                    <span className="mt-1.5 block font-heading text-[length:clamp(1.5rem,2vw,2rem)] leading-[1.1]">{e.title}</span>
                    <span className="mt-2 block text-[0.8125rem] leading-snug opacity-70">{e.when}</span>
                  </span>
                  <svg
                    viewBox="0 0 25 10"
                    className={`w-6 transition-[translate,opacity] duration-500 ease-(--ease-sajiwa) max-md:hidden ${i === current ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}
                    fill="none"
                    aria-hidden
                  >
                    <path d="M0.5 5H24.5" stroke="currentColor" strokeLinecap="round" />
                    <path d="M19.5 0.5L24.5 5L19.5 9.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="bevel" />
                  </svg>
                </Link>
              </li>
            ))}
          </ol>

          <div className="ev-rise mt-10">
            <PillButton href={href} tone="light">
              {labels.all}
            </PillButton>
          </div>
        </div>

        <div className="w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 max-lg:row-start-2 max-lg:max-w-[26rem]">
          <Link href={shown[current].href} tabIndex={-1} aria-hidden className="ev-frame relative block aspect-[4/5] overflow-hidden bg-white/5 ring-1 ring-white/10 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)]">
            {shown.map((e, i) => (
              <Img
                key={e.slug}
                sizes="(max-width: 1023px) 92vw, 30vw"
                src={e.poster}
                alt=""
                loading="lazy"
                style={e.posterPosition ? { objectPosition: e.posterPosition } : undefined}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-(--ease-sajiwa) ${i === current ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </Link>
          <p className="ev-rise mt-4 flex justify-between text-[0.6875rem] tracking-[0.14em] text-white/60 uppercase tabular-nums">
            <span>{ahead ? labels.upcoming : labels.past}</span>
            <span>
              <span className="text-white">{String(current + 1).padStart(2, "0")}</span> / {String(shown.length).padStart(2, "0")}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
