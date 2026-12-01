"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { inOrder } from "@/components/motion/queue";
import { useLenis } from "@/components/providers/SmoothScroll";

type Filter = { id: string; label: string; count: number };

type Props = {
  id: string;
  title: string;
  filterLabel: string;
  /** The first filter shows every card; the others can be deep-linked as `#<id>`. */
  filters: Filter[];
  count: string;
  countOne: string;
  /** Server-rendered `.mc-card` items carrying `data-category`. */
  children: ReactNode;
};

const OPEN = "inset(0% 0% 0% 0%)";
const HEADER = 128;
const captions = (card: HTMLElement) => [...card.children].slice(1);

/**
 * Filter column + card grid (copied from the Showroom grid, plus deep links).
 * Cards rise in on scroll like the Brands index; picking a filter fades the
 * current cards out, swaps the set and rises the new one in, and writes the
 * filter to the URL hash so the view can be shared. Opening the page at
 * `#stone` etc. starts on that filter: an empty anchor per filter at the top
 * of the section lets the browser (or Next's Link) scroll there by itself.
 */
export function MaterialsCatalogueFilter({ id, title, filterLabel, filters, count, countOne, children }: Props) {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const swapTl = useRef<gsap.core.Timeline | null>(null);
  const reveal = useRef<ScrollTrigger[]>([]);
  const lenis = useLenis();
  const all = filters[0].id;
  const [active, setActive] = useState(all);

  const cardsOf = () => gsap.utils.toArray<HTMLElement>(".mc-card", grid.current);
  const show = (cards: HTMLElement[], next: string) => cards.forEach((c) => (c.hidden = next !== all && c.dataset.category !== next));
  /** The filter named by the URL hash: `all` without one, null for an unrelated anchor (#catalogue). */
  const fromHash = () => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash) return all;
    return filters.some((f) => f.id === hash) ? hash : null;
  };

  const { contextSafe } = useGSAP(
    (context) => {
      // before the first paint, so a deep link never flashes the full list
      const initial = fromHash();
      if (initial && initial !== all) {
        show(cardsOf(), initial);
        setActive(initial);
      }
      if (prefersReducedMotion()) return;
      return inOrder(() =>
        context.add(() => {
          const cards = cardsOf().filter((c) => !c.hidden);
          gsap.set(cards.map((c) => c.querySelector(".mc-photo")), { clipPath: "inset(100% 0% 0% 0%)" });
          gsap.set(cards.flatMap(captions), { opacity: 0, y: "1rem" });
          reveal.current = ScrollTrigger.batch(cards, {
            start: "top 85%",
            once: true,
            onEnter: (batch) =>
              gsap
                .timeline()
                .to(batch.map((c) => c.querySelector(".mc-photo")), { clipPath: OPEN, duration: 1.2, stagger: 0.12, ease: "power2.inOut" }, 0)
                .to(batch.flatMap((c) => captions(c as HTMLElement)), { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power2.out" }, 0.5),
          });
        }),
      );
    },
    { scope: root },
  );

  // Wrapped at call time (not during render) so the GSAP context still scopes the tweens.
  const select = (next: string, { fromUrl = false } = {}) => contextSafe(() => {
    if (next === active || !grid.current) return;
    setActive(next);
    if (!fromUrl) {
      const url = window.location.pathname + window.location.search + (next === all ? "" : `#${next}`);
      window.history.replaceState(window.history.state, "", url);
    }
    const cards = cardsOf();
    const incoming = cards.filter((c) => next === all || c.dataset.category === next);

    const swap = () => {
      // once the set changes, scroll position no longer says which cards were "reached": show them all
      reveal.current.forEach((t) => t.kill());
      reveal.current = [];
      gsap.set(cards.map((c) => c.querySelector(".mc-photo")), { clipPath: OPEN });
      gsap.set(cards.flatMap(captions), { opacity: 1, y: 0 });
      show(cards, next);
      ScrollTrigger.refresh();
      // deep in a long list, a shorter one would leave the reader below it
      const top = root.current!.getBoundingClientRect().top;
      if (top < 0) {
        // clear of the floating header
        const y = window.scrollY + top - HEADER;
        if (lenis.current) {
          lenis.current.resize(); // the page just got shorter; Lenis clamps to its old limit until it re-measures
          lenis.current.scrollTo(y, { duration: 1 });
        } else window.scrollTo({ top: y });
      }
    };

    if (prefersReducedMotion()) return swap();

    swapTl.current?.kill();
    const leaving = cards.filter((c) => !c.hidden);
    swapTl.current = gsap
      .timeline()
      .to(leaving, { autoAlpha: 0, y: "1rem", duration: 0.25, ease: "power1.in" })
      .add(swap)
      .fromTo(incoming, { autoAlpha: 0, y: "1.5rem" }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power2.out" });
  })();

  // a hash link to another filter while the page is open (e.g. edited in the address bar)
  useEffect(() => {
    const onHash = () => {
      const next = fromHash();
      if (next) select(next, { fromUrl: true });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  });

  const shown = filters.find((f) => f.id === active)!.count;

  return (
    <section ref={root} id={id} className="relative scroll-mt-32 bg-cream pb-40 text-ink max-md:scroll-mt-24 max-md:pb-24">
      {filters.slice(1).map((f) => (
        <span key={f.id} id={f.id} aria-hidden className="absolute top-0 scroll-mt-32 max-md:scroll-mt-24" />
      ))}
      <div className="wrapper flex items-start justify-between gap-16 max-xl:flex-col max-xl:gap-12">
        <div className="sticky top-32 w-[26%] max-xl:static max-xl:w-full">
          <h2 className="heading-2 text-terracotta">{title}</h2>
          <p id={`${id}-filters`} className="kicker mt-10 text-taupe-dark max-md:mt-8">
            {filterLabel}
          </p>
          <div
            role="group"
            aria-labelledby={`${id}-filters`}
            className="mt-5 flex flex-wrap gap-2.5 max-md:-mx-5 max-md:flex-nowrap max-md:overflow-x-auto max-md:px-5 max-md:pb-1 max-md:[scrollbar-width:none]"
          >
            {filters.map((f) => {
              const on = f.id === active;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => select(f.id)}
                  className={`small h-11 shrink-0 cursor-pointer rounded-full border px-5 font-medium whitespace-nowrap uppercase transition-colors duration-500 ease-(--ease-sajiwa) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta ${
                    on
                      ? "border-terracotta bg-terracotta text-cream"
                      : "border-taupe/40 text-ink hover:border-terracotta hover:text-terracotta"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="small mt-8 uppercase text-taupe max-md:mt-6">
            {shown === 1 ? countOne : count.replace("{n}", String(shown))}
          </p>
        </div>
        <ul ref={grid} className="grid w-[66%] grid-cols-2 gap-x-8 gap-y-20 max-xl:w-full max-lg:gap-y-14 max-md:gap-x-3 max-md:gap-y-9">
          {children}
        </ul>
      </div>
    </section>
  );
}
