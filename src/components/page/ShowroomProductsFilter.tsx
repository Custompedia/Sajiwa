"use client";

import { useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { inOrder } from "@/components/motion/queue";
import { useLenis } from "@/components/providers/SmoothScroll";

type Filter = { id: string; label: string; count: number };

type Props = {
  id: string;
  title: string;
  filterLabel: string;
  /** The first filter shows every card. */
  filters: Filter[];
  count: string;
  countOne: string;
  /** Server-rendered `.sp-card` items carrying `data-category`. */
  children: ReactNode;
};

const OPEN = "inset(0% 0% 0% 0%)";
const HEADER = 128;
const captions = (card: HTMLElement) => [...card.children].slice(1);

/**
 * Filter column + card grid. Cards rise in on scroll like the Brands index;
 * picking a filter fades the current cards out, swaps the set and rises the
 * new one in. Buttons with aria-pressed, result count in a live region.
 */
export function ShowroomProductsFilter({ id, title, filterLabel, filters, count, countOne, children }: Props) {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const swapTl = useRef<gsap.core.Timeline | null>(null);
  const reveal = useRef<ScrollTrigger[]>([]);
  const lenis = useLenis();
  const [active, setActive] = useState(filters[0].id);

  const { contextSafe } = useGSAP(
    (context) => {
      if (prefersReducedMotion()) return;
      return inOrder(() =>
        context.add(() => {
          const cards = gsap.utils.toArray<HTMLElement>(".sp-card", grid.current);
          gsap.set(cards.map((c) => c.querySelector(".sp-photo")), { clipPath: "inset(100% 0% 0% 0%)" });
          gsap.set(cards.flatMap(captions), { opacity: 0, y: "1rem" });
          reveal.current = ScrollTrigger.batch(cards, {
            start: "top 85%",
            once: true,
            onEnter: (batch) =>
              gsap
                .timeline()
                .to(batch.map((c) => c.querySelector(".sp-photo")), { clipPath: OPEN, duration: 1.2, stagger: 0.12, ease: "power2.inOut" }, 0)
                .to(batch.flatMap((c) => captions(c as HTMLElement)), { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power2.out" }, 0.5),
          });
        }),
      );
    },
    { scope: root },
  );

  // Wrapped at click time (not during render) so the GSAP context still scopes the tweens.
  const select = (next: string) => contextSafe(() => {
    if (next === active || !grid.current) return;
    setActive(next);
    const cards = gsap.utils.toArray<HTMLElement>(".sp-card", grid.current);
    const incoming = cards.filter((c) => next === filters[0].id || c.dataset.category === next);

    const swap = () => {
      // once the set changes, scroll position no longer says which cards were "reached": show them all
      reveal.current.forEach((t) => t.kill());
      reveal.current = [];
      gsap.set(cards.map((c) => c.querySelector(".sp-photo")), { clipPath: OPEN });
      gsap.set(cards.flatMap(captions), { opacity: 1, y: 0 });
      cards.forEach((c) => (c.hidden = !incoming.includes(c)));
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

  const shown = filters.find((f) => f.id === active)!.count;

  return (
    <section ref={root} id={id} className="relative bg-cream pb-40 text-ink max-md:pb-24">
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
        <ul ref={grid} className="grid w-[66%] grid-cols-2 gap-x-8 gap-y-20 max-xl:w-full max-lg:gap-y-14 max-md:grid-cols-1 max-md:gap-y-12">
          {children}
        </ul>
      </div>
    </section>
  );
}
