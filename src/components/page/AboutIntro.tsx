import type { ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { LOGOGRAM, LOGOTYPE_A } from "@/components/brand/paths";
import { Kicker } from "./About.parts";
import { AboutIntroMotion } from "./AboutIntro.motion";

type Props = { t: Dictionary["pages"]["about"]["intro"] };

/** The title's words, each flagged italic when it sits between asterisks ("Meet *Purpose*"). */
function words(text: string) {
  return text
    .split(/\*(.+?)\*/)
    .flatMap((part, i) => part.split(" ").filter(Boolean).map((word) => ({ word, italic: i % 2 === 1 })));
}

/**
 * What SAJIWA is, on white, in one chapter (the client asked for the name,
 * the curved A and "one heart" together, up front), text only (the owner
 * found photos here too busy). The launch post's line, "Where Materials
 * Meet Purpose", on one line across the content width; under it what
 * Sajiwa is, with who founded it beside; then three notes under one hairline, each with its drawing:
 * the name and what its halves mean, the logotype's curved A, and the
 * logogram.
 */
export function AboutIntro({ t }: Props) {
  const title = words(t.title);

  return (
    <AboutIntroMotion id="Sajiwa" className="relative overflow-x-clip bg-white pt-28 pb-24 text-ink max-lg:pt-24 max-lg:pb-20 max-md:pt-20 max-md:pb-16">
      <div className="wrapper @container">
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <h2 className="in-title hero mt-6 font-light md:text-[min(11rem,8.1cqi)] md:whitespace-nowrap">
          <span className="sr-only">{t.title.replaceAll("*", "")}</span>
          <span aria-hidden>
            {title.map(({ word, italic }, i) => (
              <span key={i}>
                <span className="-mb-[0.14em] inline-block overflow-clip pb-[0.14em] align-top">
                  <span className={`in-word inline-block ${italic ? "pr-[0.06em] italic" : ""}`}>{word}</span>
                </span>
                {i < title.length - 1 && " "}
              </span>
            ))}
          </span>
        </h2>

        <div className="mt-12 grid grid-cols-12 gap-x-10 gap-y-6 max-md:mt-8 max-md:grid-cols-1">
          <p className="in-lines heading-3 col-span-7 font-light max-lg:col-span-8 max-md:col-span-1">{t.lead}</p>
          <p className="in-lines paragraph col-span-4 col-start-9 self-end text-ink/70 max-lg:col-span-8 max-lg:col-start-1 max-lg:max-w-[34rem] max-md:col-span-1">{t.text}</p>
        </div>

        <ul className="mt-16 grid grid-cols-3 gap-x-12 gap-y-12 border-t border-ink/15 pt-12 max-lg:grid-cols-1 max-md:mt-12 max-md:pt-10">
          <Note label={t.name.label} text={t.name.text}>
            <p className="sr-only">{t.name.meaning}</p>
            <div aria-hidden className="flex items-start gap-[0.3em] font-heading text-[clamp(3rem,4.6vw,4.5rem)] leading-[0.8] font-light">
              {t.name.parts.map((part, i) => (
                <div key={part} className="in-part flex flex-col items-center">
                  <span>{part}</span>
                  <span className="mt-[0.18em] text-[0.26em] leading-[1.15] text-neutral-600 italic">{t.name.gloss[i]}</span>
                </div>
              ))}
            </div>
          </Note>
          <Note label={t.letter.label} text={t.letter.text}>
            <svg viewBox={LOGOTYPE_A.viewBox} className="in-draw h-full w-auto overflow-visible" aria-hidden>
              <path d={LOGOTYPE_A.d} fill="currentColor" stroke="currentColor" strokeWidth="0.5" />
            </svg>
          </Note>
          <Note label={t.mark.label} text={t.mark.text}>
            <svg viewBox={LOGOGRAM.viewBox} className="in-draw h-full w-auto overflow-visible" aria-hidden>
              {LOGOGRAM.paths.map((d) => (
                <path key={d} d={d} fill="currentColor" stroke="currentColor" strokeWidth="0.6" />
              ))}
            </svg>
          </Note>
        </ul>
      </div>
    </AboutIntroMotion>
  );
}

/** One note: its drawing on a shared baseline, a label, two lines of text. */
function Note({ label, text, children }: { label: string; text: string; children: ReactNode }) {
  return (
    <li className="flex flex-col">
      <div className="flex h-24 items-end max-md:h-20">{children}</div>
      <p className="in-rise kicker mt-8 text-neutral-600 max-md:mt-6">{label}</p>
      <p className="in-rise paragraph mt-4 max-w-[24rem] text-ink/70">{text}</p>
    </li>
  );
}
