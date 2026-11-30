"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { gsap, useGSAP, reveal } from "@/lib/gsap";
import { Img } from "@/components/ui/Img";
import { inOrder } from "@/components/motion/queue";

type Props = {
  lang: string;
  t: {
    kicker: string;
    heading: string;
    items: { name: string; category: string }[];
  };
};

// Placeholder imagery per brand (index-matched to brandList.items) until each brand's own photos are supplied.
const IMAGES = [
  "/home/materials/panels.webp",
  "/home/materials/terrazzo-wall.webp",
  "/home/materials/samples.webp",
  "/home/materials/terrazzo.webp",
  "/home/materials/shelf.webp",
  "/home/brands/wall.webp",
  "/home/intro/stairs.webp",
  "/home/materials/panels.webp",
  "/home/showroom/entry.webp",
  "/home/materials/faucet.webp",
  "/home/brands/bg.webp",
  "/home/intro/lobby.webp",
];

/**
 * Port of the reference "Around" list: a highlight bar slides to the hovered
 * row, the image on the left swaps with it, and both columns rise in with
 * vertical clip reveals.
 */
export function BrandList({ lang, t }: Props) {
  const scope = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [bar, setBar] = useState({ top: 0, height: 0, visible: false });

  const focus = useCallback((i: number | null) => {
    if (i === null) {
      setBar((b) => ({ ...b, visible: false }));
      return;
    }
    const row = rows.current[i];
    if (row) {
      const h = row.offsetHeight * 0.8;
      setBar({ top: row.offsetTop + (row.offsetHeight - h) / 2, height: h, visible: true });
    }
    setActive(i);
  }, []);

  useGSAP(
    (context) =>
      // queued with the other sections (page order, one per task): see motion/queue.ts
      inOrder(() =>
        context.add(() => {
          gsap
            .timeline({ scrollTrigger: { trigger: ".trigger", start: "top 70%" } })
            .fromTo(".reveal-image", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0)
            .fromTo(".reveal-content", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...reveal.rise }, 0);
        }),
      ),
    { scope },
  );

  return (
    <section ref={scope} id="Brands" className="relative bg-cream py-40 max-md:py-24">
      <div className="trigger wrapper flex items-start gap-20 max-lg:flex-col max-lg:gap-12">
        <div className="reveal-image sticky top-28 aspect-[4/5] w-5/12 overflow-hidden rounded-[1.25rem] max-lg:static max-lg:w-full max-lg:aspect-[4/3]">
          {IMAGES.map((src, i) => (
            <Img sizes="(max-width: 1024px) 100vw, 42vw"
              key={i}
              src={src}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-(--ease-sajiwa)"
              style={{ opacity: i === active ? 1 : 0, transform: i === active ? "scale(1)" : "scale(1.06)" }}
            />
          ))}
        </div>

        <div className="reveal-content w-7/12 max-lg:w-full">
          <p className="kicker mb-5 text-terracotta">{t.kicker}</p>
          <h2 className="heading-2 mb-14 text-ink">{t.heading}</h2>

          <ul className="relative" onMouseLeave={() => focus(null)}>
            <span
              aria-hidden
              className="pointer-events-none absolute left-0 w-full rounded-full bg-cream-dark transition-all duration-500 ease-(--ease-sajiwa)"
              style={{ top: bar.top, height: bar.height, opacity: bar.visible ? 1 : 0 }}
            />
            {t.items.map((item, i) => (
              <li
                key={item.name}
                ref={(el) => {
                  rows.current[i] = el;
                }}
                onMouseEnter={() => focus(i)}
                className="relative border-b border-taupe/30"
              >
                <Link
                  href={`/${lang}/brands#${item.name.toLowerCase().replace(/\s+/g, "-")}`}
                  className="flex items-center justify-between gap-6 px-6 py-5 max-md:px-2"
                >
                  <span className="heading-3 text-ink">{item.name}</span>
                  <span className="small text-right text-taupe uppercase">{item.category}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
