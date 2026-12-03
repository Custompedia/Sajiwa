import type { CSSProperties } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { AboutPurposeMotion } from "./AboutPurpose.motion";

type Props = { t: Dictionary["pages"]["about"]["purpose"] };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One word size for all four, fitted to this language's longest word at 0.6em
 * per letter, a safe width for Newsreader light at any size (measured
 * 0.42–0.57): English gets bigger words than Indonesian ("Menyempurnakan").
 */
const fit = (letters: number) => `min(7rem, calc(100cqi / ${(letters * 0.6).toFixed(2)}))`;

/**
 * The brand guide's Brand Purpose (Engage, Inspire, Connect, Elevate), told as
 * what SAJIWA does for its visitors: one screen, four quadrants divided by a
 * hairline cross. Every word shares one size, fitted to the quadrant's own
 * width (container units), so the four read as a set.
 * Left quadrants align left, right quadrants align right. Phones: one
 * column, blocks divided by hairlines.
 */
export function AboutPurpose({ t }: Props) {
  const wordStyle = { fontSize: fit(Math.max(...t.items.map((it) => it.word.length))) } as CSSProperties;

  return (
    <AboutPurposeMotion id="Purpose" className="relative bg-cream pt-36 pb-32 text-ink max-lg:pt-28 max-lg:pb-24 max-md:pt-24 max-md:pb-20">
      <div className="wrapper">
        <div className="text-center">
          <Kicker className="text-terracotta">{t.kicker}</Kicker>
          <h2 className="pp-title heading-2 mt-5 font-light">
            <Mixed text={t.title} />
          </h2>
        </div>

        <ol className="pp-grid relative mt-16 grid grid-cols-2 max-md:mt-10 max-md:grid-cols-1">
          {/* the hairline cross, drawn from the centre */}
          <span aria-hidden className="pp-rule-v absolute top-0 bottom-0 left-1/2 w-px bg-taupe/30 max-md:hidden" />
          <span aria-hidden className="pp-rule-h absolute top-1/2 right-0 left-0 h-px bg-taupe/30 max-md:hidden" />
          {t.items.map((it, i) => {
            const right = i % 2 === 1;
            return (
              <li
                key={it.word}
                className={`pp-item group @container flex flex-col px-[7%] py-14 max-lg:py-10 max-md:border-t max-md:border-taupe/30 max-md:px-0 max-md:py-9 max-md:first:border-t-0 ${right ? "items-end text-right max-md:items-start max-md:text-left" : "items-start"}`}
              >
                <span className="pp-fade small tabular-nums text-taupe-dark">{pad(i + 1)}</span>
                <p
                  className="pp-word mt-4 font-heading leading-[1.1] font-light whitespace-nowrap transition-transform duration-700 ease-sajiwa group-hover:-translate-y-1.5"
                  style={wordStyle}
                >
                  {it.word}
                </p>
                <p className="pp-text paragraph mt-5 max-w-[24rem] text-ink/70 max-md:mt-3">{it.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </AboutPurposeMotion>
  );
}
