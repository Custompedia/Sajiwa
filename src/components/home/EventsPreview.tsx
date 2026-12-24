"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Img } from "@/components/ui/Img";
import { PillButton } from "@/components/ui/PillButton";
import { Mixed } from "@/components/page/About.parts";
import { useNow } from "@/components/page/useNow";
import { inOrder } from "@/components/motion/queue";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { EventCard, EventType } from "@/lib/events";

type Labels = {
  kicker: string;
  title: string;
  description: string;
  /** Plural type names, listed under the description: what kinds of events there are. */
  types: Record<EventType, string>;
  type: Record<EventType, string>;
  next: string;
  more: string;
  latest: string;
  earlier: string;
  ended: string;
  view: string;
  all: string;
  follow: string;
  note: string;
};

/** The next event plus up to three after it: enough to show what kind of events happen here; the rest is one click away. */
const SHOWN = 4;

/**
 * Events & Activity on the home page, on black lit from the right. It opens by
 * saying what the programme is (heading, a paragraph, the kinds of events),
 * then announces: the nearest event as a feature (poster, date, title, summary),
 * across the full width when it is the only one, otherwise beside a short
 * column with the next one to three. Once nothing is ahead, the latest past
 * events take their place. Which is which follows the visitor's clock, as on
 * the events page.
 */
