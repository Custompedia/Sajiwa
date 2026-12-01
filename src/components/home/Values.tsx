import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import { ValuesMotion } from "./Values.motion";

type Props = {
  lang: string;
  t: {
    tag: string;
    huge: string;
    description: string;
    cta: string;
    items: { title: string; text: string }[];
  };
  /** Where the CTA goes (default: About page). */
  ctaHref?: string;
};

/** Mask styles; the size is driven by --mask (tweened by GSAP up to data-size). */
const mask = (file: string) => ({
  WebkitMaskImage: `url('/home/masks/${file}')`,
  maskImage: `url('/home/masks/${file}')`,
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
  maskPosition: "center",
  WebkitMaskSize: "var(--mask)",
  maskSize: "var(--mask)",
});

/**
 * Port of the reference "Roots": a giant word whose letters fly in from the
 * right, then three photos that grow one by one out of SAJIWA-shaped masks
 * (the logogram + two slanted planes taken from the building), stacked in one
 * overlapping cluster on the right with layered mouse parallax. The statement
 * sits beside the cluster, so the section stays about one screen tall.
 */
export function Values({ lang, t, ctaHref }: Props) {
  return (
    <ValuesMotion id="Values" className="relative overflow-x-clip bg-taupe-dark pt-32 pb-24 text-cream max-lg:pt-24 max-md:pb-16">
      <div className="roots-stage relative">
        <div className="roots-kicker wrapper relative z-4 flex">
          <div className="w-1/12 max-lg:hidden" />
          <p className="kicker text-cream/75">{t.tag}</p>
        </div>

        <h2
          className="roots-huge pointer-events-none relative z-2 mt-12 overflow-x-clip px-[4vw] text-center font-heading leading-[0.9] font-light whitespace-nowrap text-cream-dark uppercase max-lg:mt-8"
          style={{ fontSize: "min(20rem, 16.5vw)" }}
        >
          {t.huge}
        </h2>

        {/*
          Photo cluster, revealed in this order: the meeting room behind the word,
          then the terrace and the sign wall in front of it. Positioned over the
          right half on desktop; a block of its own between word and statement below lg.
        */}
        <div className="absolute top-16 right-[4vw] aspect-[6/5] w-[min(46rem,42vw)] max-lg:relative max-lg:top-auto max-lg:right-auto max-lg:mx-auto max-lg:mt-6 max-lg:w-[min(40rem,90vw)]">
          <div data-parallax="0.035" className="absolute top-0 right-0 z-1 w-[62%]">
            <div className="roots-mask aspect-[600/460]" data-size="100%" style={mask("mask-slant-a.svg")}>
              <Img sizes="(max-width: 1024px) 56vw, 26vw" src="/home/values/meeting.webp" alt="Meeting room at Sajiwa" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
          <div data-parallax="0.09" className="absolute top-[30%] left-0 z-3 w-[56%]">
            <div className="roots-mask aspect-[159/138]" data-size="95%" style={mask("mask-logogram.svg")}>
              <Img sizes="(max-width: 1024px) 50vw, 24vw" src="/home/values/terrace.webp" alt="The Sajiwa terrace at dusk" loading="lazy" className="h-full w-full object-cover object-[45%_60%]" />
            </div>
          </div>
          <div data-parallax="0.06" className="absolute top-[48%] right-[4%] z-3 w-[32%]">
            <div className="roots-mask aspect-[520/600]" data-size="100%" style={mask("mask-slant-b.svg")}>
              <Img sizes="(max-width: 1024px) 29vw, 14vw" src="/home/values/sign-wall.webp" alt="The Sajiwa sign on a slate wall" loading="lazy" className="h-full w-full object-cover object-[45%_38%]" />
            </div>
          </div>
        </div>

        {/* statement beside the cluster (below it on smaller screens) */}
        <div className="wrapper relative z-4 mt-10 max-lg:mt-12">
          <div className="w-4/12 max-xl:w-5/12 max-lg:w-full">
            <p className="roots-statement heading-3 leading-[1.2]">{t.description}</p>
            <div className="roots-cta mt-9">
              <PillButton href={ctaHref ?? `/${lang}/about`} tone="light">
                {t.cta}
              </PillButton>
            </div>
          </div>
        </div>
      </div>

      <div className="wrapper relative z-4 mt-16 max-lg:mt-14">
        <ul className="roots-list grid grid-cols-5 gap-8 border-t border-cream/20 pt-8 max-xl:grid-cols-3 max-md:grid-cols-1 max-md:gap-6">
          {t.items.map((v, i) => (
            <li key={v.title} className="roots-item">
              <span className="small text-cream/55">0{i + 1}</span>
              <h3 className="detail mt-3">{v.title}</h3>
              <p className="paragraph mt-2 text-sm text-cream/65">{v.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </ValuesMotion>
  );
}
