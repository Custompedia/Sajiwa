"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { Flip } from "gsap/Flip";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { inOrder } from "@/components/motion/queue";
import { useLenis } from "@/components/providers/SmoothScroll";
import { kickerIn, linesIn, READ } from "./About.kit";
import { MaterialsFilterPanel } from "./MaterialsFilterPanel";

gsap.registerPlugin(Flip);

type Chip = { id: string; label: string; count: number };
type Selection = { family: string; brand: string | null };

type Props = {
  id: string;
  /** Kicker and title, server-rendered. */
  header: ReactNode;
  text: string;
  /** Material chips; the first ("all") shows every piece. */
  families: Chip[];
  brands: (Chip & { family: string })[];
  total: number;
  t: {
    filters: string;
    toggle: string;
    open: string;
    close: string;
    /** `{n}` filters in use. */
    active: string;
    /** Phones: the sheet's button, `{n}` pieces. */
    apply: string;
    applyOne: string;
    material: string;
    brand: string;
    search: string;
    clear: string;
    /** `{n}` pieces shown of `{total}`. */
    shown: string;
    reset: string;
    /** `{q}` is the search text. */
    empty: string;
    emptyText: string;
  };
  /** Server-rendered `.mc-card` items carrying data-family, data-brand and data-search. */
  children: ReactNode;
};

const ALL = "all";
const EVERYTHING: Selection = { family: ALL, brand: null };
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

