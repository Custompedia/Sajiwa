"use client";

import { useRef } from "react";
import { PillButton } from "@/components/ui/PillButton";
import { gsap, useGSAP, reveal } from "@/lib/gsap";

type Props = {
  id: string;
  background: string;
  card: string;
  kicker: string;
  heading: string;
  description: string;
  cta: { href: string; label: string };
  /** Heading on the right (default) or left. */
  flip?: boolean;
};

/**
 * The reference's most reused section (Location / Residences / Business /
 * Amenities): a full-bleed image wiped in from the left, background and inset
 * card on scroll parallax, a huge uppercase heading and a short paragraph.
 */
export function FeatureSection({ id, background, card, kicker, heading, description, cta, flip }: Props) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap
        .timeline({ scrollTrigger: { trigger: ".trigger", scrub: true } })
        .to(".background", { y: "20rem", ease: "none" })
        .to(".portrait", { y: "10rem", ease: "none" }, "<");

      gsap
        .timeline({ scrollTrigger: { trigger: ".trigger", start: "top 70%" } })
        .fromTo(".trigger", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.wipe }, 0)
        .fromTo(".background", { scale: 1.1 }, { scale: 1, ...reveal.wipe }, 0);

      gsap.fromTo(
        ".card-wrap",
        { clipPath: "inset(0% 100% 0% 0%)", scale: 1.1 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 1.2,
          delay: 1.3,
          ease: "power2.inOut",
          scrollTrigger: { trigger: ".card-wrap" },
        },
      );
    },
    { scope },
  );

  return (
    <section ref={scope} id={id} className="relative z-1">
      <div className="trigger relative flex min-h-screen w-full items-stretch overflow-clip">
        {/* eslint-disable-next-line @next/next/no-img-element -- parallax layer sized by CSS */}
        <img decoding="async"
          src={background}
          alt=""
          className="background absolute top-1/3 h-[calc(100%+20rem)] w-full -translate-y-1/2 object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-charcoal/40" />

        <div
          className={`wrapper relative z-1 flex items-stretch gap-10 max-lg:flex-col ${flip ? "flex-row-reverse" : ""}`}
        >
          <div className="flex w-1/3 flex-col items-start justify-between py-30 max-lg:w-2/3 max-lg:pt-28 max-lg:pb-12 max-md:w-full max-md:pt-24 max-md:pb-10">
            <div className="card-wrap relative aspect-[1.43/1] w-full overflow-hidden rounded-[1.25rem]">
              {/* eslint-disable-next-line @next/next/no-img-element -- parallax layer sized by CSS */}
              <img decoding="async"
                src={card}
                alt=""
                loading="lazy"
                className="portrait absolute -top-35 left-1/2 h-auto w-[130%] max-w-none -translate-x-1/2 object-cover"
              />
            </div>
            <div className="mt-10 max-lg:mt-8 max-md:mt-7">
              <p className="kicker mb-4 text-cream/75">{kicker}</p>
              <p className="paragraph w-4/5 text-cream/90 max-xl:w-full max-lg:max-w-[32rem]">{description}</p>
              <PillButton href={cta.href} tone="light" className="mt-8">
                {cta.label}
              </PillButton>
            </div>
          </div>

          <div
            className={`flex w-2/3 flex-col justify-end py-30 max-lg:w-full max-lg:flex-1 max-lg:items-start max-lg:pt-0 max-lg:pb-16 max-md:pb-12 ${flip ? "items-start" : "items-end"}`}
          >
            <h2
              className={`hero text-[length:min(10rem,8.5vw)] text-cream-light uppercase max-lg:text-left max-lg:text-[12vw] max-md:text-[13vw] ${flip ? "text-left" : "text-right"}`}
            >
              {heading}
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
