import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { MaterialsOpeningMotion } from "./MaterialsOpening.motion";

type Props = {
  t: Dictionary["pages"]["materials"]["opening"];
  /** The ledger: the page's materials, brands and pieces, counted. */
  figures: { value: number; label: string }[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The page's title screen on cream (after Stonestyle's /brands opening): the
 * guide-style heading centred with its italic word and one line on what the
 * gallery holds, then a ledger of three figures (material families, brands,
 * pieces on display) that count up as they arrive. Hovering a figure draws a
 * terracotta rule over its hairline and lifts the number a touch.
 */
export function MaterialsOpening({ t, figures }: Props) {
  return (
    <MaterialsOpeningMotion id="opening" className="relative bg-cream pt-40 pb-24 text-ink max-lg:pt-28 max-lg:pb-20 max-md:pt-20 max-md:pb-16">
      <div className="wrapper flex flex-col items-center text-center">
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <h2 className="op-title heading-1 mt-8 max-w-[16ch] text-[length:min(8rem,8.4vw)] leading-[0.98] max-lg:text-[length:min(5.25rem,11vw)] max-md:text-[length:min(3.25rem,12vw)]">
          <Mixed text={t.title} />
        </h2>
        <p className="op-text paragraph mt-10 max-w-[36rem] text-ink/70 max-md:mt-8">{t.text}</p>
      </div>

      <dl className="wrapper mt-20 grid grid-cols-3 gap-x-10 max-lg:mt-16 max-md:mt-12 max-md:gap-x-4">
        {figures.map((f) => (
          <div key={f.label} className="op-figure group relative flex flex-col-reverse pt-8 max-md:pt-5">
            <span aria-hidden className="op-rule absolute inset-x-0 top-0 h-px origin-left bg-taupe/30" />
            <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-terracotta transition-transform duration-700 ease-(--ease-sajiwa) group-hover:scale-x-100" />
            <dt className="small mt-4 uppercase text-taupe-dark max-md:mt-2.5 max-md:text-[0.6875rem] max-md:leading-snug">{f.label}</dt>
            <dd className="op-value overflow-clip font-heading text-[length:clamp(3.5rem,8vw,8rem)] leading-none font-light tabular-nums transition-transform duration-700 ease-(--ease-sajiwa) group-hover:-translate-y-1 max-md:text-[length:clamp(2.75rem,13vw,3.5rem)]">
              <span className="op-count block" data-value={f.value}>
                {pad(f.value)}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </MaterialsOpeningMotion>
  );
}
