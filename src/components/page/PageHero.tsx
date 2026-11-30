"use client";

import { useRef } from "react";
import { gsap, useGSAP, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { PillButton } from "@/components/ui/PillButton";

type Props = {
  image: string;
  /** CSS object-position for the photo, e.g. "50% 70%". */
  position?: string;
  kicker?: string;
  title: string;
  description?: string;
  cta?: { href: string; label: string; external?: boolean };
  /** Opacity of the flat charcoal shade over the photo (raise for bright photos). */
  shade?: number;
};

/**
 * Opening of every inner page, after the reference subpages: a full-viewport
 * photo that settles from scale 1.1 and a soft blur, the big serif title
 * bottom-left fading up letter by letter, then the paragraph and button.
 */
export function PageHero({ image, position, kicker, title, description, cta, shade = 0.4 }: Props) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const split = SplitText.create(".ph-title", { type: "words, chars" });
      gsap.set(".ph-content", { autoAlpha: 1 });

      if (prefersReducedMotion()) return;

      gsap
        .timeline()
        .fromTo(".ph-image", { scale: 1.1, opacity: 0.6 }, { scale: 1, opacity: 1, duration: 3.2, ease: "power2.out" }, 0)
        .from(".ph-kicker", { opacity: 0, y: "1rem", duration: 0.8, ease: "power2.out" }, 0.3)
        .from(split.chars, { opacity: 0, y: "2rem", duration: 0.9, stagger: 0.05, ease: "power2.out" }, 0.4)
        .from(".ph-fade", { opacity: 0, y: "1.5rem", duration: 0.9, stagger: 0.12, ease: "power2.out" }, 0.9);

      // Slow parallax as the hero scrolls away.
      gsap.to(".ph-media", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: scope.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope },
  );

  return (
    <section ref={scope} className="relative h-svh min-h-[40rem] overflow-hidden bg-charcoal text-cream">
      <div className="ph-media absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed hero photo, animated */}
        <img decoding="async"
          src={image}
          alt=""
          fetchPriority="high"
          className="ph-image h-full w-full object-cover"
          style={{ objectPosition: position }}
        />
      </div>
      <div className="absolute inset-0 bg-charcoal" style={{ opacity: shade }} />

      <div className="ph-content invisible wrapper relative z-1 flex h-full flex-col justify-end pb-16 max-lg:pb-24 max-md:pb-22">
        {kicker && <p className="ph-kicker kicker mb-6 text-cream/80">{kicker}</p>}
        <h1 className="ph-title hero max-w-[14ch] text-[length:clamp(3rem,10vw,11rem)] text-cream-light uppercase max-md:text-[length:clamp(2.75rem,13vw,3.75rem)]">
          {title}
        </h1>
        {(description || cta) && (
          <div className="mt-10 flex items-end justify-between gap-10 border-t border-cream/25 pt-8 max-md:mt-8 max-md:flex-col max-md:items-start max-md:gap-6">
            {description && <p className="ph-fade paragraph max-w-xl text-cream/85">{description}</p>}
            {cta && (
              <div className="ph-fade shrink-0">
                <PillButton href={cta.href} tone="light" external={cta.external}>
                  {cta.label}
                </PillButton>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
