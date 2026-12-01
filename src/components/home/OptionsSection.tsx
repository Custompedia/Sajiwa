"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";
import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import { inOrder } from "@/components/motion/queue";

type OptionItem = { name: string; text: string; image: string };

type Props = {
  id: string;
  items: OptionItem[];
  bigTitle: string;
  stat: { value: string; label: string };
  cta: { href: string; label: string; external?: boolean };
  /** cream panel (default) or charcoal panel */
  tone?: "light" | "dark";
};

/**
 * Port of the reference "…Options" sections: a list of choices on the left
 * (active item in italic), a large photo on the right that wipes to the
 * selected option, round prev/next buttons, a faint giant title and a stat.
 */
export function OptionsSection({ id, items, bigTitle, stat, cta, tone = "light" }: Props) {
  const scope = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  /** Hover marker (the reference's thin line left of the hovered row): sits on a row, fades out in place on leave. */
  const [marker, setMarker] = useState<{ top: number; height: number; on: boolean } | null>(null);
  const dark = tone === "dark";

  const { contextSafe } = useGSAP(
    (context) =>
      // queued with the other sections (page order, one per task): see motion/queue.ts
      inOrder(() =>
        context.add(() => {
          const title = SplitText.create(".opt-big", { type: "chars" });
          const tl = gsap.timeline({ scrollTrigger: { trigger: scope.current, start: "top 65%" } });
          tl.fromTo(".opt-panel", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power2.inOut" }, 0)
            .fromTo(".opt-media", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.inOut" }, 0.1)
            .from(".opt-item", { opacity: 0, y: "1.5rem", duration: 0.8, stagger: 0.07, ease: "power2.out" }, 0.6)
            .from(".opt-foot", { opacity: 0, y: "1rem", duration: 0.8, ease: "power2.out" }, 0.9)
            .from(title.chars, { opacity: 0, y: "30%", duration: 0.9, stagger: 0.05, ease: "power2.out" }, 0.9);
        }),
      ),
    { scope },
  );

  /*
   * The photo layers' stacking and visibility belong to GSAP alone (React only
   * renders their initial state): when both wrote z-index, a re-render could
   * drop the photo being wiped in under the old one. `shown` is the photo fully
   * on screen; a running wipe is finished before the next one starts, so
   * picking quickly never uncovers an empty panel.
   */
  const shown = useRef(0);
  const wipe = useRef<gsap.core.Tween | null>(null);

  // Wrapped at click time (not during render) so the GSAP context still scopes the selectors.
  const select = (i: number) => contextSafe(() => {
    const next = (i + items.length) % items.length;
    if (next === active) return;
    wipe.current?.progress(1);
    const from = shown.current;
    setActive(next);
    gsap.utils.toArray<HTMLElement>("[data-opt]").forEach((layer, k) =>
      gsap.set(layer, {
        zIndex: k === next ? 2 : k === from ? 1 : 0,
        visibility: k === next || k === from ? "visible" : "hidden",
      }),
    );
    const layer = `[data-opt="${next}"]`;
    wipe.current = gsap.fromTo(
      layer,
      { clipPath: "inset(0% 0% 0% 100%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1,
        ease: "power2.inOut",
        onComplete: () => {
          wipe.current = null;
          shown.current = next;
        },
      },
    );
    gsap.fromTo(`${layer} img`, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: "power2.out" });
    gsap.fromTo(".opt-text", { opacity: 0, y: "0.75rem" }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" });
  })();

  return (
    <section ref={scope} id={id} className={`relative ${dark ? "bg-charcoal text-cream" : "bg-cream text-ink"}`}>
      <div className="flex min-h-screen items-stretch max-lg:flex-col">
        {/* list panel */}
        <div className="opt-panel flex w-[38%] flex-col justify-between px-20 pt-36 pb-16 max-xl:px-12 max-lg:w-full max-lg:pt-28 max-md:px-5">
          <ul
            className="relative flex flex-col gap-1"
            onMouseLeave={() => setMarker((m) => (m ? { ...m, on: false } : m))}
          >
            <span
              aria-hidden
              className={`pointer-events-none absolute top-0 -left-6 w-px transition-[transform,height,opacity] duration-500 ease-(--ease-sajiwa) max-md:-left-3 ${dark ? "bg-terracotta-light" : "bg-terracotta"}`}
              style={{ height: marker?.height ?? 0, transform: `translateY(${marker?.top ?? 0}px)`, opacity: marker?.on ? 1 : 0 }}
            />
            {items.map((it, i) => (
              <li
                key={it.name}
                className="opt-item"
                onMouseEnter={(e) => {
                  const li = e.currentTarget;
                  setMarker({ top: li.offsetTop + li.offsetHeight * 0.15, height: li.offsetHeight * 0.7, on: true });
                }}
              >
                {/* click (or Enter / Space) only: hovering down the list would start a wipe per row */}
                <button
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => select(i)}
                  className={`cursor-pointer text-left font-heading text-[2.5rem] leading-[1.15] transition-[color,font-style] duration-500 max-xl:text-[2rem] max-lg:min-h-11 max-md:text-[length:clamp(1.75rem,8vw,2rem)] ${
                    i === active ? (dark ? "text-cream italic" : "text-charcoal italic") : dark ? "text-taupe-light/70 hover:text-cream" : "text-taupe hover:text-charcoal"
                  }`}
                >
                  {it.name}
                </button>
              </li>
            ))}
          </ul>

          <p className={`opt-text paragraph mt-10 max-w-sm ${dark ? "text-cream/70" : "text-ink/65"}`}>{items[active].text}</p>

          <div className={`opt-foot mt-12 flex flex-wrap items-center justify-between gap-6 border-t pt-8 max-md:mt-10 max-md:gap-y-5 ${dark ? "border-cream/15" : "border-taupe/30"}`}>
            <div className="flex items-center gap-3">
              <span className="font-heading text-[3rem] leading-none">{stat.value}</span>
              <span className={`small max-w-[6rem] uppercase ${dark ? "text-cream/60" : "text-taupe"}`}>{stat.label}</span>
            </div>
            <PillButton href={cta.href} tone={dark ? "light" : "dark"} external={cta.external}>
              {cta.label}
            </PillButton>
          </div>
        </div>

        {/* media */}
        <div className="opt-media relative w-[62%] overflow-hidden max-lg:aspect-[4/3] max-lg:w-full">
          {items.map((it, i) => (
            <div
              key={it.image + i}
              data-opt={i}
              className="absolute inset-0"
              style={i === 0 ? { zIndex: 1 } : { visibility: "hidden" }}
            >
              <Img sizes="(max-width: 1024px) 100vw, 62vw" src={it.image} alt={it.name} loading="lazy" className="h-full w-full object-cover" />
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 z-3 bg-linear-to-t from-charcoal/45 via-transparent to-transparent" />

          <div className="absolute top-1/2 z-4 flex w-full -translate-y-1/2 justify-between px-6">
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                type="button"
                aria-label={dir < 0 ? "Previous" : "Next"}
                onClick={() => select(active + dir)}
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-cream/50 bg-charcoal/20 text-cream transition-colors duration-500 hover:bg-cream hover:text-charcoal"
              >
                <svg viewBox="0 0 25 10" className={`w-5 ${dir < 0 ? "rotate-180" : ""}`} fill="none" aria-hidden>
                  <path d="M0.5 5H24.5" stroke="currentColor" strokeLinecap="round" />
                  <path d="M19.5 0.5L24.5 5L19.5 9.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="bevel" />
                </svg>
              </button>
            ))}
          </div>

          <h3
            aria-hidden
            className="opt-big pointer-events-none absolute right-8 bottom-6 z-4 font-heading text-[length:min(9rem,8vw)] leading-none text-cream/85 uppercase max-lg:text-[10vw] max-md:right-4 max-md:bottom-4 max-md:text-[13vw]"
          >
            {bigTitle}
          </h3>
        </div>
      </div>
    </section>
  );
}
