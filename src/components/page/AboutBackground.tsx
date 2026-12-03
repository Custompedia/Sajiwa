import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { FRAME_BIG, FRAME_SMALL } from "./About.frames";
import { Kicker, Mixed } from "./About.parts";
import { AboutBackgroundMotion } from "./AboutBackground.motion";

type Props = {
  t: Dictionary["pages"]["about"]["background"];
  /** [portrait, top right; square, overlapping its lower left]. */
  images: [string, string];
};

/**
 * Chapter 1 on black, after the brand guide's "Background Overview" and the
 * reference's first About section: the guide's heading, a large statement
 * that inks in as it is read, a short body column indented under it, and two
 * overlapping slanted frames whose photos settle in.
 */
export function AboutBackground({ t, images }: Props) {
  return (
    <AboutBackgroundMotion id="Story" className="relative overflow-x-clip bg-charcoal py-40 text-cream max-lg:py-28 max-md:py-20">
      <div className="wrapper">
        <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
        <h2 className="bg-title heading-1 mt-8">
          <Mixed text={t.title} />
        </h2>

        <div className="mt-24 flex items-start justify-between gap-16 max-lg:mt-14 max-lg:flex-col max-lg:gap-20">
          <div className="w-[54%] max-lg:w-full">
            <p className="bg-statement heading-2 font-light">{t.statement}</p>
            <div className="mt-20 flex max-md:mt-12">
              <div className="w-1/4 shrink-0 max-md:hidden" />
              <div className="w-1/2 space-y-5 max-lg:w-2/3 max-md:w-full">
                {t.body.map((p) => (
                  <p key={p} className="bg-body paragraph text-cream/75">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-frames relative mt-6 w-[38%] max-lg:mt-0 max-lg:w-full max-lg:max-w-[34rem] max-lg:self-end">
            <div className="bg-frame ml-auto aspect-[3/4] w-[78%]" data-depth="-2" data-lean="big" style={{ clipPath: FRAME_BIG.a }}>
              <Img sizes="(max-width: 1024px) 70vw, 28vw" src={images[0]} alt={t.imageAlts[0]} className="bg-img h-full w-full object-cover" />
            </div>
            <div className="bg-frame relative -mt-[34%] aspect-square w-[52%]" data-depth="2" data-lean="small" style={{ clipPath: FRAME_SMALL.a }}>
              <Img sizes="(max-width: 1024px) 48vw, 19vw" src={images[1]} alt={t.imageAlts[1]} className="bg-img h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </AboutBackgroundMotion>
  );
}
