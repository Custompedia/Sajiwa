"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";
import { READ } from "./About.kit";

const DESKTOP = "(min-width: 1024px)";
const PANEL_ID = "catalogue-filter-panel";
/** The chips' scroll area: normally it all fits; on short screens it scrolls with the bar hidden. */
const SCROLL = "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
/** Sticks to the bottom edge while there is more below; at the end it only covers the bottom padding. */
const FADE = "pointer-events-none sticky bottom-0 -mb-5 h-6 bg-linear-to-t from-cream to-transparent";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(DESKTOP);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useDesktop = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP).matches,
    () => true,
  );

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Open, remembering the control that did it. */
  onOpen: (opener: HTMLElement) => void;
  /** The catalogue is on screen: the pill shows only then. */
  visible: boolean;
  /** Filters in use (material, brand, search). */
  active: number;
  shown: number;
  total: number;
  /** Where focus goes back to on close: the control that opened the panel. */
  opener: RefObject<HTMLElement | null>;
  /** Focus target when the opener cannot take focus. */
  fallback: RefObject<HTMLElement | null>;
  t: { filters: string; toggle: string; close: string; active: string };
  /** The search box and chips. */
  children: ReactNode;
  /** The result count and reset, kept in view under the scrolling chips. */
  summary: ReactNode;
  /** Phones: the label of the sheet's closing button ("Show 6 pieces"). */
  apply: string;
  /** Phones: runs whenever the sheet closes (the list behind it may have changed length). */
  onClosed: () => void;
};

