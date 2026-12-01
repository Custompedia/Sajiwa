import { Img } from "@/components/ui/Img";
import { FRAME1, FRAME2 } from "@/components/home/Introduction.shapes";
import { StoryPinMotion } from "./StoryPin.motion";

export type StoryPinCopy = {
  /** Small caps label above screen 1. */
  kicker: string;
  /** Screen 1: a serif sentence, left half, frames on the right. */
  statement: string;
  /** Screen 2: the frames move to the left, these paragraphs sit in the right column. */
  body: string[];
  /** Screen 2: optional fine print under the paragraphs (bottom of the right column). */
  note?: string;
  /** Screen 3: the big uppercase statement (3-4 short lines read best). */
  title: string;
  /** Screen 3: paragraph in the right column, level with the last line of the title. */
  closing: string;
  /** Screen 3: accent text link under the closing paragraph. */
  link?: { href: string; label: string };
};

type Props = {
  /** Section id, also the prefix of the SVG clip-path ids (must be unique on the page). */
  id: string;
  t: StoryPinCopy;
  /**
   * Photos for the two morphing frames: [big frame screen 1, big frame screen 2, small frame screen 1,
   * small frame screen 2]. Portrait photos read best in the big frame, square-ish in the small one.
   */
  images: [string, string, string, string];
  /** Background of the pinned stage. */
  tone?: "charcoal" | "taupe";
};

const TONE = {
  charcoal: "bg-charcoal",
  taupe: "bg-taupe-dark",
};

/**
 * The reference's three-screen pinned story (belgradearbor.rs/business):
 * 1. kicker + serif statement on the left, two slanted photo frames on the right;
 * 2. the frames slide to the left half and morph, paragraphs appear on the right;
 * 3. the frames leave, a huge uppercase statement fills the left with a closing
 *    paragraph and a text link in the right column.
 * A light-and-leaf shadow drifts across the wall; a progress line counts 01-03.
 */
export function StoryPin({ id, t, images, tone = "charcoal" }: Props) {
  const [bigA, bigB, smallA, smallB] = images;
  return (
    <StoryPinMotion id={id} className="relative">
      <div className="sp-scroller relative h-[700vh] stack:h-[520vh] phone:h-[420vh]">
        <div className={`sticky top-0 isolate flex h-svh w-full items-center overflow-clip text-cream ${TONE[tone]}`}>
          {/* light through louvres and leaves, the reference's shadowed wall */}
          <Img
            sizes="100vw"
            src="/home/intro/curtain-baked.webp"
            alt=""
            aria-hidden
            className="sp-curtain pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-70 mix-blend-luminosity will-change-transform"
          />

          <div className="sp-frames absolute inset-0">
            <div className="sp-big absolute top-[13%] right-[22%] h-[30rem] w-[22.5rem] will-change-transform max-xl:h-[24rem] max-xl:w-[18rem] stack:top-auto stack:right-[6vw] stack:bottom-[12svh] stack:h-auto stack:aspect-[3/4] stack:w-[min(48vw,32svh)]">
              <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                <defs>
                  <clipPath id={`${id}-clip1`} clipPathUnits="userSpaceOnUse">
                    <path d={FRAME1.a} />
                  </clipPath>
                </defs>
                <image href={bigA} width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-clip1)`} />
                <image className="sp-big-b" href={bigB} width="600" height="800" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-clip1)`} opacity="0" />
              </svg>
            </div>
            <div className="sp-small absolute top-[42%] right-[7%] h-[19rem] w-[19rem] will-change-transform max-xl:h-[15rem] max-xl:w-[15rem] stack:top-auto stack:right-auto stack:bottom-[calc(12svh+min(48vw,32svh)*0.55)] stack:left-[6vw] stack:h-auto stack:aspect-square stack:w-[min(32vw,20svh)]">
              <svg viewBox="0 0 560 560" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                <defs>
                  <clipPath id={`${id}-clip2`} clipPathUnits="userSpaceOnUse">
                    <path d={FRAME2.a} />
                  </clipPath>
                </defs>
                <image href={smallA} width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-clip2)`} />
                <image className="sp-small-b" href={smallB} width="560" height="560" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-clip2)`} opacity="0" />
              </svg>
            </div>
          </div>

          {/* Screen 1: statement left */}
          <div className="sp-screen sp-screen-1 absolute inset-0">
            <div className="wrapper flex h-full flex-col justify-center stack:justify-start stack:pt-32 phone:pt-28">
              <p className="sp-kicker kicker mb-7 text-terracotta-light">{t.kicker}</p>
              <h2 className="sp-statement font-heading text-[clamp(1.75rem,2.9vw,2.75rem)] leading-[1.14] w-[40%] max-xl:w-1/2 stack:w-full stack:max-w-[34rem]">
                {t.statement}
              </h2>
            </div>
          </div>

          {/* Screen 2: paragraphs in the right column, frames on the left */}
          <div className="sp-screen sp-screen-2 absolute inset-0">
            <div className="wrapper flex h-full justify-end py-32 stack:items-start stack:pt-32 stack:pb-0">
              <div className="flex w-[26%] flex-col justify-between max-xl:w-[34%] stack:w-full stack:max-w-[34rem]">
                <div className="space-y-5">
                  {t.body.map((p) => (
                    <p key={p} className="sp-body paragraph text-cream/85">
                      {p}
                    </p>
                  ))}
                </div>
                {t.note && <p className="sp-note small mt-10 leading-relaxed tracking-normal text-cream/45 stack:hidden">{t.note}</p>}
              </div>
            </div>
          </div>

          {/* Screen 3: big statement + closing in the right column */}
          <div className="sp-screen sp-screen-3 absolute inset-0">
            <div className="wrapper flex h-full items-end justify-between gap-12 pt-28 pb-40 stack:flex-col stack:items-start stack:justify-center stack:pb-28">
              <h2 className="sp-title hero w-[66%] text-[length:min(8.5rem,7.6vw)] leading-[0.92] uppercase stack:w-full stack:text-[length:min(4.5rem,12vw)]">
                {t.title}
              </h2>
              <div className="w-[26%] max-xl:w-[30%] stack:w-full stack:max-w-[30rem]">
                <p className="sp-closing paragraph text-cream/85">{t.closing}</p>
                {t.link && (
                  <a href={t.link.href} className="sp-link link mt-8 inline-block text-terracotta-light">
                    {t.link.label}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="absolute bottom-14 left-20 flex items-center gap-5 max-xl:left-12 stack:bottom-9 phone:left-5 phone:gap-4">
            <div className="relative h-px w-70 bg-cream/20 stack:w-48 phone:w-24">
              <div className="sp-progress absolute top-0 left-0 h-full w-full origin-left scale-x-0 bg-terracotta-light" />
            </div>
            <div className="small relative h-[1em] w-[2ch] leading-none text-cream/70">
              <span className="sp-num-1 absolute inset-0">01</span>
              <span className="sp-num-2 absolute inset-0">02</span>
              <span className="sp-num-3 absolute inset-0">03</span>
            </div>
          </div>
        </div>
      </div>
    </StoryPinMotion>
  );
}
