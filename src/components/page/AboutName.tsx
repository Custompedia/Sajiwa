import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { FRAME_WIDE } from "./About.frames";
import { Kicker, Mixed } from "./About.parts";
import { AboutNameMotion } from "./AboutName.motion";

type Props = {
  t: Dictionary["pages"]["about"]["name"];
  image: string;
};

/** The name in its two parts, each with its meaning underneath (brand guide p.3: "Sajiwa" means "One Heart"). */
const PARTS = ["SA", "JIWA"] as const;

/**
 * Chapter 2 on cream. The name, set huge, holds the screen while the page
 * scrolls: SA arrives letter by letter from the left and JIWA from the right,
 * they meet as one word, then part into SA and JIWA with the meaning
 * appearing under each half. The story behind it follows beside the team
 * photo. With reduced motion nothing is held: the name is shown already
 * parted.
 */
export function AboutName({ t, image }: Props) {
  return (
    <AboutNameMotion id="Name" className="relative bg-cream text-ink">
      <div className="nm-track motion-safe:h-[320vh] max-md:motion-safe:h-[240vh]">
        <div className="nm-stage flex flex-col items-center justify-center gap-12 overflow-clip py-28 motion-safe:sticky motion-safe:top-0 motion-safe:h-svh max-md:gap-10 max-md:py-20">
          <Kicker className="text-terracotta">{t.kicker}</Kicker>
          <p className="sr-only">{t.meaning}</p>
          <div
            aria-hidden
            className="nm-word relative flex items-start gap-[0.3em] font-heading leading-[0.8] font-light"
            style={{ fontSize: "min(21rem, 19vw)" }}
          >
            {PARTS.map((part, i) => (
              <div key={part} className="nm-part relative flex flex-col items-center">
                <span className="nm-letters block">{part}</span>
                <span className="nm-gloss mt-[0.12em] block overflow-clip text-[0.2em] max-md:text-[0.3em] leading-[1.15] text-terracotta italic">
                  <span className="nm-gloss-in block">{t.gloss[i]}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="wrapper flex items-center justify-between gap-16 pt-16 pb-40 max-lg:flex-col-reverse max-lg:items-stretch max-lg:gap-14 max-lg:pb-28 max-md:pt-4 max-md:pb-20">
        <div className="nm-frame aspect-[600/460] w-[48%] max-lg:w-full" data-lean="wide" style={{ clipPath: FRAME_WIDE.a }}>
          <Img sizes="(max-width: 1024px) 100vw, 48vw" src={image} alt={t.imageAlt} className="nm-img h-full w-full object-cover" />
        </div>
        <div className="w-[40%] max-lg:w-full max-lg:max-w-[36rem]">
          <h2 className="nm-title heading-2 font-light">
            <Mixed text={t.title} />
          </h2>
          <p className="nm-text paragraph mt-10 text-ink/70">{t.text}</p>
        </div>
      </div>
    </AboutNameMotion>
  );
}
