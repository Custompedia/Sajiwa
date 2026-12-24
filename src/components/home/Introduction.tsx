import { PillButton } from "@/components/ui/PillButton";
import { LogogramOutline } from "@/components/brand/Logo";
import { Img, photoAt } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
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
    cta2: string;
  };
  /** One tall and one square photo on the first screen, and what they change into on the second. */
  photos: Record<"tall1" | "square1" | "tall2" | "square2", PhotoSrc>;
};

/** Sharp enough for the frames on a dense screen (at most 34rem tall). */
const WIDTH = 1080;

/**
 * Port of the reference "Introduction": a 900vh pinned story with three
 * screens. Two photo frames morph, swap sizes and slide from the right half
 * to the left on the way to screen 2, then fade out for the type-only screen 3.
 */
export function Introduction({ lang, t, photos }: Props) {
  return (
    <IntroductionMotion id="Introduction" className="relative">
      <div className="intro-scroller relative h-[900vh] stack:h-[600vh] phone:h-[460vh]">
        <div className="sticky top-0 isolate flex h-svh w-full items-center overflow-clip bg-charcoal text-white">
          {/*
            "curtain": light through louvers + leaf shadows, like the reference's leaf layer. The file is
            greyscale and the backdrop neutral black, so plain blending already gives what
            mix-blend-luminosity did, without a blended full-screen pass on every scroll frame.
          */}
          <Img
            sizes="100vw"
            src="/home/intro/curtain-baked.webp"
            alt=""
            aria-hidden
            className="intro-curtain pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-70 will-change-transform"
          />
          <LogogramOutline className="pointer-events-none absolute -right-[12%] -bottom-[18%] w-[80vw] text-white opacity-[0.04] stack:-right-[30%] stack:-bottom-[6%] stack:w-[120vw]" />

          {/* will-change: the scrubbed parallax moves it by fractions of a pixel, which otherwise repaints the whole screen every frame */}
          <div className="intro-parallax absolute inset-0 will-change-transform">
            {/*
              Morphing photo frames, in the right half of the screen. Each photo has to say what SAJIWA is
              at a glance, even this small. On the way to screen 2
              they swap sizes and the half slides to the left; on the way to screen 3 they fade out.
            */}
            <div className="morph-wrapper absolute inset-0">
              <div className="morph-half relative ml-auto h-full w-1/2 stack:w-full">
                <div className="frame1 absolute z-1 top-[11%] right-[18%] h-[34rem] w-[25rem] max-xl:h-[26rem] max-xl:w-[19rem] stack:top-auto stack:right-[7vw] stack:bottom-[12svh] stack:aspect-[3/4] stack:h-auto stack:w-[min(46vw,34svh)] phone:right-[5vw] phone:bottom-[11svh] phone:w-[min(60vw,36svh)]">
                  <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                    <defs>
                      <clipPath id="frame1Clip" clipPathUnits="userSpaceOnUse">
                        <path d={FRAME1.a} />
                      </clipPath>
                    </defs>
                    <image href={photoAt(photos.tall1, WIDTH)} width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame1Clip)" />
                    <image className="frame1-b" href={photoAt(photos.tall2, WIDTH)} width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame1Clip)" opacity="0" />
                  </svg>
                </div>
                <div className="frame2 absolute right-[62%] bottom-[10%] h-[21rem] w-[21rem] max-xl:h-[16rem] max-xl:w-[16rem] stack:right-auto stack:bottom-[calc(12svh+min(46vw,34svh)*0.62)] stack:left-[9vw] stack:aspect-square stack:h-auto stack:w-[min(30vw,22svh)] phone:bottom-[calc(11svh+min(60vw,36svh)*0.7)] phone:left-[5vw] phone:w-[min(36vw,22svh)]">
                  <svg viewBox="0 0 560 560" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                    <defs>
                      <clipPath id="frame2Clip" clipPathUnits="userSpaceOnUse">
                        <path d={FRAME2.a} />
                      </clipPath>
                    </defs>
                    <image href={photoAt(photos.square1, WIDTH)} width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame2Clip)" />
                    <image className="frame2-b" href={photoAt(photos.square2, WIDTH)} width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath="url(#frame2Clip)" opacity="0" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Screen 1 */}
            <div className="intro-screen intro-screen-1 absolute inset-0">
              <div className="wrapper flex h-full flex-col justify-center stack:justify-start stack:pt-36 phone:pt-28">
                <p className="intro-kicker kicker mb-6 text-terracotta-light">{t.kicker}</p>
                <h2 className="intro-h1 heading-2 w-5/12 max-xl:w-1/2 stack:w-full stack:max-w-[36rem]">{t.heading1}</h2>
              </div>
            </div>

            {/* Screen 2: text on the right, the frames have moved left */}
            <div className="intro-screen intro-screen-2 absolute inset-0 pt-20">
              <div className="wrapper flex justify-end stack:justify-start">
                <div className="w-1/2 pt-16 stack:w-full stack:max-w-[36rem] stack:pt-16 phone:pt-8">
                  <h2 className="intro-h2 heading-2">{t.heading2}</h2>
                  <div className="intro-cta2 mt-16 max-xl:mt-12 stack:mt-8">
                    <PillButton href={`/${lang}/about`} tone="light">
                      {t.cta2}
                    </PillButton>
                  </div>
                </div>
              </div>
            </div>

            {/* Screen 3: type only */}
            <div className="intro-screen intro-screen-3 absolute inset-0 pt-20">
              <div className="wrapper flex flex-col pt-14 stack:pt-16 phone:pt-8">
                <h2 className="intro-h3 hero w-full uppercase">{t.heading3}</h2>
                <div className="w-1/2 self-end pt-24 max-xl:w-5/12 max-xl:pt-10 stack:w-8/12 stack:pt-12 phone:w-full phone:pt-8">
                  <p className="intro-p paragraph w-3/4 text-white/85 max-xl:w-full">{t.paragraph}</p>
                  <a href={`/${lang}/about`} className="intro-cta link mt-10 inline-block text-white phone:mt-8">
                    {t.cta}
                  </a>
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="absolute bottom-14 left-20 flex items-center gap-5 max-xl:left-12 stack:bottom-9 phone:left-5 phone:gap-4">
              <div className="relative h-px w-70 bg-white/25 stack:w-48 phone:w-24">
                <div className="progress-fill absolute top-0 left-0 h-full w-full origin-left scale-x-0 bg-white" />
              </div>
              <div className="small relative h-[1em] w-[2ch] leading-none text-white/80">
                <span className="progress-num-1 absolute inset-0">01</span>
                <span className="progress-num-2 absolute inset-0">02</span>
                <span className="progress-num-3 absolute inset-0">03</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </IntroductionMotion>
  );
}
