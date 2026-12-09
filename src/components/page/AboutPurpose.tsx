import type { CSSProperties } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { AboutPurposeMotion } from "./AboutPurpose.motion";

type Props = { t: Dictionary["pages"]["about"]["purpose"] };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One word size for all four, fitted to this language's longest word at 0.6em
 * per letter, a safe width for the heading serif at any size: English gets
 * bigger words than Indonesian ("Menyempurnakan").
 */
const fit = (letters: number) => `min(5.5rem, calc(100cqi / ${(letters * 0.6).toFixed(2)}))`;

/**
 * What a visit to SAJIWA is for (the launch post's "Mengenal Material Lebih
 * Dekat": see, feel, understand, combine), on white: four quadrants divided
 * by a hairline cross, every word at one size fitted to its quadrant. Left
 * quadrants align left, right ones right. Phones: one column under hairlines.
 */
export function AboutPurpose({ t }: Props) {
  const wordStyle = { fontSize: fit(Math.max(...t.items.map((it) => it.word.length))) } as CSSProperties;

  return (
    <AboutPurposeMotion id="Purpose" className="relative bg-white pt-24 pb-20 text-ink max-lg:pt-24 max-lg:pb-20 max-md:pt-20 max-md:pb-16">
      <div className="wrapper">
        <div className="text-center">
          <Kicker className="text-terracotta">{t.kicker}</Kicker>
          <h2 className="pp-title heading-2 mt-5 font-light">
            <Mixed text={t.title} />
          </h2>
          <p className="pp-fade paragraph mx-auto mt-6 max-w-[34rem] text-ink/70">{t.intro}</p>
        </div>

        <ol className="pp-grid relative mt-12 grid grid-cols-2 max-md:mt-10 max-md:grid-cols-1">
          <span aria-hidden className="pp-rule-v absolute top-0 bottom-0 left-1/2 w-px bg-ink/15 max-md:hidden" />
          <span aria-hidden className="pp-rule-h absolute top-1/2 right-0 left-0 h-px bg-ink/15 max-md:hidden" />
          {t.items.map((it, i) => {
            const right = i % 2 === 1;
            return (
              <li
                key={it.word}
                className={`pp-item @container flex flex-col px-[7%] py-9 max-md:border-t max-md:border-ink/15 max-md:px-0 max-md:py-8 max-md:first:border-t-0 ${right ? "items-end text-right max-md:items-start max-md:text-left" : "items-start"}`}
              >
                <span className="pp-fade small text-neutral-600 tabular-nums">{pad(i + 1)}</span>
                <p className="pp-word mt-4 font-heading leading-[1.1] font-light whitespace-nowrap" style={wordStyle}>
                  {it.word}
                </p>
                <p className="pp-fade paragraph mt-5 max-w-[24rem] text-ink/70 max-md:mt-3">{it.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </AboutPurposeMotion>
  );
}
