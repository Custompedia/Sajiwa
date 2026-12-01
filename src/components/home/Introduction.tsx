import { PillButton } from "@/components/ui/PillButton";
import { LogogramOutline } from "@/components/brand/Logo";
import { Img } from "@/components/ui/Img";
import { IntroductionMotion } from "./Introduction.motion";
import { FRAME1, FRAME2 } from "./Introduction.shapes";

type Props = {
  lang: string;
  t: {
    kicker: string;
    heading1: string;
    heading2: string;
    heading3: string;
    paragraph: string;
    cta: string;
  };
};

/**
 * Port of the reference "Introduction": a 900vh pinned story with three
 * screens, two photo frames whose clip paths morph on scroll, and a
 * 01/02/03 progress indicator.
 */
export function Introduction({ lang, t }: Props) {
  return (
    <IntroductionMotion id="Introduction" className="relative">
      <div className="intro-scroller relative h-[900vh] stack:h-[600vh] phone:h-[460vh]">
        <div className="sticky top-0 isolate flex h-svh w-full items-center overflow-clip bg-charcoal text-cream">
          {/* "curtain": light through louvers + leaf shadows, like the reference's leaf layer */}
          <Img
            sizes="100vw"
            src="/home/intro/curtain-baked.webp"
            alt=""
            aria-hidden
            className="intro-curtain pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover will-change-transform"
          />
          <LogogramOutline className="pointer-events-none absolute -right-[12%] -bottom-[18%] w-[80vw] text-cream opacity-[0.04] stack:-right-[30%] stack:-bottom-[6%] stack:w-[120vw]" />

          {/* Morphing photo frames */}
          <div className="morph-wrapper absolute inset-0">
            <div className="frame1 absolute will-change-transform top-[11%] right-[9%] h-[34rem] w-[25rem] max-xl:h-[26rem] max-xl:w-[19rem] stack:top-auto stack:right-[7vw] stack:bottom-[12svh] stack:aspect-[3/4] stack:h-auto stack:w-[min(46vw,34svh)] phone:right-[5vw] phone:bottom-[11svh] phone:w-[min(60vw,36svh)]">
              <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                <defs>
                  <clipPath id="frame1Clip" clipPathUnits="userSpaceOnUse">
                    <path d={FRAME1.a} />
                  </clipPath>
                </defs>
                <image href="/home/intro/louver-stair.webp" width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame1Clip)" />
                <image className="frame1-b" href="/home/intro/stone-door.webp" width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame1Clip)" opacity="0" />
                {/* screen 3 ("artisan tiles to precision aluminium"): the wall of aluminium and wood profile samples, cropped tight so it reads at frame size */}
                <image className="frame1-c" href="/home/intro/material-profiles.webp" width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame1Clip)" opacity="0" />
              </svg>
            </div>
            <div className="frame2 absolute will-change-transform right-[31%] bottom-[10%] h-[21rem] w-[21rem] max-xl:h-[16rem] max-xl:w-[16rem] stack:right-auto stack:bottom-[calc(12svh+min(46vw,34svh)*0.62)] stack:left-[9vw] stack:aspect-square stack:h-auto stack:w-[min(30vw,22svh)] phone:bottom-[calc(11svh+min(60vw,36svh)*0.7)] phone:left-[5vw] phone:w-[min(36vw,22svh)]">
              <svg viewBox="0 0 560 560" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                <defs>
                  <clipPath id="frame2Clip" clipPathUnits="userSpaceOnUse">
                    <path d={FRAME2.a} />
                  </clipPath>
                </defs>
                <image href="/home/intro/terrazzo-floor-1080w.webp" width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame2Clip)" />
                <image className="frame2-b" href="/home/intro/facade-sign-1080w.webp" width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame2Clip)" opacity="0" />
              </svg>
            </div>
          </div>

          {/* Screen 1 */}
          <div className="intro-screen intro-screen-1 absolute inset-0">
            <div className="wrapper flex h-full flex-col justify-center stack:justify-start stack:pt-36 phone:pt-28">
              <p className="intro-kicker kicker mb-6 text-taupe-light">{t.kicker}</p>
              <h2 className="intro-h1 heading-2 w-5/12 max-xl:w-1/2 stack:w-full stack:max-w-[36rem]">{t.heading1}</h2>
            </div>
          </div>

          {/* Screen 2 */}
          <div className="intro-screen intro-screen-2 absolute inset-0">
            <div className="wrapper flex h-full items-end pb-40 stack:items-start stack:pt-36 stack:pb-0 phone:pt-28">
              <h2 className="intro-h2 heading-2 w-5/12 max-xl:w-1/2 stack:w-full stack:max-w-[36rem]">{t.heading2}</h2>
            </div>
          </div>

          {/* Screen 3 */}
          <div className="intro-screen intro-screen-3 absolute inset-0 pt-24 pb-32 stack:pt-36 phone:pt-24">
            <div className="wrapper flex flex-col">
              <h2 className="intro-h3 hero w-full uppercase">{t.heading3}</h2>
              <div className="w-1/2 pt-8 max-xl:w-7/12 stack:w-9/12 phone:w-full phone:pt-6">
                <p className="intro-p paragraph w-3/4 text-cream/85 phone:w-full">{t.paragraph}</p>
                <span className="intro-cta mt-7 inline-block">
                  <PillButton href={`/${lang}/about`} tone="light">
                    {t.cta}
                  </PillButton>
                </span>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="absolute bottom-14 left-20 flex items-center gap-5 max-xl:left-12 stack:bottom-9 phone:left-5 phone:gap-4">
            <div className="relative h-px w-70 bg-cream/25 stack:w-48 phone:w-24">
              <div className="progress-fill absolute top-0 left-0 h-full w-full origin-left scale-x-0 bg-cream" />
            </div>
            <div className="small relative h-[1em] w-[2ch] leading-none text-cream/80">
              <span className="progress-num-1 absolute inset-0">01</span>
              <span className="progress-num-2 absolute inset-0">02</span>
              <span className="progress-num-3 absolute inset-0">03</span>
            </div>
          </div>
        </div>
      </div>
    </IntroductionMotion>
  );
}
