import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { CareersProcessMotion } from "./CareersProcess.motion";

type Props = { t: Dictionary["pages"]["careers"]["process"] };

/**
 * How hiring goes, on black: five steps along one line, each a dot on the
 * line, a serif number, a title and one sentence. From 1024px the line runs
 * across and grows with the scroll; below, it runs down the left edge.
 */
export function CareersProcess({ t }: Props) {
  return (
    <CareersProcessMotion id="proses" className="relative overflow-x-clip bg-charcoal pt-32 pb-32 text-white max-lg:pt-24 max-lg:pb-24 max-md:pt-20 max-md:pb-20">
      <div className="wrapper">
        <div className="grid grid-cols-12 gap-x-10 gap-y-6 max-lg:grid-cols-1">
          <div className="col-span-7 max-lg:col-span-1">
            <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
            <h2 className="ab-title heading-2 mt-6">
              <Mixed text={t.title} />
            </h2>
          </div>
          <p className="ab-lines paragraph col-span-4 col-start-9 self-end text-white/65 max-lg:col-span-1 max-lg:col-start-1">{t.lead}</p>
        </div>

        <div className="relative mt-24 max-lg:mt-16 max-lg:pl-10">
          {/* the track and the part already travelled */}
          <div aria-hidden className="absolute top-[0.3125rem] right-0 left-0 h-px bg-white/15 max-lg:top-0 max-lg:bottom-0 max-lg:left-[0.3125rem] max-lg:h-auto max-lg:w-px" />
          <div aria-hidden className="cp-line absolute top-[0.3125rem] right-0 left-0 h-px origin-left bg-terracotta-light max-lg:top-0 max-lg:bottom-0 max-lg:left-[0.3125rem] max-lg:h-auto max-lg:w-px max-lg:origin-top" />

          <ol className="relative grid grid-cols-5 gap-x-8 max-lg:grid-cols-1 max-lg:gap-y-12">
            {t.steps.map((step, i) => (
              <li key={step.title} className="cp-step relative">
                <span aria-hidden className="cp-dot absolute top-0 left-0 size-2.5 rounded-full bg-terracotta-light max-lg:-left-10" />
                <p aria-hidden className="pt-10 font-heading text-[3.5rem] leading-none font-light text-white/30 max-lg:pt-0 max-lg:text-[2.75rem]">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-6 font-heading text-[1.5rem] leading-[1.15] max-lg:mt-3">{step.title}</h3>
                <p className="mt-3 max-w-[22rem] text-[0.9375rem] leading-[1.6] text-white/65">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </CareersProcessMotion>
  );
}
