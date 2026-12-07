import type { Dictionary } from "@/i18n/dictionaries";
import { Logotype } from "@/components/brand/Logo";
import { LOGOGRAM, LOGOTYPE, LOGOTYPE_A } from "@/components/brand/paths";
import { Kicker, Mixed } from "./About.parts";
import { AboutMarkMotion } from "./AboutMark.motion";

type Props = { t: Dictionary["pages"]["about"]["mark"] };

const [LT_X, , LT_W] = LOGOTYPE.viewBox.split(" ").map(Number);
const [A_X, , A_W] = LOGOTYPE_A.viewBox.split(" ").map(Number);
/** Where the curved A sits in the logotype (percent of its width), so the pointer brackets it. */
const A_LEFT = ((A_X - LT_X) / LT_W) * 100;
const A_WIDTH = (A_W / LT_W) * 100;
/** The specimen is the same letter enlarged, centred under the original. */
const ZOOM = 1.6;

/**
 * The brand guide's identity pages (p.9-10) on black, in two columns under
 * one hairline: the logogram, which draws itself stroke by stroke; and the
 * logotype, with a bracket under its curved A pointing to a specimen of that
 * letter, the bridge to our clients. The logo itself stays whole and one
 * colour (the guide's rules).
 */
export function AboutMark({ t }: Props) {
  return (
    <AboutMarkMotion id="Mark" className="relative overflow-x-clip bg-charcoal bg-[radial-gradient(ellipse_65%_70%_at_28%_40%,rgb(255_255_255/0.1),transparent_72%)] py-28 text-white max-lg:py-24 max-md:py-20">
      <div className="wrapper">
        <Kicker className="text-neutral-400">{t.kicker}</Kicker>
        <h2 className="mk-title heading-1 mt-6">
          <Mixed text={t.title} />
        </h2>

        <div className="mt-16 grid grid-cols-12 gap-x-10 gap-y-20 border-t border-white/15 pt-16 max-lg:grid-cols-1 max-md:mt-12 max-md:gap-y-16 max-md:pt-12">
          <div className="col-span-4 flex flex-col max-lg:col-span-1">
            <svg viewBox={LOGOGRAM.viewBox} className="mk-logogram w-[min(16rem,70%)] overflow-visible" aria-hidden>
              {LOGOGRAM.paths.map((d) => (
                <path key={d} d={d} fill="currentColor" stroke="currentColor" strokeWidth="0.6" />
              ))}
            </svg>
            <p className="mk-fade kicker mt-auto pt-12 text-neutral-400 max-md:pt-8">{t.logogram.label}</p>
            <p className="mk-copy paragraph mt-4 max-w-[24rem] text-white/70">{t.logogram.text}</p>
          </div>

          <div className="mk-type col-span-7 col-start-6 max-lg:col-span-1 max-lg:col-start-1">
            <Logotype className="mk-logotype block h-auto w-full max-w-[40rem]" />
            <div className="relative mt-5 max-w-[40rem]">
              {/* pointer: a bracket under the logotype's A, a stem from its centre, and an arrowhead into the specimen */}
              <div aria-hidden className="absolute top-0 h-12 max-md:h-9" style={{ left: `${A_LEFT}%`, width: `${A_WIDTH}%` }}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                  <path className="mk-bracket" d="M0 0 V12 H100 V0" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                  <path className="mk-stem" d="M50 12 V100" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                </svg>
                <svg viewBox="0 0 14 9" className="mk-head absolute top-full left-1/2 h-[11px] w-[17px] -translate-x-1/2 -translate-y-px" fill="none">
                  <path d="M1 1 L7 8 L13 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="flex items-end gap-10 pt-16 max-md:flex-wrap max-md:gap-y-8 max-md:pt-12">
                <div className="flex shrink-0 basis-[45%]">
                  <div className="shrink-0" style={{ width: `${((A_LEFT - ((ZOOM - 1) * A_WIDTH) / 2) / 45) * 100}%` }} />
                  <svg viewBox={LOGOTYPE_A.viewBox} className="mk-a shrink-0 overflow-visible" style={{ width: `${((A_WIDTH * ZOOM) / 45) * 100}%` }} aria-hidden>
                    <path d={LOGOTYPE_A.d} fill="currentColor" stroke="currentColor" strokeWidth="0.5" />
                  </svg>
                </div>
                <div className="max-w-[22rem] max-md:basis-full">
                  <p className="mk-fade kicker text-neutral-400">{t.logotype.label}</p>
                  <p className="mk-letter heading-3 mt-4 italic">{t.logotype.letter}</p>
                  <p className="mk-copy paragraph mt-4 text-white/70">{t.logotype.text}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AboutMarkMotion>
  );
}
