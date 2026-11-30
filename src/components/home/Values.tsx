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
 * right, three photos that grow out of SAJIWA-shaped masks (the logogram + two
 * slanted planes taken from the building), layered mouse parallax. The statement
 * and the values list sit in normal flow below the stage, so nothing is clipped.
 */
export function Values({ lang, t, ctaHref }: Props) {
  return (
    <ValuesMotion id="Values" className="relative overflow-x-clip bg-taupe-dark pt-32 pb-24 text-cream max-lg:pt-24 max-md:pb-16">
      <div className="roots-stage relative min-h-[max(92vh,48rem)] max-lg:min-h-0">
        <div className="roots-kicker wrapper relative z-4 flex">
          <div className="w-1/12 max-lg:hidden" />
          <p className="kicker text-cream/75">{t.tag}</p>
        </div>

        {/* slanted plane — meeting room, top right, furthest layer */}
        <div data-parallax="0.035" className="absolute top-[2%] right-[5%] z-1 w-[min(30rem,30vw)] max-lg:hidden">
          <div className="roots-mask aspect-[600/460]" data-size="100%" style={mask("mask-slant-a.svg")}>
            <Img sizes="30vw" src="/home/values/meeting.webp" alt="Meeting room at Sajiwa" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>

        <h2
          className="roots-huge pointer-events-none relative z-3 mt-20 overflow-x-clip px-[4vw] text-center font-heading leading-[0.9] font-light whitespace-nowrap text-cream-dark uppercase max-lg:mt-8"
          style={{ fontSize: "min(20rem, 16.5vw)" }}
        >
          {t.huge}
        </h2>

        {/* logogram - curated material profiles, centre, closest layer */}
        <div
          data-parallax="0.09"
          className="absolute top-[30%] left-[35%] z-2 w-[min(40rem,40vw)] max-lg:relative max-lg:top-auto max-lg:left-auto max-lg:mx-auto max-lg:-mt-[6vw] max-lg:w-[80vw]"
        >
          <div className="roots-mask aspect-[159/138]" data-size="95%" style={mask("mask-logogram.svg")}>
            <Img sizes="(max-width: 1024px) 80vw, 40vw" src="/home/values/material-profiles.webp" alt="Curated aluminium and wood profiles at Sajiwa" loading="lazy" className="h-full w-full object-cover object-[50%_55%]" />
          </div>
        </div>

        {/* slanted plane - the sign on the slate wall, bottom left */}
        <div
          data-parallax="0.06"
          className="absolute bottom-[4%] left-[8%] z-1 w-[min(21rem,21vw)] max-lg:relative max-lg:bottom-auto max-lg:left-auto max-lg:-mt-[8vw] max-lg:mr-[6vw] max-lg:ml-auto max-lg:w-[44vw]"
        >
          <div className="roots-mask aspect-[520/600]" data-size="100%" style={mask("mask-slant-b.svg")}>
            <Img sizes="(max-width: 1024px) 44vw, 21vw" src="/home/values/sign-wall.webp" alt="The Sajiwa sign on a slate wall" loading="lazy" className="h-full w-full object-cover object-[45%_38%]" />
          </div>
        </div>
      </div>

      {/* statement + values, in flow (never clipped) */}
      <div className="wrapper relative z-4 mt-12 flex gap-16 max-lg:mt-14 max-lg:flex-col max-lg:gap-12">
        <div className="w-4/12 max-lg:w-full">
          <p className="roots-statement heading-3 leading-[1.2]">{t.description}</p>
          <div className="roots-cta mt-9">
            <PillButton href={ctaHref ?? `/${lang}/about`} tone="light">
              {t.cta}
            </PillButton>
          </div>
        </div>
        <ul className="roots-list grid w-8/12 grid-cols-5 gap-8 self-end border-t border-cream/20 pt-8 max-xl:grid-cols-3 max-lg:w-full max-md:grid-cols-1 max-md:gap-6">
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
