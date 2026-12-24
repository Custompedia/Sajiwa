"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useMoodboard } from "@/lib/moodboard";
import { whatsappHref } from "@/lib/contact";
import { SITE_URL } from "@/lib/site";
import { PillButton } from "@/components/ui/PillButton";
import { Mixed } from "@/components/page/About.parts";
import { ProductCard, type ProductCardData } from "@/components/page/ProductCard";
import { linesIn, settleIn } from "@/components/page/About.kit";
import { isClientNavigation } from "@/components/providers/SmoothScroll";
import { SaveToggle } from "./SaveToggle";

type Props = {
  t: Dictionary["moodboard"];
  /** Every piece in the catalogue, in the order of the site. */
  products: ProductCardData[];
  /** Slugs offered when the moodboard is empty. */
  suggested: string[];
  /** The list is what is live now, so a saved piece that is not in it is gone. */
  complete: boolean;
  labels: { count: string; countOne: string; save: string; unsave: string };
  catalogue: string;
  /** The number the list is sent to. */
  whatsapp: string;
};

const noop = () => () => {};
const SIZES = "(max-width: 767px) 92vw, (max-width: 1023px) 45vw, 30vw";

/** The WhatsApp recap (deck slide 30): a greeting, then each saved piece with its page, then the question. */
function moodboardMessage(t: Props["t"], pieces: ProductCardData[]) {
  const list = pieces.map((p, i) => `${i + 1}. ${p.name}\n${SITE_URL}${p.href}`);
  return [t.messageIntro, "", ...list, "", t.messageOutro].join("\n");
}

