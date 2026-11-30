"use client";

import { useRef } from "react";
import { gsap, useGSAP, SplitText, textHidden, textShown } from "@/lib/gsap";

type Props = {
  t: {
    kicker: string;
    heading: string;
    description: string;
    groups: { title: string; text: string }[];
    partnersLabel: string;
  };
  /** Brand partner names, set as a flowing typographic list. */
  partners: string[];
  image: string;
};

/**
 * "People & partners" on charcoal: heading words blur in, a photo wiped in
 * from the right with scroll parallax, the groups we work with, then the
 * brand partners letter-set in a row.
 */
export function PeopleSection({ t, partners, image }: Props) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const h = SplitText.create(".pp-heading", { type: "words" });
      gsap.set(h.words, textHidden);
      gsap.to(h.words, {
        ...textShown,
        duration: 0.8,
        stagger: 0.05,
        ease: "power2.out",
        scrollTrigger: { trigger: ".pp-heading", start: "top 80%" },
      });
      gsap.fromTo(
        ".pp-photo",
        { clipPath: "inset(0% 0% 0% 100%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".pp-photo", start: "top 75%" } },
      );
      gsap.fromTo(".pp-photo img", { yPercent: -8, scale: 1.1 }, { yPercent: 8, scale: 1, ease: "none", scrollTrigger: { trigger: ".pp-photo", scrub: true } });
      gsap.from(".pp-group", {
        opacity: 0,
        y: "2rem",
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: ".pp-groups", start: "top 85%" },
      });
      gsap.from(".pp-partner", {
        opacity: 0,
        y: "1rem",
        duration: 0.6,
        stagger: 0.04,
        ease: "power2.out",
        scrollTrigger: { trigger: ".pp-partners", start: "top 90%" },
      });
    },
    { scope },
  );

  return (
    <section ref={scope} id="People" className="relative bg-charcoal py-40 text-cream max-md:py-24">
      <div className="wrapper">
        <div className="flex items-end gap-20 max-lg:flex-col max-lg:items-stretch max-lg:gap-12">
          <div className="w-6/12 max-lg:w-full">
            <p className="kicker mb-5 text-taupe-light">{t.kicker}</p>
            <h2 className="pp-heading hero text-cream-light" style={{ fontSize: "clamp(2.75rem, 7vw, 7.5rem)" }}>
              {t.heading}
            </h2>
            <p className="paragraph mt-8 max-w-md text-cream/70">{t.description}</p>
          </div>
          <div className="pp-photo relative aspect-[3/2] w-6/12 overflow-hidden rounded-[1.25rem] max-lg:w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- parallax photo */}
            <img decoding="async" src={image} alt="" loading="lazy" className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover" />
          </div>
        </div>

        <ul className="pp-groups mt-24 grid grid-cols-4 gap-10 border-t border-cream/15 pt-10 max-lg:grid-cols-2 max-md:mt-16 max-md:grid-cols-1">
          {t.groups.map((g, i) => (
            <li key={g.title} className="pp-group">
              <span className="small text-taupe-light">0{i + 1}</span>
              <h3 className="detail mt-3 text-cream">{g.title}</h3>
              <p className="paragraph mt-3 text-cream/65">{g.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-24 border-t border-cream/15 pt-10 max-md:mt-16">
          <p className="kicker mb-8 text-taupe-light">{t.partnersLabel}</p>
          <ul className="pp-partners flex flex-wrap gap-x-10 gap-y-4">
            {partners.map((name) => (
              <li key={name} className="pp-partner heading-3 text-cream/85">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
