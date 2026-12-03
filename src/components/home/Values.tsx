import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import { FRAME_BIG, FRAME_WIDE } from "@/components/page/About.frames";
import { ValuesMotion } from "./Values.motion";

type Props = {
  lang: string;
  t: {
    tag: string;
    imageAlts: string[];
    huge: string;
    description: string;
    cta: string;
    items: { title: string; text: string }[];
  };
  /** Where the CTA goes (default: About page). */
  ctaHref?: string;
};

/**
 * Port of the reference "Roots": a giant word whose letters fly in from the
 * right on a line of its own, then the statement beside two photos in the
 * slanted SAJIWA frames (shared with the About page). Nothing overlaps the
 * word; the frames open one after the other and drift apart on scroll.
 */
export function Values({ lang, t, ctaHref }: Props) {
  return (
    <ValuesMotion id="Values" className="relative overflow-x-clip bg-terracotta pt-32 pb-24 text-cream max-lg:pt-24 max-md:pb-16">
      <div className="roots-stage relative">
        <div className="roots-kicker wrapper relative flex">
          <div className="w-1/12 max-lg:hidden" />
          <p className="kicker">{t.tag}</p>
        </div>

        <h2
          className="roots-huge pointer-events-none relative mt-12 overflow-x-clip px-[4vw] text-center font-heading leading-[0.9] font-light whitespace-nowrap uppercase max-lg:mt-8"
          style={{ fontSize: "min(20rem, 16.5vw)" }}
        >
          {t.huge}
        </h2>

        <div className="wrapper mt-6 flex items-center justify-between gap-16 max-lg:mt-10 max-lg:flex-col max-lg:items-stretch max-lg:gap-14">
          <div className="w-[38%] max-xl:w-[42%] max-lg:w-full max-lg:max-w-[36rem]">
            <p className="roots-statement heading-3 leading-[1.2]">{t.description}</p>
            <div className="roots-cta mt-9">
              <PillButton href={ctaHref ?? `/${lang}/about`} tone="light">
                {t.cta}
              </PillButton>
            </div>
          </div>

          <div className="flex w-[54%] items-start justify-between gap-[4%] max-lg:w-full max-lg:max-w-[40rem] max-lg:self-end">
            <div className="roots-frame mt-[10%] aspect-[600/460] w-[60%]" data-depth="-1.5" style={{ clipPath: FRAME_WIDE.a }}>
              <Img sizes="(max-width: 1024px) 60vw, 32vw" src="/home/values/meeting.webp" alt={t.imageAlts[0]} loading="lazy" className="roots-img h-full w-full object-cover" />
            </div>
            <div className="roots-frame aspect-[3/4] w-[36%]" data-depth="1.5" style={{ clipPath: FRAME_BIG.a }}>
              <Img sizes="(max-width: 1024px) 36vw, 20vw" src="/home/values/sign-wall.webp" alt={t.imageAlts[1]} loading="lazy" className="roots-img h-full w-full object-cover object-[45%_38%]" />
            </div>
          </div>
        </div>
      </div>

      <div className="wrapper relative z-4 mt-16 max-lg:mt-14">
        <ul className="roots-list grid grid-cols-5 gap-8 border-t border-cream/25 pt-8 max-xl:grid-cols-3 max-md:grid-cols-1 max-md:gap-6">
          {t.items.map((v, i) => (
            <li key={v.title} className="roots-item">
              <span className="small">0{i + 1}</span>
              <h3 className="detail mt-3">{v.title}</h3>
              <p className="paragraph mt-2 text-sm">{v.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </ValuesMotion>
  );
}
