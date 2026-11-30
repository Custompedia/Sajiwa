"use client";

import { useRef } from "react";
import { gsap, useGSAP, SplitText, ScrollTrigger } from "@/lib/gsap";
import { LogogramOutline } from "@/components/brand/Logo";

type Props = { t: { heading: string; markers: string[] } };

const STOPS = [
  "/home/hero/building.webp",
  "/home/intro/atrium.webp",
  "/home/materials/terrazzo.webp",
  "/home/materials/panels.webp",
  "/home/values/meeting.webp",
];

/**
 * Port of the reference "Horizontal" section: the section pins, a strip of
 * showroom stops scrubs sideways (2× its overflow), marker labels travel with
 * it, outline logograms drift like the reference's clouds, and the heading
 * blurs away.
 */
export function Walkthrough({ t }: Props) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const strip = scope.current?.querySelector<HTMLElement>(".walk-strip");
      if (!strip) return;
      const overflow = () => Math.max(0, strip.scrollWidth - window.innerWidth);
      // Desktop scrubs 2× the overflow like the reference; touch screens get a
      // shorter pin so the reel doesn't outstay its welcome.
      const pinLength = () => (window.matchMedia("(max-width: 1023px)").matches ? 1.15 : 2) * overflow();
      const heading = SplitText.create(".walk-heading", { type: "words, chars" });

      gsap.set(heading.chars, { opacity: 0, y: "15%" });
      gsap.to(heading.chars, {
        opacity: 1,
        y: "0%",
        duration: 0.6,
        stagger: 0.04,
        ease: "power1.out",
        scrollTrigger: { trigger: ".trigger", start: "top 80%" },
      });
      gsap.to(".walk-cover", {
        width: "0%",
        duration: 1,
        ease: "power1.inOut",
        scrollTrigger: { trigger: ".trigger", start: "top 70%" },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".trigger",
          start: "top top",
          end: () => `+=${pinLength()}`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(".walk-strip", { x: 0 }, { x: () => -overflow(), ease: "power1.inOut", duration: 1 }, 0)
        .to(".drift-1", { xPercent: -40, ease: "power1.inOut", duration: 1 }, 0)
        .to(".drift-2", { xPercent: -80, ease: "power1.inOut", duration: 1 }, 0)
        .to(".drift-3", { xPercent: -120, ease: "power1.inOut", duration: 1 }, 0)
        .to(heading.chars, { opacity: 0, scale: 0.85, y: "-10%", stagger: 0.02, ease: "power1.inOut", duration: 0.4 }, 0.3);

      // Images may load after the pin is measured.
      strip.querySelectorAll("img").forEach((img) => {
        if (!img.complete) img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
      });
    },
    { scope },
  );

  return (
    <section ref={scope} id="Walkthrough" className="relative bg-cream">
      <div className="trigger relative h-svh overflow-hidden">
        <LogogramOutline className="drift-1 pointer-events-none absolute top-[8%] left-[55%] w-[34rem] text-taupe opacity-25" />
        <LogogramOutline className="drift-2 pointer-events-none absolute top-[58%] left-[75%] w-[22rem] text-terracotta opacity-20" />
        <LogogramOutline className="drift-3 pointer-events-none absolute top-[20%] left-[105%] w-[28rem] text-taupe opacity-20" />

        <h2 className="walk-heading hero pointer-events-none absolute top-[10%] left-20 z-0 text-ink uppercase max-xl:left-12 max-lg:top-[12%] max-md:top-[11%] max-md:left-5 max-md:text-[length:min(3.75rem,15vw)]">
          {t.heading}
        </h2>

        <div className="walk-strip absolute bottom-[8%] left-0 z-1 flex w-max items-end gap-8 pr-[10vw] pl-[42vw] max-lg:bottom-[9%] max-lg:pl-[30vw] max-md:bottom-[10%] max-md:gap-5 max-md:pr-[8vw] max-md:pl-[5vw]">
          {STOPS.map((src, i) => (
            <figure key={src} className="shrink-0">
              <div
                className={`h-[58vh] overflow-hidden rounded-[1.25rem] max-lg:h-[min(50svh,62vw)] max-md:h-auto max-md:rounded-2xl ${
                  i % 2 ? "aspect-[4/5] max-md:w-[min(62vw,32svh)]" : "aspect-[3/2] max-md:aspect-[5/4] max-md:w-[min(84vw,48svh)]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- strip image */}
                <img decoding="async" src={src} alt={t.markers[i]} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-4 flex items-center gap-3 text-ink max-md:mt-3">
                <span className="small text-terracotta">0{i + 1}</span>
                <span className="h-px w-10 bg-taupe" />
                <span className="detail">{t.markers[i]}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="walk-cover absolute inset-y-0 right-0 z-3 w-full bg-cream" />
      </div>
    </section>
  );
}
