import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { CareersValuesMotion } from "./CareersValues.motion";

type Props = {
  t: Dictionary["pages"]["careers"]["values"];
  /** The brand values from the home page, index-matched to t.practice. */
  values: { title: string }[];
};

/**
 * The five brand values as a ledger on black: each row a number, the value's
 * name set large in the serif, and what it means day to day. While the
 * section scrolls, the row at the reading line lights up and the others dim
 * (the motion file; without it every row stays fully lit).
 */
export function CareersValues({ t, values }: Props) {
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
          {values.map((value, i) => (
            <li
              key={value.title}
              className="cv-row grid grid-cols-12 items-baseline gap-x-10 gap-y-3 border-t border-white/15 py-10 max-lg:py-8 max-md:grid-cols-1 max-md:py-7"
            >
              <span className="kicker col-span-1 text-terracotta-light max-md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="col-span-6 font-heading text-[clamp(2.25rem,5vw,5rem)] leading-[1.02] font-light tracking-[-0.01em] max-lg:col-span-11 max-md:col-span-1">
                {value.title}
              </h3>
              <p className="paragraph col-span-4 col-start-9 max-w-[26rem] text-white/70 max-lg:col-span-10 max-lg:col-start-2 max-md:col-span-1 max-md:col-start-1">
                {t.practice[i]}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </CareersValuesMotion>
  );
}
