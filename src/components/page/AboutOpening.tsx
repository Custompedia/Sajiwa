import { Img } from "@/components/ui/Img";
import { AboutOpeningMotion } from "./AboutOpening.motion";
import { FRAME_BIG, FRAME_SMALL } from "./About.frames";

type Props = {
  t: { kicker: string; statement: string; imageAlts: string[] };
  /** [tall frame, bottom left; square frame, top right]. */
  images: [string, string];
};

/**
 * About opening, after belgradearbor.rs/about-the-investor (first screen under
 * the hero): one serif sentence on the left, two slanted photo frames on the
 * right whose bottom edge is level with the sentence's last line.
 */
export function AboutOpening({ t, images }: Props) {
  return (
    <AboutOpeningMotion id="Story" className="relative overflow-x-clip bg-cream py-40 text-charcoal max-lg:py-24">
      <div className="wrapper flex items-end justify-between gap-16 max-lg:flex-col max-lg:items-stretch max-lg:gap-14">
        <div className="w-[40%] max-xl:w-[44%] max-lg:w-full max-lg:max-w-[36rem]">
          <p className="ao-kicker kicker mb-8 text-terracotta max-md:mb-6">{t.kicker}</p>
          <h2 className="ao-statement font-heading text-[clamp(1.75rem,2.9vw,2.75rem)] leading-[1.14]">{t.statement}</h2>
        </div>

        <div className="relative aspect-[6/5] w-[50%] max-lg:w-full max-lg:max-w-[40rem] max-lg:self-end">
          <div className="ao-frame absolute bottom-0 left-0 aspect-[3/4] w-[56%]" data-depth="2" style={{ clipPath: FRAME_BIG.a }}>
            <Img sizes="(max-width: 1024px) 56vw, 28vw" src={images[0]} alt={t.imageAlts[0]} className="ao-img h-full w-full object-cover" />
          </div>
          <div className="ao-frame absolute top-0 right-0 aspect-square w-[42%]" data-depth="-2" style={{ clipPath: FRAME_SMALL.a }}>
            <Img sizes="(max-width: 1024px) 42vw, 20vw" src={images[1]} alt={t.imageAlts[1]} className="ao-img h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </AboutOpeningMotion>
  );
}
