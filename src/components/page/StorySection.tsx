"use client";

import { useRef } from "react";
import { gsap, useGSAP, SplitText, textHidden, textShown } from "@/lib/gsap";

type Props = {
  t: {
    kicker: string;
    heading: string;
    paragraphs: string[];
    facts: { title: string; text: string }[];
  };
  /** Wide photo, then a tall one that overlaps it. */
  images: [string, string];
};

/**
 * About story: a long serif statement whose words blur in, two columns of
 * text, a pair of photos wiped in with different parallax speeds, then the
 * three facts behind the brand (name, mark, vision).
 */
export function StorySection({ t, images }: Props) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const h = SplitText.create(".st-heading", { type: "words" });
      gsap.set(h.words, textHidden);
      gsap.to(h.words, {
        ...textShown,
        duration: 0.8,
        stagger: 0.03,
        ease: "power2.out",
        scrollTrigger: { trigger: ".st-heading", start: "top 80%" },
      });
      gsap.from(".st-para", {
        opacity: 0,
        y: "1.5rem",
        duration: 0.9,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: { trigger: ".st-paras", start: "top 85%" },
      });

      gsap.fromTo(
        ".st-wide",
        { clipPath: "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".st-photos", start: "top 75%" } },
      );
      gsap.fromTo(
        ".st-tall",
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, delay: 0.6, ease: "power2.inOut", scrollTrigger: { trigger: ".st-photos", start: "top 75%" } },
      );
      gsap.fromTo(".st-wide img", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".st-photos", scrub: true } });
      gsap.fromTo(".st-tall-wrap", { y: "6rem" }, { y: "-6rem", ease: "none", scrollTrigger: { trigger: ".st-photos", scrub: true } });

      gsap.from(".st-fact", {
        opacity: 0,
        y: "2rem",
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: ".st-facts", start: "top 85%" },
      });
    },
    { scope },
  );

  return (
    <section ref={scope} id="Story" className="relative overflow-x-clip bg-cream py-40 max-md:py-24">
      <div className="wrapper">
        <div className="flex gap-16 max-lg:flex-col max-lg:gap-6">
          <p className="kicker w-3/12 pt-3 text-terracotta max-lg:w-full">{t.kicker}</p>
          <h2 className="st-heading heading-2 w-9/12 text-charcoal max-lg:w-full">{t.heading}</h2>
        </div>

        <div className="st-paras mt-16 flex gap-16 max-lg:flex-col max-lg:gap-8">
          <div className="w-3/12 max-lg:hidden" />
          <div className="grid w-9/12 grid-cols-2 gap-12 max-lg:w-full max-md:grid-cols-1 max-md:gap-6">
            {t.paragraphs.map((p) => (
              <p key={p} className="st-para paragraph text-ink/70">
                {p}
              </p>
            ))}
          </div>
        </div>

        <div className="st-photos relative mt-32 flex items-end gap-10 max-md:mt-20 max-md:flex-col max-md:items-stretch">
          <div className="st-wide relative aspect-[16/10] w-8/12 overflow-hidden rounded-[1.25rem] max-md:w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- parallax photo */}
            <img decoding="async" src={images[0]} alt="" loading="lazy" className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover" />
          </div>
          <div className="st-tall-wrap w-4/12 max-md:w-2/3 max-md:self-end">
            <div className="st-tall aspect-[4/5] overflow-hidden rounded-[1.25rem]">
              {/* eslint-disable-next-line @next/next/no-img-element -- section photo */}
              <img decoding="async" src={images[1]} alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>

        <ul className="st-facts mt-32 grid grid-cols-3 gap-12 border-t border-taupe/40 pt-10 max-lg:grid-cols-1 max-lg:gap-10 max-md:mt-20">
          {t.facts.map((f, i) => (
            <li key={f.title} className="st-fact">
              <span className="small text-taupe">0{i + 1}</span>
              <h3 className="heading-3 mt-4 text-charcoal">{f.title}</h3>
              <p className="paragraph mt-4 max-w-sm text-ink/65">{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
