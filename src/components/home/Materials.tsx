"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { gsap, useGSAP, SplitText, textHidden, textShown } from "@/lib/gsap";
import { Img } from "@/components/ui/Img";
import { inOrder } from "@/components/motion/queue";

type Props = {
  t: {
    kicker: string;
    heading: string;
    description: string;
    cta: string;
    items: { name: string; note: string }[];
  };
  /** Where the text link goes. */
  ctaHref: string;
};

const IMAGES = [
  "/home/materials/terrazzo-wall.webp",
  "/home/materials/panels.webp",
  "/home/intro/stairs.webp",
  "/home/materials/terrazzo.webp",
  "/home/materials/faucet.webp",
];

/** Material categories as an expanding gallery; panels rise in on scroll. */
export function Materials({ t, ctaHref }: Props) {
  const scope = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);

  useGSAP(
    (context) =>
      // queued with the other sections (page order, one per task): see motion/queue.ts
      inOrder(() =>
        context.add(() => {
          const h = SplitText.create(".mat-heading", { type: "words" });
          gsap.set(h.words, textHidden);
          gsap.to(h.words, {
            ...textShown,
            stagger: 0.05,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: { trigger: ".mat-heading", start: "top 80%" },
          });
          gsap.fromTo(
            ".mat-panel",
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.2,
              stagger: 0.12,
              ease: "power2.inOut",
              scrollTrigger: { trigger: ".mat-row", start: "top 75%" },
            },
          );
        }),
      ),
    { scope },
  );

  return (
    <section ref={scope} id="Materials" className="bg-cream pb-40 max-md:pb-24">
      <div className="wrapper">
        <div className="mb-16 flex items-end justify-between gap-10 max-lg:flex-col max-lg:items-start">
          <div className="w-7/12 max-lg:w-full">
            <p className="kicker mb-5 text-terracotta">{t.kicker}</p>
            <h2 className="mat-heading hero text-ink">{t.heading}</h2>
          </div>
          <div className="w-4/12 max-lg:w-full">
            <p className="paragraph text-ink/75">{t.description}</p>
            <Link href={ctaHref} className="link mt-8 inline-block text-terracotta">
              {t.cta}
            </Link>
          </div>
        </div>

        <div className="mat-row flex h-[70vh] min-h-[30rem] gap-3 max-lg:h-auto max-lg:min-h-0 max-lg:flex-col max-lg:gap-2">
          {t.items.map((item, i) => (
            <button
              key={item.name}
              type="button"
              onMouseEnter={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              onClick={() => setOpen(i)}
              aria-expanded={open === i}
              className={`mat-panel group relative overflow-hidden rounded-[1.25rem] text-left transition-[flex-grow,height] duration-700 ease-(--ease-sajiwa) max-lg:grow-0! max-lg:basis-auto! max-lg:rounded-2xl ${
                open === i ? "max-lg:h-[min(30rem,58svh)] max-md:h-[min(24rem,58svh)]" : "max-lg:h-16"
              }`}
              style={{ flexGrow: open === i ? 4 : 1, flexBasis: 0 }}
            >
              <Img sizes="(max-width: 1024px) 100vw, 50vw"
                src={IMAGES[i]}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-(--ease-sajiwa) group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-espresso/75 via-espresso/10 to-transparent" />
              {/* < 1024px: closed panels are slim bars, so they keep their name visible */}
              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-between bg-espresso/45 px-5 text-cream transition-opacity duration-500 lg:hidden"
                style={{ opacity: open === i ? 0 : 1 }}
              >
                <span className="font-heading text-[1.375rem] leading-none">{item.name}</span>
                <span className="small text-cream/70">0{i + 1}</span>
              </span>
              <div
                className="absolute inset-x-0 bottom-0 p-7 text-cream transition-[opacity,transform] duration-500 max-md:p-5"
                style={{ opacity: open === i ? 1 : 0, transform: open === i ? "translateY(0)" : "translateY(0.75rem)" }}
              >
                <span className="small block text-cream/70">0{i + 1}</span>
                <span className="heading-3 mt-2 block whitespace-nowrap">{item.name}</span>
                <span
                  className="paragraph mt-2 block max-w-xs text-cream/80 transition-opacity duration-500"
                  style={{ opacity: open === i ? 1 : 0 }}
                >
                  {item.note}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