function FilterIcon({ className = "size-[1.125rem]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden className={className}>
      <path d="M2.5 5.5h15M2.5 14.5h15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="7" cy="5.5" r="2.1" fill="var(--color-cream)" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="13" cy="14.5" r="2.1" fill="var(--color-cream)" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** The first and last focusable elements inside `el`. */
const focusables = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>("button, input, a[href], [tabindex]:not([tabindex='-1'])")].filter((n) => !n.hidden && n.offsetParent !== null);

/**
 * The catalogue's floating filter. Desktop: a slim glass pill on the left
 * edge, mirroring the Book a Visit tab on the right, that grows into a card
 * (its width and height tween from the pill's to the card's). Phones and
 * tablets: a round glass button bottom-left, clear of Book a Visit and the
 * moodboard button on the right, that opens a bottom sheet over a scrim.
 * Esc, a click outside or the close button closes it; focus moves into the
 * panel on open and back to whatever opened it on close; the sheet keeps
 * Tab inside itself and stops the page scrolling behind it.
 */
export function MaterialsFilterPanel({ open, setOpen, onOpen, visible, active, shown, total, opener, fallback, t, children, summary, apply, onClosed }: Props) {
  const desktop = useDesktop();
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const from = useRef<{ w: number; h: number } | null>(null);
  const closing = useRef(false);
  const pill = useRef<{ w: number; h: number } | null>(null);
  const lenis = useLenis();
  const reduced = () => prefersReducedMotion();

  const panel = () => (desktop ? card.current : sheet.current);

  /** Close with an exit animation, then hand focus back. */
  const close = (restoreFocus = true) => {
    if (closing.current) return;
    closing.current = true;
    const back = () => {
      if (!restoreFocus) return;
      requestAnimationFrame(() => {
        const el = opener.current ?? toggle.current;
        el?.focus({ preventScroll: true });
        // the pill is inert while the catalogue is off screen (a shorter list can leave the reader below it)
        if (document.activeElement !== el) fallback.current?.focus({ preventScroll: true });
      });
    };
    if (desktop) {
      const b = box.current;
      if (b) from.current = { w: b.offsetWidth, h: b.offsetHeight };
      if (reduced() || !card.current) {
        setOpen(false);
        return back();
      }
      gsap.to(card.current, { opacity: 0, duration: 0.18, ease: "power1.in", onComplete: () => (setOpen(false), back()) });
      return;
    }
    lenis.current?.start();
    onClosed();
    if (reduced() || !sheet.current) {
      setOpen(false);
      return back();
    }
    gsap.to(scrim.current, { opacity: 0, duration: 0.4 });
    gsap.to(sheet.current, { yPercent: 100, duration: 0.5, ease: "power2.in", onComplete: () => (setOpen(false), back()) });
  };

  const openPanel = () => {
    const b = box.current;
    if (b) from.current = { w: b.offsetWidth, h: b.offsetHeight };
    onOpen(toggle.current!);
  };

  // size tween between pill and card, or the sheet sliding up, right after the DOM switched
  useLayoutEffect(() => {
    closing.current = false;
    const b = box.current;
    const natural = b && { w: b.offsetWidth, h: b.offsetHeight };
    if (!open && natural) pill.current = natural;
    // opened from elsewhere (the header button): grow from the pill as it last stood
    const start = from.current ?? (open ? pill.current : null);
    from.current = null;
    if (open && !desktop) {
      lenis.current?.stop();
      if (!reduced()) {
        gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.5 });
        gsap.fromTo(sheet.current, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: READ });
      }
    }
    if (!desktop || !b || !start || reduced()) return;
    gsap.fromTo(b, { width: start.w, height: start.h }, { width: natural!.w, height: natural!.h, duration: 0.7, ease: READ, clearProps: "width,height" });
    if (open) gsap.fromTo(card.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.25, ease: "power2.out" });
  }, [open, desktop, lenis]);

  // focus into the panel as it opens
  useEffect(() => {
    if (!open) return;
    const el = (desktop ? card : sheet).current;
    (el?.querySelector<HTMLElement>("input") ?? el?.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true });
  }, [open, desktop]);

  // Esc, a click outside, Tab kept inside the sheet
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      const el = panel();
      if (e.key !== "Tab" || desktop || !el) return;
      const f = focusables(el);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f.at(-1)!.focus();
      } else if (!e.shiftKey && document.activeElement === f.at(-1)) {
        e.preventDefault();
        f[0].focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (box.current?.contains(target) || sheet.current?.contains(target) || opener.current?.contains(target)) return;
      close(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  });

  // Scrolling out of the catalogue closes the card. Only the reader's own scrolling: a search or filter that
  // shortens the list also takes the catalogue off screen, and closing then would shut the card mid-typing.
  useEffect(() => {
    if (visible || !open || !desktop) return;
    const from = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - from) > 80 && close(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  const badge = active > 0 && (
    <span className="grid size-5 place-items-center rounded-full bg-terracotta text-[0.6875rem] leading-none font-medium text-cream tabular-nums">{active}</span>
  );
  const label = `${t.filters}${active ? `, ${t.active.replace("{n}", String(active))}` : ""}`;

  return (
    <>
      <div
        inert={!visible && !open}
        className={`fixed z-[650] transition-[opacity,translate] duration-700 ease-(--ease-sajiwa) lg:top-1/2 lg:left-3 lg:-translate-y-1/2 max-lg:bottom-[max(1rem,env(safe-area-inset-bottom))] max-lg:left-[max(1rem,env(safe-area-inset-left))] ${
          visible || open ? "opacity-100" : "pointer-events-none opacity-0 lg:-translate-x-[150%] max-lg:translate-y-[150%]"
        }`}
      >
        <div
          ref={box}
          className={`relative overflow-hidden border border-ink/10 text-ink shadow-[0_18px_50px_-22px_rgb(0_0_0/0.55)] ${
            open && desktop ? "w-[22rem] rounded-[1.75rem]" : "rounded-full"
          }`}
        >
          {/* the glass sits on its own layer, so nothing inside becomes a containing block for fixed children */}
          <span aria-hidden className="absolute inset-0 bg-cream/85 backdrop-blur-xl" />
          <button
            ref={toggle}
            type="button"
            hidden={open && desktop}
            aria-expanded={open}
            aria-controls={PANEL_ID}
            aria-label={label}
            onClick={() => (open ? close() : openPanel())}
            className="relative flex cursor-pointer items-center gap-3 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-terracotta lg:w-11 lg:flex-col lg:py-4 max-lg:size-13 max-lg:justify-center"
          >
            <FilterIcon />
            <span className="kicker text-[0.6875rem] max-lg:hidden lg:rotate-180 lg:[writing-mode:vertical-rl]">{t.toggle}</span>
            <span className={active ? "max-lg:absolute max-lg:-top-0.5 max-lg:-right-0.5" : "hidden"}>{badge}</span>
            <span className="small text-[0.6875rem] text-taupe-dark tabular-nums max-lg:hidden lg:rotate-180 lg:[writing-mode:vertical-rl]">
              {shown}/{total}
            </span>
          </button>
          {open && desktop && (
            <div ref={card} id={PANEL_ID} role="dialog" aria-label={t.filters} className="relative flex max-h-[min(44rem,84svh)] flex-col">
              <div className="flex items-center justify-between gap-4 border-b border-ink/10 py-1 pr-2 pl-5">
                <p className="kicker flex items-center gap-3 text-[0.75rem]">
                  <FilterIcon />
                  {t.toggle}
                  {badge}
                </p>
                <CloseButton label={t.close} onClick={() => close()} />
              </div>
              <div data-lenis-prevent className={SCROLL}>
                {children}
                <div aria-hidden className={FADE} />
              </div>
              <div className="border-t border-ink/10 px-5 py-3">{summary}</div>
            </div>
          )}
        </div>
      </div>

      {open && !desktop && (
        <>
          <div ref={scrim} aria-hidden className="fixed inset-0 z-[880] bg-charcoal/45" />
          <div
            ref={sheet}
            id={PANEL_ID}
            role="dialog"
            aria-modal="true"
            aria-label={t.filters}
            className="fixed inset-x-0 bottom-0 z-[890] flex max-h-[85svh] flex-col rounded-t-[1.75rem] bg-cream text-ink shadow-[0_-20px_60px_-30px_rgb(0_0_0/0.6)]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-taupe/30 py-1 pr-2 pl-5">
              <p className="kicker flex items-center gap-3 text-[0.75rem]">
                <FilterIcon />
                {t.toggle}
                {badge}
              </p>
              <CloseButton label={t.close} onClick={() => close()} />
            </div>
            <div data-lenis-prevent className={SCROLL}>
              {children}
              <div aria-hidden className={FADE} />
            </div>
            <div className="border-t border-taupe/30 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {summary}
              <button
                type="button"
                onClick={() => close()}
                className="btn btn-dark mt-3 h-12 w-full cursor-pointer justify-center"
              >
                {apply}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-ink/5 hover:text-terracotta focus-visible:outline-2 focus-visible:outline-terracotta"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="size-3.5" fill="none">
        <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}
