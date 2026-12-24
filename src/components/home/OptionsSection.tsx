"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoUrl, type PhotoSrc } from "@/lib/cms/photo";
import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import { inOrder } from "@/components/motion/queue";

/** `href`: the option's own page (a project), linked under its text. */
type OptionItem = { name: string; text: string; image: PhotoSrc; href?: string };

type Props = {
  id: string;
  items: OptionItem[];
  /** The section's name, set as its kicker. */
  title: string;
  stat: { value: string; label: string };
  cta: { href: string; label: string; external?: boolean };
  /** Label of the link to the picked option's page, for items with `href`. */
  itemCta?: string;
  /** white panel (default) or black panel */
  tone?: "light" | "dark";
  /** Desktop side of the photo; on small screens it always follows the list. */
  mediaSide?: "left" | "right";
};

/**
 * Port of the reference "…Options" sections: the section's name as a small
 * kicker over a list of choices (the picked name rolls into italic), a large
 * photo beside it that wipes to the selected option,
 * frosted round prev/next buttons, and a stat. Nothing is written on the photo.
 */
export function OptionsSection({ id, items, title, stat, cta, itemCta, tone = "light", mediaSide = "right" }: Props) {
  const scope = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  /** Hover marker (the reference's thin line left of the hovered row): sits on a row, fades out in place on leave. */
  const [marker, setMarker] = useState<{ top: number; height: number; on: boolean } | null>(null);
  const dark = tone === "dark";
  // photos wipe in from the screen's outer edge, whichever side they sit on
  const hidden = mediaSide === "left" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";

  const { contextSafe } = useGSAP(
    (context) =>
      // queued with the other sections (page order, one per task): see motion/queue.ts
      inOrder(() =>
        context.add(() => {
          // reduced motion: the panel, photo and list simply stand (the entrance left the list invisible there)
          if (prefersReducedMotion()) return;
          const tl = gsap.timeline({ scrollTrigger: { trigger: scope.current, start: "top 65%" } });
          tl.fromTo(".opt-panel", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power2.inOut" }, 0)
            .fromTo(".opt-media", { clipPath: hidden }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.inOut" }, 0.1)
            .from(".opt-head, .opt-item", { opacity: 0, y: "1.5rem", duration: 0.8, stagger: 0.07, ease: "power2.out" }, 0.6)
            .from(".opt-foot", { opacity: 0, y: "1rem", duration: 0.8, ease: "power2.out" }, 0.9);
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
      { clipPath: hidden },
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
    <section ref={scope} id={id} className={`relative ${dark ? "bg-charcoal bg-[url(/home/intro/pietra.webp)] bg-cover bg-center text-white" : "bg-white text-ink"}`}>
      <div className={`flex min-h-screen items-stretch max-lg:flex-col ${mediaSide === "left" ? "lg:flex-row-reverse" : ""}`}>
        {/* list panel */}
        <div className="opt-panel flex w-[42%] flex-col justify-between px-20 pt-36 pb-16 max-xl:px-12 max-lg:w-full max-lg:pt-28 max-md:px-5">
          <div>
            <h2 className={`opt-head kicker mb-8 max-md:mb-6 ${dark ? "text-terracotta-light" : "text-terracotta"}`}>{title}</h2>
            <ul
              className="relative flex flex-col"
              onMouseLeave={() => setMarker((m) => (m ? { ...m, on: false } : m))}
            >
              <span
                aria-hidden
                className={`pointer-events-none absolute top-0 -left-6 w-px transition-[transform,height,opacity] duration-500 ease-(--ease-sajiwa) max-md:-left-3 ${dark ? "bg-white" : "bg-charcoal"}`}
                style={{ height: marker?.height ?? 0, transform: `translateY(${marker?.top ?? 0}px)`, opacity: marker?.on ? 1 : 0 }}
              />
              {items.map((it, i) => (
                <li
                  key={it.href ?? it.name}
                  className="opt-item"
                  onMouseEnter={(e) => {
                    const li = e.currentTarget;
                    setMarker({ top: li.offsetTop + li.offsetHeight * 0.15, height: li.offsetHeight * 0.7, on: true });
                  }}
                >
                  {/*
                    click (or Enter / Space) only: hovering down the list would start a wipe per row.
                    Picking rolls the name: the upright line slides up and out while the italic copy rises in.
                  */}
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onClick={() => select(i)}
                    className="group relative block w-full cursor-pointer overflow-hidden text-left max-lg:min-h-11"
                  >
                    <span
                      className={`font-heading text-[length:clamp(2rem,2.9vw,3.5rem)] font-normal tracking-[-0.01em] whitespace-nowrap max-md:text-[length:min(2rem,8vw)] block pt-3 pb-3 leading-none transition-[translate,color] duration-500 ease-(--ease-sajiwa) ${
                        i === active ? "-translate-y-full" : ""
                      } ${dark ? "text-neutral-400 group-hover:text-white" : "text-neutral-600 group-hover:text-charcoal"}`}
                    >
                      {it.name}
                    </span>
                    <span
                      aria-hidden
                      className={`font-heading text-[length:clamp(2rem,2.9vw,3.5rem)] font-normal tracking-[-0.01em] whitespace-nowrap max-md:text-[length:min(2rem,8vw)] absolute top-0 left-0 w-full pt-3 pb-3 leading-none italic transition-[translate] duration-500 ease-(--ease-sajiwa) ${
                        i === active ? "translate-y-0" : "translate-y-[120%]"
                      } ${dark ? "text-white" : "text-charcoal"}`}
                    >
                      {it.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/*
            Every option's text sits in the same grid cell and only the picked one is visible, so the
            panel keeps the height of the longest: picking must not resize the section (its cover
            background would rescale and everything below would jump).
          */}
          <div className="opt-text mt-10 grid">
            {items.map((it, i) => (
              <div key={it.href ?? it.name} aria-hidden={i !== active} className={`[grid-area:1/1] ${i === active ? "" : "invisible"}`}>
                <p className={`paragraph max-w-sm ${dark ? "text-white/70" : "text-ink/65"}`}>{it.text}</p>
                {it.href && itemCta && (
                  <Link href={it.href} className={`link mt-6 inline-block ${dark ? "text-white" : "text-ink"}`}>
                    <span className="sr-only">{it.name}: </span>
                    {itemCta}
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className={`opt-foot mt-12 flex flex-wrap items-center justify-between gap-6 border-t pt-8 max-md:mt-10 max-md:gap-y-5 ${dark ? "border-white/15" : "border-neutral-400/30"}`}>
            <div className="flex items-center gap-3">
              <span className="font-heading text-[length:clamp(2rem,2.9vw,3.5rem)] leading-none">{stat.value}</span>
              <span className={`small max-w-[6rem] leading-tight ${dark ? "text-neutral-400" : "text-neutral-600"}`}>{stat.label}</span>
            </div>
            <PillButton href={cta.href} tone={dark ? "light" : "dark"} external={cta.external}>
              {cta.label}
            </PillButton>
          </div>
        </div>

        {/* media */}
        <div className="opt-media relative w-[58%] overflow-hidden max-lg:aspect-[4/3] max-lg:w-full">
          {items.map((it, i) => (
            <div
              key={photoUrl(it.image) + i}
              data-opt={i}
              className="absolute inset-0"
              style={i === 0 ? { zIndex: 1 } : { visibility: "hidden" }}
            >
              <Img sizes="(max-width: 1024px) 100vw, 58vw" src={it.image} alt={it.name} loading="lazy" className="h-full w-full object-cover" />
            </div>
          ))}
          <div className="absolute top-1/2 z-4 flex w-full -translate-y-1/2 justify-between px-6">
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                type="button"
                aria-label={dir < 0 ? "Previous" : "Next"}
                onClick={() => select(active + dir)}
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-charcoal/35 text-white backdrop-blur-[0.375rem] transition-colors duration-500 hover:border-white/70 hover:bg-charcoal/70 max-md:h-11 max-md:w-11"
              >
                <svg viewBox="0 0 25 10" className={`w-4 ${dir < 0 ? "rotate-180" : ""}`} fill="none" aria-hidden>
                  <path d="M0.5 5H24.5" stroke="currentColor" strokeLinecap="round" />
                  <path d="M19.5 0.5L24.5 5L19.5 9.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="bevel" />
                </svg>
              </button>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
