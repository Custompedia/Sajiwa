"use client";

import { useRef } from "react";
import { gsap, useGSAP, reveal, SplitText, textHidden, textShown } from "@/lib/gsap";
import { PillButton } from "@/components/ui/PillButton";

type Action = { href: string; label: string; external?: boolean };

type Props = {
  id: string;
  tone?: "light" | "dark";
  image: string;
  imageAlt?: string;
  kicker: string;
  heading: string;
  description: string;
  details?: { label: string; value: string }[];
  primary: Action;
  secondary?: Action;
  /** Photo on the right instead of the left. */
  flip?: boolean;
};

/**
 * Closing block for the inner pages (catalogue request, visit info, next step):
 * the photo rises from the bottom while the content drops in, words blur in,
 * and the photo zooms out gently, same rhythm as Services / Events.
 */
export function CtaSection({ id, tone = "light", image, imageAlt = "", kicker, heading, description, details, primary, secondary, flip }: Props) {
  const scope = useRef<HTMLElement>(null);
  const dark = tone === "dark";

  useGSAP(
    () => {
      gsap
        .timeline({ scrollTrigger: { trigger: ".cta-trigger", start: "top 70%" } })
        .fromTo(".cta-image", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
        .fromTo(".cta-content", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
        .fromTo(".cta-zoom", { scale: 1.12 }, { scale: 1, duration: 1.8, ease: "power2.out" }, 0);
      const h = SplitText.create(".cta-heading", { type: "words" });
      gsap.set(h.words, textHidden);
      gsap.to(h.words, {
        ...textShown,
        duration: 0.8,
        stagger: 0.05,
        ease: "power2.out",
        scrollTrigger: { trigger: ".cta-heading", start: "top 85%" },
      });
      gsap.from(".cta-row", {
        opacity: 0,
        x: "-1rem",
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: ".cta-details", start: "top 90%" },
      });
    },
    { scope },
  );

  return (
    <section ref={scope} id={id} className={`relative py-40 max-md:py-24 ${dark ? "bg-charcoal text-cream" : "bg-cream text-charcoal"}`}>
      <div className={`cta-trigger wrapper flex items-stretch gap-20 max-lg:flex-col max-lg:gap-12 ${flip ? "flex-row-reverse" : ""}`}>
        <div className="cta-image relative aspect-[4/5] w-5/12 overflow-hidden rounded-[1.25rem] max-lg:aspect-[4/3] max-lg:w-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- section photo */}
          <img decoding="async" src={image} alt={imageAlt} loading="lazy" className="cta-zoom h-full w-full object-cover" />
        </div>

        <div className="cta-content flex w-7/12 flex-col justify-between max-lg:w-full">
          <div>
            <p className={`kicker mb-5 ${dark ? "text-taupe-light" : "text-taupe"}`}>{kicker}</p>
            <h2 className={`cta-heading heading-2 ${dark ? "text-cream-light" : "text-charcoal"}`}>{heading}</h2>
            <p className={`paragraph mt-6 max-w-lg ${dark ? "text-cream/70" : "text-ink/65"}`}>{description}</p>
          </div>

          <div className="mt-14">
            {details && details.length > 0 && (
              <ul className={`cta-details divide-y border-y ${dark ? "divide-cream/15 border-cream/15" : "divide-taupe/30 border-taupe/30"}`}>
                {details.map((d) => (
                  <li key={d.label} className="cta-row flex items-baseline justify-between gap-6 py-4">
                    <span className={`small uppercase ${dark ? "text-cream/55" : "text-taupe"}`}>{d.label}</span>
                    <span className="detail text-right">{d.value}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <PillButton href={primary.href} tone={dark ? "light" : "dark"} external={primary.external}>
                {primary.label}
              </PillButton>
              {secondary && (
                <PillButton href={secondary.href} tone={dark ? "light" : "dark"} external={secondary.external} className="opacity-70 hover:opacity-100">
                  {secondary.label}
                </PillButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