function FilterChip({ chip, on, onClick }: { chip: Chip; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[0.6875rem] font-medium tracking-[0.08em] whitespace-nowrap uppercase transition-colors duration-500 ease-(--ease-sajiwa) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta ${
        on ? "border-terracotta bg-terracotta text-cream" : "border-taupe/40 text-ink hover:border-terracotta hover:text-terracotta"
      }`}
    >
      {chip.label}
      <span className={`text-[0.625rem] font-normal tabular-nums ${on ? "text-cream" : "text-taupe-dark"}`}>{chip.count}</span>
    </button>
  );
}

/**
 * The catalogue's client half: the floating filter (search, material and
 * brand chips; MaterialsFilterPanel) and the grid's rearranging. A material and a brand can be chosen (a brand also lights its
 * material); the choice is written to the URL hash, so `#stone` or `#madana`
 * opens the page filtered, and any in-page link to such a hash (the material
 * chapters above) filters and glides down to the grid instead of jumping. A new search
 * looks through the whole catalogue, and the chips can then narrow it.
 * Cards rise and tilt into place as they arrive; after a change the cards
 * that stay move to their new places with GSAP Flip, the others fade out,
 * new ones rise in, and the slots of the editorial rhythm are renumbered.
 */
export function MaterialsCatalogueFilter({ id, header, text, families, brands, total, t, children }: Props) {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const headerButton = useRef<HTMLButtonElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const flip = useRef<gsap.core.Timeline | null>(null);
  const reveal = useRef<ScrollTrigger[]>([]);
  const lenis = useLenis();
  const [sel, setSel] = useState<Selection>(EVERYTHING);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(total);
  const [open, setOpen] = useState(false);
  const [inView, setInView] = useState(false);
  // the latest choice, for listeners and the debounced search
  const current = useRef({ sel, query: "" });

  const selectionOf = (hashId: string): Selection | null => {
    if (!hashId || hashId === ALL) return EVERYTHING;
    if (families.some((f) => f.id === hashId)) return { family: hashId, brand: null };
    const brand = brands.find((b) => b.id === hashId);
    return brand ? { family: brand.family, brand: brand.id } : null;
  };
  const cardsOf = () => gsap.utils.toArray<HTMLElement>(".mc-card", grid.current);

  /** Show the matching cards, renumber their slots, and animate the change unless told not to. */
  const apply = (next: Selection, q: string, animate: boolean) => {
    const cards = cardsOf();
    const match = (c: HTMLElement) =>
      (next.family === ALL || c.dataset.family === next.family) &&
      (!next.brand || c.dataset.brand === next.brand) &&
      (!q || fold(c.dataset.search ?? "").includes(q));
    const state = animate ? Flip.getState(cards, { props: "opacity" }) : null;
    // finish a running rearrangement first, so its absolutely placed cards are back in the flow
    flip.current?.progress(1).kill();
    const list = grid.current!;
    const before = list.offsetHeight;

    if (reveal.current.length) {
      // once the set changes, scroll position no longer says which cards were "reached": show them all
      reveal.current.forEach((st) => st.kill());
      reveal.current = [];
      gsap.set(cards.flatMap((c) => [c, c.querySelector(".mc-img"), c.querySelector(".mc-cap")]), { clearProps: "opacity,transform" });
    }

    let n = 0;
    cards.forEach((c) => {
      const on = match(c);
      c.hidden = !on;
      if (!on) return;
      c.dataset.slot = String(n % 10);
      c.toggleAttribute("data-odd", n % 2 === 1);
      n++;
    });
    setShown(n);

    const settled = () => {
      list.style.minHeight = "";
      lenis.current?.resize(); // the page height changed; Lenis clamps to its old limit until it re-measures
      ScrollTrigger.refresh();
    };
    if (!state) return settled();
    // the cards are lifted out of the flow while they move: hold the list's height so the page cannot shrink under the reader
    list.style.minHeight = `${Math.max(before, list.offsetHeight)}px`;
    flip.current = Flip.from(state, {
      duration: 0.9,
      ease: READ,
      absolute: true,
      stagger: 0.015,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.25, stagger: 0.05, ease: READ }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.35, ease: "power1.in" }),
      onComplete: settled,
    });
  };

  /** Bring the top of the grid to the top of the screen. */
  const toBar = (onlyIfPassed = false) => {
    const el = anchor.current;
    if (!el || (onlyIfPassed && el.getBoundingClientRect().top >= 0)) return;
    if (lenis.current) lenis.current.scrollTo(el, { duration: 1.4, offset: -24 });
    else el.scrollIntoView();
  };

  const { contextSafe } = useGSAP(
    (context) => {
      // before the first paint, so a deep link never flashes the full list
      const initial = selectionOf(decodeURIComponent(window.location.hash.slice(1)));
      if (initial && initial !== EVERYTHING) {
        current.current.sel = initial;
        setSel(initial);
        apply(initial, "", false);
      }
      if (prefersReducedMotion()) return;
      return inOrder(() =>
        context.add(() => {
          const r = root.current!;
          kickerIn(r);
          linesIn(r.querySelector(".ct-title"), { delay: 0.3 });
          linesIn(r.querySelector(".ct-text"), { delay: 0.5 });
          gsap.from(r.querySelector(".ct-open"), { opacity: 0, y: "0.75rem", duration: 0.8, delay: 0.6, ease: "power2.out", scrollTrigger: { trigger: r, start: "top 70%" } });

          // cards rise and tilt into place, the photo settling inside its frame, the caption last
          const cards = cardsOf().filter((c) => !c.hidden);
          gsap.set(cards, { opacity: 0, y: 90, rotation: (i) => (i % 2 ? 2.5 : -2.5), transformOrigin: "50% 100%" });
          gsap.set(cards.map((c) => c.querySelector(".mc-img")), { scale: 1.18 });
          gsap.set(cards.map((c) => c.querySelector(".mc-cap")), { opacity: 0, y: "1rem" });
          reveal.current = ScrollTrigger.batch(cards, {
            start: "top 92%",
            once: true,
            onEnter: (batch) =>
              gsap
                .timeline()
                .to(batch, { opacity: 1, y: 0, rotation: 0, duration: 1.2, stagger: 0.14, ease: READ }, 0)
                .to(batch.map((c) => c.querySelector(".mc-img")), { scale: 1, duration: 1.8, stagger: 0.14, ease: "power2.out" }, 0)
                .to(batch.map((c) => c.querySelector(".mc-cap")), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out" }, 0.45),
          });
        }),
      );
    },
    { scope: root },
  );

  // Wrapped at call time (not during render) so the GSAP context still scopes the tweens.
  const choose = (next: Selection, { fromUrl = false } = {}) =>
    contextSafe(() => {
      const { sel: was, query: q } = current.current;
      if (next.family === was.family && next.brand === was.brand) return;
      current.current.sel = next;
      setSel(next);
      if (!fromUrl) {
        const hash = next.brand ?? (next.family === ALL ? "" : next.family);
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + (hash ? `#${hash}` : ""));
      }
      apply(next, q, !prefersReducedMotion());
    })();

  // debounced, so a word typed quickly rearranges the grid once
  useEffect(() => {
    const q = fold(query);
    if (q === current.current.query) return;
    const timer = setTimeout(
      contextSafe(() => {
        const now = current.current;
        // a new search looks through the whole catalogue; the chips can narrow it afterwards
        if (!now.query && q && (now.sel.family !== ALL || now.sel.brand)) {
          now.sel = EVERYTHING;
          setSel(EVERYTHING);
          window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
        }
        now.query = q;
        apply(now.sel, q, !prefersReducedMotion());
      }),
      180,
    );
    return () => clearTimeout(timer);
  });

  useEffect(() => {
    // a hash edited in the address bar while the page is open
    const onHash = () => {
      const next = selectionOf(decodeURIComponent(window.location.hash.slice(1)));
      if (next) choose(next, { fromUrl: true });
    };
    // in-page links to a filter (the material chapters): filter, then glide to the bar instead of jumping
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.("a[href^='#']");
      const next = link && selectionOf(decodeURIComponent(link.getAttribute("href")!.slice(1)));
      if (!link || !next || next === EVERYTHING) return;
      e.preventDefault();
      window.history.replaceState(window.history.state, "", link.getAttribute("href"));
      choose(next, { fromUrl: true });
      toBar();
    };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  });

  // the floating filter shows only while the catalogue fills the screen
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: root.current, start: "top 55%", end: "bottom 65%", onToggle: (self) => setInView(self.isActive) });
    return () => st.kill();
  }, []);

  const active = Number(sel.family !== ALL) + Number(sel.brand !== null) + Number(query.trim() !== "");
  const dirty = active > 0;
  const reset = () => {
    setQuery("");
    current.current.query = "";
    choose(EVERYTHING);
    if (sel.family === ALL && !sel.brand) contextSafe(() => apply(EVERYTHING, "", !prefersReducedMotion()))();
    toBar(true);
  };
  const openFrom = (el: HTMLElement) => {
    opener.current = el;
    setOpen(true);
  };
  const pick = (next: Selection) => {
    choose(next);
    toBar(true);
  };

  const groups = [
    {
      key: "material",
      label: t.material,
      chips: families.map((f) => {
        const on = f.id === sel.family && (f.id !== ALL || !sel.brand);
        // a material chosen again goes back to everything
        const next = on && f.id !== ALL && !sel.brand ? EVERYTHING : { family: f.id, brand: null };
        return <FilterChip key={f.id} chip={f} on={on} onClick={() => pick(next)} />;
      }),
    },
    {
      key: "brand",
      label: t.brand,
      chips: brands.map((b) => {
        const on = b.id === sel.brand;
        const next = on ? { family: sel.family, brand: null } : { family: b.family, brand: b.id };
        return <FilterChip key={b.id} chip={b} on={on} onClick={() => pick(next)} />;
      }),
    },
  ];

  const shownLabel = t.shown.replace("{n}", String(shown)).replace("{total}", String(total));
  const body = (
    <>
      <div className="relative">
        <svg viewBox="0 0 20 20" aria-hidden className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-taupe-dark" fill="none">
          <circle cx="8.5" cy="8.5" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search}
          aria-label={t.search}
          className="h-10 w-full appearance-none rounded-none border-b border-taupe/50 bg-transparent pr-10 pl-7 text-[0.9375rem] text-ink placeholder:text-taupe-dark focus:border-terracotta focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t.clear}
            className="absolute top-1/2 right-0 grid size-10 -translate-y-1/2 cursor-pointer place-items-center text-taupe-dark transition-colors hover:text-terracotta"
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-3.5" fill="none">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
      {groups.map((g) => (
        <div key={g.key} role="group" aria-labelledby={`${id}-${g.key}`} className="mt-5">
          <p id={`${id}-${g.key}`} className="text-[0.6875rem] tracking-[0.08em] uppercase text-taupe-dark">
            {g.label}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">{g.chips}</div>
        </div>
      ))}
    </>
  );

  const summary = (
    <div className="flex items-center justify-between gap-6">
      <p aria-live="polite" className="small uppercase text-taupe-dark tabular-nums">
        {shownLabel}
      </p>
      <button
        type="button"
        onClick={reset}
        disabled={!dirty}
        className="link cursor-pointer text-terracotta transition-opacity duration-500 disabled:pointer-events-none disabled:opacity-0"
      >
        {t.reset}
      </button>
    </div>
  );

  return (
    <section
      ref={root}
      id={id}
      // no scroll anchoring: when cards appear above one in view, the browser would jump the page to keep it in place
      className="relative bg-cream [overflow-anchor:none] pt-40 pb-40 text-ink max-lg:pt-28 max-md:pt-20 max-md:pb-24"
    >
      <div className="wrapper flex items-end justify-between gap-16 max-lg:flex-col max-lg:items-stretch max-lg:gap-10">
        <div className="w-[58%] max-lg:w-full">{header}</div>
        <div className="w-[30%] max-xl:w-[36%] max-lg:w-full max-lg:max-w-[34rem]">
          <p className="ct-text paragraph text-ink/70">{text}</p>
          <button
            type="button"
            ref={headerButton}
            onClick={(e: ReactMouseEvent<HTMLButtonElement>) => openFrom(e.currentTarget)}
            aria-expanded={open}
            aria-controls="catalogue-filter-panel"
            className="ct-open btn btn-dark mt-8 cursor-pointer gap-3 pr-5"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden className="!w-4">
              <path d="M2.5 5.5h15M2.5 14.5h15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="7" cy="5.5" r="2.1" fill="var(--color-cream)" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="13" cy="14.5" r="2.1" fill="var(--color-cream)" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {t.open}
            {active > 0 && <span className="tabular-nums">({active})</span>}
          </button>
        </div>
      </div>

      <MaterialsFilterPanel
        open={open}
        setOpen={setOpen}
        onOpen={openFrom}
        visible={inView}
        active={active}
        shown={shown}
        total={total}
        opener={opener}
        fallback={headerButton}
        t={t}
        apply={(shown === 1 ? t.applyOne : t.apply).replace("{n}", String(shown))}
        onClosed={() => toBar(true)}
        summary={summary}
      >
        {body}
      </MaterialsFilterPanel>

      {/* deep-link targets: every filter id lands here, at the top of the grid */}
      <div ref={anchor} className="relative mt-20 max-md:mt-12">
        {[...families.slice(1), ...brands].map((f) => (
          <span key={f.id} id={f.id} aria-hidden className="absolute -top-6" />
        ))}
      </div>

      <div className="wrapper">
        <ul ref={grid} className="grid grid-cols-2 gap-x-8 gap-y-16 max-md:gap-x-3 max-md:gap-y-10 lg:grid-cols-12 lg:gap-y-28">
          {children}
        </ul>
        {shown === 0 && (
          <div className="mx-auto max-w-[34rem] py-24 text-center max-md:py-16">
            <p className="heading-3">{t.empty.replace("{q}", query.trim())}</p>
            <p className="paragraph mt-5 text-ink/70">{t.emptyText}</p>
            <button type="button" onClick={reset} className="btn btn-dark mt-10 cursor-pointer">
              {t.reset}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