export function EventsPreview({ events, serverNow, labels, href, instagram }: { events: EventCard[]; serverNow: number; labels: Labels; href: string; instagram: string }) {
  const now = useNow(serverNow);
  const upcoming = events.filter((e) => e.end > now).sort((a, b) => a.start - b.start);
  const ahead = upcoming.length > 0;
  const shown = (ahead ? upcoming : events.filter((e) => e.end <= now).sort((a, b) => b.start - a.start)).slice(0, SHOWN);
  const [first, ...rest] = shown;
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".ev-head", { opacity: 0, y: "1.5rem", duration: 0.9, stagger: 0.08, ease: "power2.out", scrollTrigger: { trigger: scope.current, start: "top 70%" } });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".ev-board", start: "top 75%" } });
      tl.fromTo(".ev-poster", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power2.inOut" }, 0)
        .fromTo(".ev-poster img", { scale: 1.15 }, { scale: 1, duration: 1.8, ease: "power2.out" }, 0)
        .from(".ev-rise", { opacity: 0, y: "1.5rem", duration: 0.9, stagger: 0.08, ease: "power2.out" }, 0.35);
    },
    // the visitor's clock can show fewer events than the server's: undo the first set-up's
    // starting states before building it again, or the new entrance starts from opacity 0 and stays there
    { scope, dependencies: [shown.length], revertOnUpdate: true },
  );

  // This section is streamed into a prerendered page and can land after the sections around it were set up: measure
  // again once it has its real height. Queued, so it comes after any setup still waiting; `true` waits for a scroll to end.
  useEffect(() => inOrder(() => ScrollTrigger.refresh(true)), []);

  if (!first) return null;
  const alone = rest.length === 0;
  const typeLine = (e: EventCard) => `${labels.type[e.type]}${ahead ? "" : ` · ${labels.ended}`}`;

  return (
    <section
      ref={scope}
      id="Events"
      className="relative overflow-x-clip bg-charcoal bg-[radial-gradient(ellipse_55%_70%_at_70%_60%,rgb(255_255_255/0.1),transparent_72%)] py-32 text-white max-lg:py-24 max-md:py-20"
    >
      <div className="wrapper">
        {/* what Events & Activity is */}
        <div className="grid grid-cols-12 items-end gap-x-8 gap-y-8 max-lg:grid-cols-1">
          <div className="col-span-7 max-lg:col-span-1">
            <p className="ev-head kicker text-terracotta-light">{labels.kicker}</p>
            <h2 className="ev-head mt-6 font-heading text-[length:clamp(2.75rem,5vw,5.5rem)] leading-[0.98] font-light tracking-[-0.01em] text-balance">
              <Mixed text={labels.title} />
            </h2>
          </div>
          <div className="col-span-5 max-lg:col-span-1 lg:pb-2">
            <p className="ev-head max-w-md text-[0.9375rem] leading-[1.65] text-white/70">{labels.description}</p>
            <p className="ev-head mt-5 text-[0.6875rem] tracking-[0.16em] text-white/50 uppercase">
              {(Object.keys(labels.types) as EventType[]).map((t) => labels.types[t]).join("  ·  ")}
            </p>
          </div>
        </div>

        {/* the announcements: one feature, plus a column for the next one or two */}
        <div className={`ev-board mt-20 grid gap-x-16 gap-y-14 max-lg:mt-14 ${alone ? "" : "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"}`}>
          <article className={`flex gap-x-12 gap-y-8 max-md:flex-col ${alone ? "items-center" : "items-start max-xl:flex-col"}`}>
            <Link
              href={first.href}
              tabIndex={-1}
              aria-hidden
              className={`ev-poster group relative block aspect-[4/5] shrink-0 overflow-hidden bg-white/5 ring-1 ring-white/10 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)] max-md:w-full max-md:max-w-[26rem] ${
                alone ? "w-[min(34%,26rem)] max-lg:w-[42%]" : "w-[46%] max-xl:w-full max-xl:max-w-[24rem]"
              }`}
            >
              <Img
                sizes={alone ? "(max-width: 767px) 92vw, 30vw" : "(max-width: 767px) 92vw, (max-width: 1279px) 40vw, 26vw"}
                src={first.poster}
                alt=""
                loading="lazy"
                style={first.posterPosition ? { objectPosition: first.posterPosition } : undefined}
                className="h-full w-full object-cover transition-[scale] duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.03]"
              />
            </Link>

            <div className="min-w-0 flex-1">
              <p className="ev-rise flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] tracking-[0.16em] uppercase">
                <span className="text-white">{ahead ? labels.next : labels.latest}</span>
                <span aria-hidden className="h-px w-6 bg-white/30" />
                <span className="text-white/55">{typeLine(first)}</span>
              </p>
              <p className="ev-rise mt-6 flex items-end gap-3">
                <span className={`font-heading leading-[0.8] font-light tabular-nums ${alone ? "text-[length:clamp(4rem,7vw,7rem)]" : "text-[length:clamp(3.5rem,5vw,5rem)]"}`}>{first.day}</span>
                <span className="pb-1 text-[0.75rem] font-semibold tracking-[0.18em]">{first.month}</span>
              </p>
              <h3 className={`ev-rise mt-6 font-heading leading-[1.08] text-balance ${alone ? "text-[length:clamp(2rem,3.2vw,3.25rem)]" : "text-[length:clamp(1.75rem,2.4vw,2.5rem)]"}`}>
                <Link href={first.href} className="transition-opacity duration-500 hover:opacity-75">
                  {first.title}
                </Link>
              </h3>
              <p className="ev-rise mt-5 max-w-lg text-[0.9375rem] leading-[1.65] text-white/70">{first.summary}</p>
              <p className="ev-rise mt-5 flex flex-col gap-1 text-[0.8125rem] leading-snug text-white/60">
                <span>{first.when}</span>
                <span>{first.place}</span>
              </p>
              <div className="ev-rise mt-8">
                <PillButton href={first.href} tone="light">
                  {labels.view}
                </PillButton>
              </div>
            </div>
          </article>

          {!alone && (
            <aside>
              <p className="ev-rise text-[0.6875rem] tracking-[0.16em] text-white/55 uppercase">{ahead ? labels.more : labels.earlier}</p>
              <ul className="mt-6 flex flex-col gap-8">
                {rest.map((e) => (
                  <li key={e.slug} className="ev-rise">
                    <Link href={e.href} className="group grid grid-cols-[6.5rem_1fr] items-center gap-6 max-md:grid-cols-[5.5rem_1fr] max-md:gap-5">
                      <span className="relative block aspect-[4/5] overflow-hidden bg-white/5 ring-1 ring-white/10">
                        <Img
                          sizes="7rem"
                          src={e.poster}
                          alt=""
                          loading="lazy"
                          style={e.posterPosition ? { objectPosition: e.posterPosition } : undefined}
                          className="h-full w-full object-cover transition-[scale] duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.05]"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.6875rem] tracking-[0.14em] text-white/55 uppercase">
                          {e.day} {e.month} · {typeLine(e)}
                        </span>
                        <span className="mt-2 block font-heading text-[length:clamp(1.375rem,1.7vw,1.75rem)] leading-[1.12] transition-opacity duration-500 group-hover:opacity-75">
                          {e.title}
                        </span>
                        <span className="mt-2 block text-[0.8125rem] leading-snug text-white/60">{e.when}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>

        <div className="ev-rise mt-20 flex flex-wrap items-center gap-x-8 gap-y-5 max-lg:mt-14">
          <PillButton href={href} tone="light">
            {labels.all}
          </PillButton>
          <a href={instagram} target="_blank" rel="noopener noreferrer" className="link text-white">
            {labels.follow}
          </a>
          <p className="text-[0.8125rem] text-white/55">{labels.note}</p>
        </div>
      </div>
    </section>
  );
}
