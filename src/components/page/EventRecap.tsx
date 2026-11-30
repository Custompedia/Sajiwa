"use client";

import { useRef } from "react";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";

type Props = {
  t: {
    kicker: string;
    title: string;
    description: string;
    labels: { date: string; host: string };
    date: string;
    host: string;
  };
  /** Large landscape photo, then a smaller one offset beside it. */
  images: [string, string];
};

/**
 * A past event as a recap on charcoal: the title fades up letter by letter,
 * two photos wipe in and drift at different parallax speeds.
 */
export function EventRecap({ t, images }: Props) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const title = SplitText.create(".rc-title", { type: "words, chars" });
      gsap.from(title.chars, {
        opacity: 0,
        y: "30%",
        duration: 0.9,
        stagger: 0.04,
        ease: "power2.out",
        scrollTrigger: { trigger: ".rc-title", start: "top 85%" },
      });
      gsap.from(".rc-meta", {
        opacity: 0,
        y: "1rem",
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: ".rc-metas", start: "top 90%" },
      });
      gsap.fromTo(
        ".rc-a",
        { clipPath: "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".rc-photos", start: "top 75%" } },
      );
      gsap.fromTo(
        ".rc-b",
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, delay: 0.7, ease: "power2.inOut", scrollTrigger: { trigger: ".rc-photos", start: "top 75%" } },
      );
      gsap.fromTo(".rc-a img", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".rc-photos", scrub: true } });
      gsap.fromTo(".rc-b-wrap", { y: "5rem" }, { y: "-5rem", ease: "none", scrollTrigger: { trigger: ".rc-photos", scrub: true } });
    },
    { scope },
  );

  return (
    <section ref={scope} id="Recap" className="relative overflow-x-clip bg-charcoal py-40 text-cream max-md:py-24">
      <div className="wrapper">
        <p className="kicker mb-6 text-taupe-light">{t.kicker}</p>
        <h2 className="rc-title hero text-cream-light uppercase" style={{ fontSize: "clamp(2.5rem, 8.5vw, 9rem)" }}>
          {t.title}
        </h2>

        <div className="mt-14 flex items-start justify-between gap-16 max-lg:flex-col max-lg:gap-10">
          <ul className="rc-metas w-5/12 divide-y divide-cream/15 border-y border-cream/15 max-lg:w-full">
            <li className="rc-meta flex justify-between gap-6 py-4">
              <span className="small text-cream/55 uppercase">{t.labels.date}</span>
              <span className="detail">{t.date}</span>
            </li>
            <li className="rc-meta flex justify-between gap-6 py-4">
              <span className="small text-cream/55 uppercase">{t.labels.host}</span>
              <span className="detail">{t.host}</span>
            </li>
          </ul>
          <p className="paragraph w-5/12 text-cream/70 max-lg:w-full">{t.description}</p>
        </div>

        <div className="rc-photos relative mt-24 flex items-start gap-10 max-md:mt-16 max-md:flex-col">
          <div className="rc-a relative aspect-[3/2] w-8/12 overflow-hidden rounded-[1.25rem] max-md:w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- parallax photo */}
            <img decoding="async" src={images[0]} alt={t.title} loading="lazy" className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover" />
          </div>
          <div className="rc-b-wrap mt-40 w-4/12 max-md:mt-0 max-md:w-2/3 max-md:self-end">
            <div className="rc-b aspect-[4/5] overflow-hidden rounded-[1.25rem]">
              {/* eslint-disable-next-line @next/next/no-img-element -- section photo */}
              <img decoding="async" src={images[1]} alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
