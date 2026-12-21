import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { CareersValuesMotion } from "./CareersValues.motion";

type Props = { t: Dictionary["pages"]["careers"]["values"] };

/**
 * The five core values on black, whose first letters spell IDEAS in both
 * languages (SAJIWA's vision, mission and core values document). Each row is
 * a ledger line: the letter set very large in the serif, so the five read
 * IDEAS down the left edge; the value's name, with its name in the other
 * language under it; then how it shows in everyday work and the competencies
 * behind it. While the section scrolls, the row at the reading line lights up
 * and the others dim (the motion file; without it every row stays lit).
 */
export function CareersValues({ t }: Props) {
  return (
    <CareersValuesMotion id="nilai" className="relative bg-charcoal pt-32 pb-28 text-white max-lg:pt-24 max-md:pt-20 max-md:pb-20">
      <div className="wrapper">
        <div className="grid grid-cols-12 gap-x-10 gap-y-6 max-lg:grid-cols-1">
          <div className="col-span-7 max-lg:col-span-1">
            <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
            <h2 className="ab-title heading-2 mt-6">
              <Mixed text={t.title} />
            </h2>
          </div>
          <p className="ab-lines paragraph col-span-4 col-start-9 self-end text-white/65 max-lg:col-span-1 max-lg:col-start-1 max-lg:max-w-[30rem]">{t.lead}</p>
        </div>

        <ol className="mt-20 border-b border-white/15 max-md:mt-14">
          {t.items.map((value) => (
            <li
              key={value.letter}
              className="cv-row grid grid-cols-12 gap-x-10 gap-y-6 border-t border-white/15 py-12 max-lg:py-10 max-md:grid-cols-[auto_1fr] max-md:gap-x-5 max-md:py-8"
            >
              <span aria-hidden className="col-span-2 font-heading text-[clamp(4.5rem,9vw,9rem)] leading-[0.8] font-light text-terracotta-light max-md:col-span-1 max-md:text-[4rem]">
                {value.letter}
              </span>
              <div className="col-span-4 max-lg:col-span-10 max-md:col-span-1">
                <h3 className="font-heading text-[clamp(1.75rem,2.8vw,2.75rem)] leading-[1.08] font-light">{value.title}</h3>
                <p className="mt-3 font-heading text-[1.0625rem] leading-snug text-white/50 italic">{value.alt}</p>
              </div>
              <div className="col-span-6 grid grid-cols-2 gap-x-10 gap-y-8 max-lg:col-span-10 max-lg:col-start-3 max-md:col-span-2 max-md:col-start-1 max-md:grid-cols-1">
                <div>
                  <p className="kicker text-[0.6875rem] text-neutral-400">{t.behaviour}</p>
                  <ul className="mt-4 flex flex-col gap-3">
                    {value.behaviours.map((b) => (
                      <li key={b} className="relative pl-4 text-[0.9375rem] leading-[1.6] text-white/75 before:absolute before:top-[0.72em] before:left-0 before:h-px before:w-2 before:bg-white/40">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="kicker text-[0.6875rem] text-neutral-400">{t.competencies}</p>
                  <dl className="mt-4 flex flex-col gap-4">
                    {value.competencies.map((c) => (
                      <div key={c.name}>
                        <dt className="text-[0.9375rem] leading-snug font-semibold">{c.name}</dt>
                        <dd className="mt-1 text-[0.875rem] leading-[1.55] text-white/65">{c.text}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </CareersValuesMotion>
  );
}
