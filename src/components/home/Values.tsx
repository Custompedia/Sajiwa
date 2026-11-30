"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { PillButton } from "@/components/ui/PillButton";

type Props = {
  lang: string;
  t: {
    tag: string;
    huge: string;
    description: string;
    cta: string;
    items: { title: string; text: string }[];
  };
  /** Where the CTA goes (default: About page). */
  ctaHref?: string;
};

/** Mask styles; the size is driven by --mask (tweened by GSAP up to data-size). */
const mask = (file: string) => ({
  WebkitMaskImage: `url('/home/masks/${file}')`,
  maskImage: `url('/home/masks/${file}')`,
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
  maskPosition: "center",
  WebkitMaskSize: "var(--mask)",
  maskSize: "var(--mask)",
});

/**
 * Port of the reference "Roots": a giant word whose letters fly in from the
 * right, three photos that grow out of SAJIWA-shaped masks (the logogram + two
 * slanted planes taken from the building), layered mouse parallax. The statement
 * and the values list sit in normal flow below the stage, so nothing is clipped.
 */
export function Values({ lang, t, ctaHref }: Props) {
  const scope = useRef<HTMLElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const c = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const huge = SplitText.create(".roots-huge", { type: "chars" });
      const statement = SplitText.create(".roots-statement", { type: "words" });
      const trig = { trigger: ".roots-stage", start: "top 65%" };

      gsap.from(huge.chars, { x: "100vw", stagger: 0.1, duration: 1.7, ease: "power2.inOut", scrollTrigger: trig });
      gsap.fromTo(
        ".roots-mask",
        { "--mask": "0%" },
        {
          "--mask": (_: number, el: HTMLElement) => el.dataset.size ?? "100%",
          stagger: 0.3, duration: 1.5, delay: 1.2, ease: "power2.inOut", scrollTrigger: trig,
        },
      );
      gsap.from(".roots-mask img", { scale: 1.25, stagger: 0.3, duration: 2, delay: 1.2, ease: "power2.out", scrollTrigger: trig });
      gsap.from(statement.words, {
        opacity: 0, y: "1.5rem", stagger: 0.035, duration: 0.8, ease: "power2.out",
        scrollTrigger: { trigger: ".roots-statement", start: "top 90%" },
      });
      gsap.from(".roots-cta, .roots-item", {
        opacity: 0, y: "1rem", stagger: 0.07, duration: 0.7, ease: "power2.out",
        scrollTrigger: { trigger: ".roots-list", start: "top 92%" },
      });
      gsap.fromTo(".roots-kicker", { y: "-3rem" }, { y: "3rem", ease: "none", scrollTrigger: { trigger: ".roots-stage", scrub: true } });
    },
    { scope },
  );

  // Layered mouse parallax (reference strengths 0.09 / 0.06 / 0.035)
  useEffect(() => {
    if (prefersReducedMotion() || window.matchMedia("(hover: none)").matches) return;
    const layers = [
      { el: a.current, s: 0.09 },
      { el: b.current, s: 0.035 },
      { el: c.current, s: 0.06 },
    ]
      .filter((l): l is { el: HTMLDivElement; s: number } => !!l.el)
      .map(({ el, s }) => ({
        x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
        y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
        s,
      }));
    const move = (e: MouseEvent) => {
      const dx = e.clientX - window.innerWidth / 2;
      const dy = e.clientY - window.innerHeight / 2;
      layers.forEach((l) => {
        l.x(dx * l.s);
        l.y(dy * l.s);
      });
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <section ref={scope} id="Values" className="relative overflow-x-clip bg-taupe-dark pt-32 pb-24 text-cream max-lg:pt-24 max-md:pb-16">
      <div className="roots-stage relative min-h-[max(92vh,48rem)] max-lg:min-h-0">
        <div className="roots-kicker wrapper relative z-4 flex">
          <div className="w-1/12 max-lg:hidden" />
          <p className="kicker text-cream/75">{t.tag}</p>
        </div>

        {/* slanted plane — meeting room, top right, furthest layer */}
        <div ref={b} className="absolute top-[2%] right-[5%] z-1 w-[min(30rem,30vw)] max-lg:hidden">
          <div className="roots-mask aspect-[600/460]" data-size="100%" style={mask("mask-slant-a.svg")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- masked photo */}
            <img decoding="async" src="/home/values/meeting.webp" alt="Meeting room at Sajiwa" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>

        <h2
          className="roots-huge pointer-events-none relative z-3 mt-20 overflow-hidden px-[4vw] text-center font-heading leading-[0.9] font-light whitespace-nowrap text-cream-dark uppercase max-lg:mt-8"
          style={{ fontSize: "min(20rem, 16.5vw)" }}
        >
          {t.huge}
        </h2>

        {/* logogram — the building, centre, closest layer */}
        <div
          ref={a}
          className="absolute top-[30%] left-[35%] z-2 w-[min(40rem,40vw)] max-lg:relative max-lg:top-auto max-lg:left-auto max-lg:mx-auto max-lg:-mt-[6vw] max-lg:w-[80vw]"
        >
          <div className="roots-mask aspect-[159/138]" data-size="95%" style={mask("mask-logogram.svg")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- masked photo */}
            <img decoding="async" src="/home/values/exterior.webp" alt="Sajiwa façade" loading="lazy" className="h-full w-full object-cover object-[40%_50%]" />
          </div>
        </div>

        {/* slanted plane — side façade, bottom left */}
        <div
          ref={c}
          className="absolute bottom-[4%] left-[8%] z-1 w-[min(21rem,21vw)] max-lg:relative max-lg:bottom-auto max-lg:left-auto max-lg:-mt-[8vw] max-lg:mr-[6vw] max-lg:ml-auto max-lg:w-[44vw]"
        >
          <div className="roots-mask aspect-[520/600]" data-size="100%" style={mask("mask-slant-b.svg")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- masked photo */}
            <img decoding="async" src="/home/values/exterior-side.webp" alt="Side façade of Sajiwa" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      {/* statement + values, in flow (never clipped) */}
      <div className="wrapper relative z-4 mt-12 flex gap-16 max-lg:mt-14 max-lg:flex-col max-lg:gap-12">
        <div className="w-4/12 max-lg:w-full">
          <p className="roots-statement heading-3 leading-[1.2]">{t.description}</p>
          <div className="roots-cta mt-9">
            <PillButton href={ctaHref ?? `/${lang}/about`} tone="light">
              {t.cta}
            </PillButton>
          </div>
        </div>
        <ul className="roots-list grid w-8/12 grid-cols-5 gap-8 self-end border-t border-cream/20 pt-8 max-xl:grid-cols-3 max-lg:w-full max-md:grid-cols-1 max-md:gap-6">
          {t.items.map((v, i) => (
            <li key={v.title} className="roots-item">
              <span className="small text-cream/55">0{i + 1}</span>
              <h3 className="detail mt-3">{v.title}</h3>
              <p className="paragraph mt-2 text-sm text-cream/65">{v.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
