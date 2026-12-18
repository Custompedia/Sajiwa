import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { AboutMotion } from "./About.motion";

type Props = { t: Dictionary["pages"]["careers"]["intro"] };

/**
 * Why work here, on white and text only: the name's meaning turned into a
 * team ("One Heart, One Team") as one serif line, the lead beside a short
 * note on what Sajiwa is, then three numbered ways of working under a hairline,
 * each number set large in the serif.
 */
export function CareersIntro({ t }: Props) {
  return (
    <AboutMotion id="bekerja" className="relative overflow-x-clip bg-white pt-28 pb-24 text-ink max-lg:pt-24 max-lg:pb-20 max-md:pt-20 max-md:pb-16">
      <div className="wrapper">
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <h2 className="ab-title heading-1 mt-6 max-w-[16ch]">
          <Mixed text={t.title} />
        </h2>

        <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-6 max-md:mt-10 max-md:grid-cols-1">
          <p className="ab-lines heading-3 col-span-7 font-light max-lg:col-span-8 max-md:col-span-1">{t.lead}</p>
          <p className="ab-lines paragraph col-span-4 col-start-9 self-end text-ink/70 max-lg:col-span-8 max-lg:col-start-1 max-lg:max-w-[34rem] max-md:col-span-1">{t.text}</p>
        </div>

        <div className="ab-rule mt-20 h-px origin-left bg-ink/15 max-md:mt-14" />
        <ol className="mt-12 grid grid-cols-3 gap-x-12 gap-y-12 max-lg:grid-cols-1 max-md:mt-10">
          {t.notes.map((note, i) => (
            <li key={note.title} className="ab-rise flex flex-col">
              <span aria-hidden className="font-heading text-[clamp(3rem,4.6vw,4.5rem)] leading-none font-light text-ink/25">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-8 font-heading text-[1.625rem] leading-[1.15] max-md:mt-6">{note.title}</h3>
              <p className="paragraph mt-4 max-w-[24rem] text-ink/70">{note.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </AboutMotion>
  );
}
