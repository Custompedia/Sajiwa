import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { Logotype } from "@/components/brand/Logo";
import { LOGOGRAM, LOGOTYPE, LOGOTYPE_A } from "@/components/brand/paths";
import { FRAME_WIDE } from "./About.frames";
import { Kicker, Mixed } from "./About.parts";
import { AboutMarkMotion } from "./AboutMark.motion";

type Props = {
  t: Dictionary["pages"]["about"]["mark"];
  image: string;
};

const [LT_X, , LT_W] = LOGOTYPE.viewBox.split(" ").map(Number);
const [A_X, , A_W] = LOGOTYPE_A.viewBox.split(" ").map(Number);
/** Where the curved A sits in the logotype (percent of its width), so the pointer brackets it. */
const A_LEFT = ((A_X - LT_X) / LT_W) * 100;
const A_WIDTH = (A_W / LT_W) * 100;
/** The specimen is the same letter enlarged, centred under the original. */
const ZOOM = 1.6;

/**
 * Chapter 4 on black, the brand guide's identity pages (p.9-10): the building's
 * slanted planes beside the logogram, which draws itself stroke by stroke;
 * then the logotype, and under its curved A a specimen of that letter, the
 * bridge to our clients. The logo itself stays whole and one colour (the
 * guide's rules); only the detached letter takes the accent.
 */
export function AboutMark({ t, image }: Props) {
  return (
    <AboutMarkMotion id="Mark" className="relative overflow-x-clip bg-charcoal py-40 text-cream max-lg:py-28 max-md:py-20">
      <div className="wrapper">
        <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
        <h2 className="mk-title heading-1 mt-8">
          <Mixed text={t.title} />
        </h2>

        <div className="mt-24 flex items-center justify-between gap-16 max-lg:mt-14 max-lg:flex-col max-lg:items-stretch max-lg:gap-14">
          <div className="mk-frame aspect-[600/460] w-[54%] max-lg:w-full" data-lean="wide" style={{ clipPath: FRAME_WIDE.a }}>
            <Img sizes="(max-width: 1024px) 100vw, 54vw" src={image} alt={t.imageAlt} className="mk-img h-full w-full object-cover" />
          </div>
          <div className="w-[34%] max-lg:w-full max-lg:max-w-[30rem]">
            <svg viewBox={LOGOGRAM.viewBox} className="mk-logogram w-[min(19rem,80%)] overflow-visible" aria-hidden>
              {LOGOGRAM.paths.map((d) => (
                <path key={d} d={d} fill="currentColor" stroke="currentColor" strokeWidth="0.6" />
              ))}
            </svg>
            <p className="mk-fade kicker mt-14 text-taupe">{t.logogram.label}</p>
            <p className="mk-copy paragraph mt-5 text-cream/70">{t.logogram.text}</p>
          </div>
        </div>

        <div className="mk-type relative mx-auto mt-40 w-full max-w-[60rem] border-t border-cream/15 pt-24 max-lg:mt-28 max-md:pt-16">
          <Logotype className="mk-logotype block h-auto w-full" />
          <div className="relative mt-6">
            {/* pointer: a bracket under the logotype's A, a stem from its centre, and an arrowhead into the specimen */}
            <div aria-hidden className="mk-pointer absolute top-0 h-16 text-terracotta-light max-md:h-10" style={{ left: `${A_LEFT}%`, width: `${A_WIDTH}%` }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                <path className="mk-bracket" d="M0 0 V12 H100 V0" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                <path className="mk-stem" d="M50 12 V100" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
              <svg viewBox="0 0 14 9" className="mk-head absolute top-full left-1/2 h-[11px] w-[17px] -translate-x-1/2 -translate-y-px" fill="none">
                <path d="M1 1 L7 8 L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex flex-wrap items-end gap-y-10 pt-20 max-md:pt-14">
              <div className="shrink-0" style={{ width: `${A_LEFT - ((ZOOM - 1) * A_WIDTH) / 2}%` }} />
              <svg viewBox={LOGOTYPE_A.viewBox} className="mk-a shrink-0 overflow-visible text-terracotta-light" style={{ width: `${A_WIDTH * ZOOM}%` }} aria-hidden>
                <path d={LOGOTYPE_A.d} fill="currentColor" stroke="currentColor" strokeWidth="0.5" />
              </svg>
              <div className="ml-12 max-w-[24rem] max-md:ml-0 max-md:basis-full">
                <p className="mk-fade kicker text-taupe">{t.logotype.label}</p>
                <p className="mk-letter heading-3 mt-4 italic">{t.logotype.letter}</p>
                <p className="mk-copy paragraph mt-4 text-cream/70">{t.logotype.text}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AboutMarkMotion>
  );
}
