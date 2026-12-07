import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { AboutNameMotion } from "./AboutName.motion";

type Props = { t: Dictionary["pages"]["about"]["name"] };

/** The name in its two parts, each with its meaning underneath (brand guide p.3: "Sajiwa" means "One Heart"). */
const PARTS = ["SA", "JIWA"] as const;

/**
 * The name on white, held for a short stretch of scroll: SA arrives letter
 * by letter from the left and JIWA from the right, they meet as one word,
 * then part with the meaning under each half, and the story behind the name
 * comes up underneath. With reduced motion nothing is held and the name is
 * shown already parted.
 */
export function AboutName({ t }: Props) {
  return (
    <AboutNameMotion id="Name" className="relative bg-white text-ink">
      <div className="nm-track motion-safe:h-[140vh]">
        <div className="flex flex-col items-center justify-center overflow-clip py-16 motion-safe:sticky motion-safe:top-0 motion-safe:h-svh max-md:py-20">
          <Kicker className="text-neutral-600">{t.kicker}</Kicker>
          <p className="sr-only">{t.meaning}</p>
          <div
            aria-hidden
            className="nm-word relative mt-[calc(0.12em+1.5rem)] flex items-start gap-[0.3em] font-heading leading-[0.8] font-light"
            style={{ fontSize: "min(21rem, 19vw, 34svh)" }}
          >
            {PARTS.map((part, i) => (
              <div key={part} className="nm-part relative flex flex-col items-center">
                <span className="nm-letters block">{part}</span>
                <span className="mt-[0.12em] block overflow-clip text-[0.2em] leading-[1.15] text-neutral-600 italic max-md:text-[0.3em]">
                  <span className="nm-gloss block">{t.gloss[i]}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="wrapper mt-16 grid grid-cols-12 gap-x-10 gap-y-6 max-lg:grid-cols-1 max-md:mt-12">
            <h2 className="nm-story heading-2 col-span-5 font-light max-lg:col-span-1">
              <Mixed text={t.title} />
            </h2>
            <p className="nm-story paragraph col-span-5 col-start-7 self-end text-ink/70 max-lg:col-span-1 max-lg:col-start-1 max-lg:max-w-[36rem]">
              {t.text}
            </p>
          </div>
        </div>
      </div>
    </AboutNameMotion>
  );
}
