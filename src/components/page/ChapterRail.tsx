"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";

type Props = {
  label: string;
  /** The chapters in page order; each is the element with id `<prefix>-<id>`. */
  items: { id: string; name: string }[];
  /** The anchors' prefix: "brand" for #brand-astral. */
  prefix: string;
  /** For a dozen chapters (Brands & Materials): closer steps, so the rail still fits a laptop screen. */
  dense?: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A rail of chapters, desktop only (the projects' brands, the brands on
 * Brands & Materials): the numbers stacked at the left edge, the chapter you are in lit
 * with its name running down beside the number. It stays at mid-height while
 * the chapters scroll by and leaves with the last one; place it as the first
 * child of the element that holds them. Its ink follows what is under it
 * ([data-tone]: white over photos and black, black over white). Each number
 * jumps to its chapter, gliding with the page's smooth scroll; so does any
 * other link on the page to a `#<prefix>-…` anchor (the opening's route or index).
 */
export function ChapterRail({ label, items, prefix, dense }: Props) {
  const nav = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const el = nav.current!;
    const route = el.parentElement!;
    const articles = items.map((item) => document.getElementById(`${prefix}-${item.id}`)!);
    const surfaces = [...route.querySelectorAll<HTMLElement>("[data-tone]")];
    const stops = [...el.querySelectorAll<HTMLElement>("[data-i]")];
    // the rail only shows from 1024px (max-lg:hidden); below that there is nothing to keep up to date
    const shown = window.matchMedia("(min-width: 1024px)");
    let current = -1;
    let tone = "";

    /*
     * Page offsets of the chapters and surfaces, measured when ScrollTrigger
     * refreshes and whenever the page changes size, then compared with the
     * scroll position. Reading their rects on every scroll frame forced a
     * style and layout pass right after that frame's GSAP writes.
     */
    let articleTops: number[] = [];
    let surfaceTops: { top: number; tone?: string }[] = [];
    const measure = () => {
      const y = window.scrollY;
      articleTops = articles.map((a) => a.getBoundingClientRect().top + y);
      surfaceTops = surfaces.map((s) => ({ top: s.getBoundingClientRect().top + y, tone: s.dataset.tone }));
    };

    const update = () => {
      if (!shown.matches) return;
      const y = window.scrollY;
      const mid = window.innerHeight / 2;
      // the chapter whose top has passed the middle of the screen
      const next = Math.max(0, articleTops.findLastIndex((top) => top - y <= mid));
      // a photo counts once its doorway is wide open under the rail (a quarter down the screen); until then the surface before it shows there
      const under = surfaceTops.findLast((s) => s.top - y <= (s.tone === "photo" ? window.innerHeight * 0.25 : mid));
      const nextTone = under?.tone === "light" ? "light" : "dark";
      if (next !== current) {
        current = next;
        stops.forEach((stop) => stop.toggleAttribute("data-on", Number(stop.dataset.i) === current));
      }
      if (nextTone !== tone) el.dataset.tone = tone = nextTone;
    };
    const remeasure = () => {
      measure();
      update();
    };
    const st = ScrollTrigger.create({ trigger: route, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: remeasure });
    // a size change anywhere above or inside the chapters moves them (fonts, a re-split heading); observers run after layout, so measuring there is free
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    ro.observe(route);
    shown.addEventListener("change", remeasure);
    remeasure();

    // glide to a chapter from the rail or the opening's links, instead of the browser's jump
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.(`a[href^="#${prefix}-"]`);
      const target = a && document.getElementById(a.getAttribute("href")!.slice(1));
      if (!target) return;
      e.preventDefault();
      history.replaceState(null, "", `#${target.id}`);
      // a page offset, not the element: Lenis measures elements against its own position, which lags a jump made outside it
      if (lenis.current) lenis.current.scrollTo(target.getBoundingClientRect().top + window.scrollY, { duration: 1.6 });
      else target.scrollIntoView();
    };
    document.addEventListener("click", onClick);
    return () => {
      st.kill();
      ro.disconnect();
      shown.removeEventListener("change", remeasure);
      document.removeEventListener("click", onClick);
    };
  }, [lenis, items, prefix]);

  return (
    <nav
      ref={nav}
      aria-label={label}
      data-tone="dark"
      className="group/rail pointer-events-none absolute inset-y-0 left-0 z-10 w-12 text-white transition-colors duration-500 data-[tone=light]:text-ink max-lg:hidden xl:w-20"
    >
      <ol className={`pointer-events-auto sticky flex flex-col items-center ${dense ? "top-[max(5.5rem,calc(50svh-19rem))]" : "top-[calc(50svh-9rem)]"}`}>
        {items.map((item, i) => (
          <li key={item.id} className="flex flex-col items-center">
            {i > 0 && <span aria-hidden className={`w-px bg-current opacity-30 ${dense ? "my-1 h-1.5" : "my-1.5 h-5"}`} />}
            <a
              href={`#${prefix}-${item.id}`}
              data-i={i}
              aria-label={`${pad(i + 1)} ${item.name}`}
              className={`group/stop flex flex-col items-center opacity-55 transition-opacity duration-500 hover:opacity-100 data-[on]:opacity-100 ${dense ? "gap-1.5 py-0.5" : "gap-3 py-1"}`}
            >
              <span className="text-[0.6875rem] font-medium tracking-[0.08em] tabular-nums">{pad(i + 1)}</span>
              {/* the name opens downwards for the chapter you are in, read bottom to top like a book spine */}
              <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-(--ease-sajiwa) group-data-[on]/stop:grid-rows-[1fr]">
                <span className="overflow-hidden">
                  <span className="block rotate-180 pb-1 text-[0.625rem] font-medium tracking-[0.22em] whitespace-nowrap uppercase [writing-mode:vertical-rl]">
                    {item.name}
                  </span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
