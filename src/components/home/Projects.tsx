"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, SplitText, textHidden, textShown } from "@/lib/gsap";
import { Img } from "@/components/ui/Img";
import { inOrder } from "@/components/motion/queue";

type Item = { name: string; type: string; brand: string; image: string };
type Props = {
  t: {
    kicker: string;
    heading: string;
    description: string;
    filters: string[];
    items: Item[];
  };
};

/**
 * Completed projects on a warm dark section. All projects show at once
 * with a filter, matching the final sitemap decision.
 */
export function Projects({ t }: Props) {
  const scope = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState(t.filters[0]);
  const visible = filter === t.filters[0] ? t.items : t.items.filter((p) => p.type === filter);

  const { contextSafe } = useGSAP(
    (context) =>
      // queued with the other sections (page order, one per task): see motion/queue.ts
      inOrder(() =>
        context.add(() => {
          const h = SplitText.create(".proj-heading", { type: "words" });
          gsap.set(h.words, textHidden);
          gsap.to(h.words, {
            ...textShown,
            stagger: 0.05,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: { trigger: ".proj-heading", start: "top 80%" },
          });
          gsap.fromTo(
            ".proj-card",
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.2,
              stagger: 0.1,
              ease: "power2.inOut",
              scrollTrigger: { trigger: ".proj-grid", start: "top 75%" },
            },
          );
        }),
      ),
    { scope },
  );

  const choose = contextSafe((f: string) => {
    gsap.to(".proj-grid", {
      opacity: 0,
      y: 20,
      duration: 0.3,
      ease: "power1.in",
      onComplete: () => {
        setFilter(f);
        gsap.to(".proj-grid", { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.05 });
      },
    });
  });

  return (
    <section
      ref={scope}
      id="Projects"
      className="relative bg-charcoal py-40 text-cream max-md:py-24"
    >
      <div className="wrapper">
        <div className="mb-14 flex items-end justify-between gap-10 max-lg:flex-col max-lg:items-start">
          <div className="w-7/12 max-lg:w-full">
            <p className="kicker mb-5 text-terracotta-light">{t.kicker}</p>
            <h2 className="proj-heading heading-2">{t.heading}</h2>
          </div>
          <p className="paragraph w-4/12 text-cream/75 max-lg:w-full">{t.description}</p>
        </div>

        <div className="mb-12 flex flex-wrap gap-3" role="tablist">
          {t.filters.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => filter !== f && choose(f)}
              className={`small rounded-full border px-5 py-2.5 uppercase transition-colors duration-300 ${
                filter === f
                  ? "border-terracotta bg-terracotta text-cream"
                  : "border-cream/30 text-cream/80 hover:border-cream/70 hover:text-cream"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="proj-grid grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-md:grid-cols-1">
          {visible.map((p) => (
            <div key={p.name} className="proj-card group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem]">
                <Img
                  sizes="(max-width: 768px) 100vw, 34vw"
                  src={`/home/projects/${p.image}.webp`}
                  alt={p.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-1000 ease-(--ease-sajiwa) group-hover:scale-105"
                />
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h3 className="heading-3">{p.name}</h3>
                <span className="small whitespace-nowrap text-cream/60 uppercase">{p.type}</span>
              </div>
              <p className="small mt-1 text-taupe">{p.brand}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