function Cross() {
  return (
    <svg viewBox="0 0 14 14" className="size-3" aria-hidden>
      <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The moodboard itself, opening like the product page: the centred title, one
 * line under it, the two actions (send via WhatsApp, the one filled button;
 * clear, a quiet link), then the saved pieces as a centred grid, each with its
 * remove button in the same corner, and a quiet link back to the catalogue
 * under it. Empty, it offers three pieces to start from. Saved pieces live in this browser
 * (src/lib/moodboard), so the server sends the page without them; until the
 * browser has read the list, a quiet placeholder holds the space instead of
 * flashing the empty state. Removing a piece offers Undo; clearing everything
 * asks for a second tap.
 */
export function MoodboardBoard({ t, products, suggested, complete, labels, catalogue, whatsapp }: Props) {
  const scope = useRef<HTMLDivElement>(null);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const { slugs, toggle, remove, clear, keep } = useMoodboard();
  const [removed, setRemoved] = useState<ProductCardData | null>(null);
  const [confirm, setConfirm] = useState(false);
  // read during the first render: by the time the list is ready, hydration has finished and the flag is always true
  const [fromLink] = useState(isClientNavigation);

  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const pieces = slugs.flatMap((s) => bySlug.get(s) ?? []);
  const count = pieces.length === 1 ? labels.countOne : labels.count.replace("{n}", String(pieces.length));
  const fill = (s: string, name: string) => s.replace("{product}", name);

  // forget pieces that have left the catalogue, so the count on the header's button is right again
  useEffect(() => {
    if (complete) keep(products.map((p) => p.slug));
  }, [complete, keep, products]);

  // the undo offer and the clear confirmation both expire on their own
  useEffect(() => {
    if (!removed) return;
    const id = setTimeout(() => setRemoved(null), 6000);
    return () => clearTimeout(id);
  }, [removed]);
  useEffect(() => {
    if (!confirm) return;
    const id = setTimeout(() => setConfirm(false), 4000);
    return () => clearTimeout(id);
  }, [confirm]);

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      const root = scope.current!;
      // the heading was painted by the server on a fresh load; it only rises when the page is opened from a link
      if (fromLink) linesIn(root.querySelector(".mb-title"), { delay: 0.15 });
      settleIn(gsap.utils.toArray<HTMLElement>(".pc-img", root), { trigger: root.querySelector(".mb-list") ?? root, stagger: 0.12 });
    },
    { scope, dependencies: [ready] },
  );

  const empty = ready && pieces.length === 0;
  // three across from 1024px, two on tablets, one on phones; rows centre, so a short last row stays balanced
  const card = "w-[calc((100%-5rem)/3)] max-lg:w-[calc((100%-2.5rem)/2)] max-md:w-full";

  return (
    <div ref={scope}>
      <section className="bg-white pt-40 pb-16 text-center text-ink max-lg:pt-36 max-md:pt-28 max-md:pb-10">
        <div className="wrapper flex flex-col items-center">
          {/* keyed: the reveal splits the heading into lines, so a new title needs a fresh element */}
          <h1 key={empty ? "empty" : "list"} className="mb-title heading-1 max-w-[14ch] text-balance">
            <Mixed text={empty ? t.emptyTitle : t.title} />
          </h1>
          <p className="paragraph mt-6 min-h-[1.55em] max-w-[34rem] text-ink/70 max-md:mt-5" role="status">
            {!ready ? <span className="sr-only">{t.loading}</span> : empty ? t.emptyText : t.line.replace("{count}", count)}
          </p>

          {ready && !empty && (
            <div data-book-avoid className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 max-md:mt-8 max-md:w-full max-md:flex-col">
              <a
                href={whatsappHref(moodboardMessage(t, pieces), whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn cursor-pointer justify-between gap-6 border-charcoal bg-charcoal text-white hover:bg-white hover:text-ink focus-visible:outline-charcoal max-md:h-auto max-md:min-h-12 max-md:w-full max-md:py-3.5 max-md:text-left max-md:whitespace-normal max-md:tracking-[0.16em]"
              >
                {t.send}
                <svg viewBox="0 0 25 10" fill="none" aria-hidden>
                  <path d="M0.5 5H24.5M19.5 0.5L24.5 5L19.5 9.5" stroke="currentColor" strokeLinecap="round" />
                </svg>
              </a>
              <button
                type="button"
                onClick={() => {
                  if (!confirm) return setConfirm(true);
                  clear();
                  setConfirm(false);
                  setRemoved(null);
                }}
                className="link cursor-pointer text-neutral-600 hover:text-ink"
              >
                {confirm ? t.clearConfirm : t.clear}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white pb-36 text-ink max-lg:pb-28 max-md:pb-24">
        <div className="wrapper">
          {!ready ? (
            <div aria-hidden className="flex min-h-[60svh] justify-center gap-x-10 max-lg:gap-x-10">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`${card} aspect-[4/5] self-start bg-neutral-100/60 max-lg:last:hidden max-md:[&:not(:first-child)]:hidden`} />
              ))}
            </div>
          ) : (
            <ul className="mb-list flex flex-wrap justify-center gap-x-10 gap-y-16 max-md:gap-y-12">
              {empty
                ? suggested.flatMap((s) => bySlug.get(s) ?? []).map((p) => (
                    <ProductCard
                      key={p.slug}
                      {...p}
                      sizes={SIZES}
                      heading="h2"
                      className={card}
                      action={<SaveToggle slug={p.slug} labels={{ save: fill(labels.save, p.name), remove: fill(labels.unsave, p.name) }} />}
                    />
                  ))
                : pieces.map((p, i) => (
                    <ProductCard
                      key={p.slug}
                      {...p}
                      sizes={SIZES}
                      heading="h2"
                      className={card}
                      action={
                        <button
                          type="button"
                          data-remove
                          onClick={() => {
                            remove(p.slug);
                            setRemoved(p);
                            // the button is gone with its card: keep keyboard focus on the board (next card, or Undo)
                            requestAnimationFrame(() => {
                              const root = scope.current;
                              const left = root?.querySelectorAll<HTMLElement>(".mb-list [data-remove]") ?? [];
                              (left[i] ?? left[i - 1] ?? root?.querySelector<HTMLElement>("[data-undo]"))?.focus({ preventScroll: true });
                            });
                          }}
                          aria-label={fill(t.remove, p.name)}
                          className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/30 bg-charcoal/45 text-white backdrop-blur-md transition-colors duration-500 hover:bg-charcoal focus-visible:outline-white"
                        >
                          <Cross />
                        </button>
                      }
                    />
                  ))}
            </ul>
          )}
          {ready && (
            <div className="mt-16 flex justify-center max-md:mt-12">
              {empty ? (
                <PillButton href={catalogue} className="max-md:w-full max-md:justify-between">
                  {t.browse}
                </PillButton>
              ) : (
                <Link href={catalogue} className="link text-ink">
                  {t.add}
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      <div
        role="status"
        className={`fixed left-1/2 z-800 flex -translate-x-1/2 items-center gap-6 rounded-full bg-charcoal py-2.5 pr-2.5 pl-6 text-white shadow-[0_14px_40px_-16px_rgb(0_0_0/0.6)] transition-[opacity,translate] duration-500 ease-(--ease-sajiwa) bottom-8 max-lg:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.75rem)] max-md:max-w-[calc(100vw-2rem)] ${
          removed ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        {removed && (
          <>
            <span className="small truncate">{fill(t.removed, removed.name)}</span>
            <button
              type="button"
              data-undo
              onClick={() => {
                toggle(removed.slug);
                setRemoved(null);
              }}
              className="kicker relative shrink-0 cursor-pointer rounded-full border border-white/40 px-4 py-2 before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] text-[0.6875rem] transition-colors hover:bg-white hover:text-ink focus-visible:outline-white"
            >
              {t.undo}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
