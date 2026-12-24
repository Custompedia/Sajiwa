import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { ValuesMotion } from "./Values.motion";
import { FRAME_TALL, FRAME_WIDE } from "./Values.frames";

type Photo = { src: PhotoSrc; position?: string };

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
  /** [wide, tall], index-matched to t.imageAlts. */
  photos: [Photo, Photo];
};

/**
 * The brand values on black stone. The word runs edge to edge in the serif and
 * its letters fly in from the right; under it the statement, set as a heading,
 * sits beside two photos in slanted SAJIWA frames that open upwards and drift apart while
 * the section scrolls. The values close it as a numbered row.
 */
export function Values({ lang, t, photos: [wide, tall] }: Props) {
  return (
    <ValuesMotion id="Values" className="relative overflow-x-clip bg-charcoal bg-[url(/home/intro/vein.webp)] bg-cover bg-center pt-32 pb-28 text-white max-lg:pt-24 max-md:pt-20 max-md:pb-20">
      <div className="vl-stage relative">
        <div className="vl-kicker wrapper flex">
          <div className="w-1/12 max-lg:hidden" />
          <p className="kicker text-terracotta-light">{t.tag}</p>
        </div>

        <h2
          className="vl-huge pointer-events-none mt-12 overflow-x-clip px-[4vw] text-center font-heading leading-[0.9] font-light whitespace-nowrap uppercase max-lg:mt-8"
          style={{ fontSize: "min(20rem, 16.5vw)" }}
        >
          {t.huge}
        </h2>

        <div className="wrapper mt-10 flex items-center justify-between gap-16 max-lg:flex-col max-lg:items-stretch max-lg:gap-14">
          <div className="w-[38%] max-xl:w-[42%] max-lg:w-full max-lg:max-w-[36rem]">
            <p className="vl-statement heading-3 leading-[1.2]">{t.description}</p>
            <div className="vl-cta mt-9">
              <PillButton href={`/${lang}/about`} tone="light">
                {t.cta}
              </PillButton>
            </div>
          </div>

          <div className="flex w-[54%] items-start justify-between gap-[4%] max-lg:w-full max-lg:max-w-[40rem] max-lg:self-end">
            <div className="vl-frame mt-[10%] aspect-[600/460] w-[60%] bg-white/5" data-frame="wide" data-depth="-1.5" style={{ clipPath: FRAME_WIDE.a }}>
              <Img sizes="(max-width: 1023px) 60vw, 32vw" src={wide.src} alt={t.imageAlts[0]} loading="lazy" className="vl-img h-full w-full object-cover" style={{ objectPosition: wide.position }} />
            </div>
            <div className="vl-frame aspect-[3/4] w-[36%] bg-white/5" data-frame="tall" data-depth="1.5" style={{ clipPath: FRAME_TALL.a }}>
              <Img sizes="(max-width: 1023px) 36vw, 20vw" src={tall.src} alt={t.imageAlts[1]} loading="lazy" className="vl-img h-full w-full object-cover" style={{ objectPosition: tall.position }} />
            </div>
          </div>
        </div>
      </div>

      <div className="wrapper mt-20 max-lg:mt-16">
        <ol className="vl-list grid grid-cols-5 gap-8 border-t border-white/15 pt-8 max-xl:grid-cols-3 max-md:grid-cols-1 max-md:gap-6">
          {t.items.map((v, i) => (
            <li key={i} className="vl-item">
              <span className="font-heading text-[1.5rem] leading-none text-white/45">0{i + 1}</span>
              <h3 className="mt-4 text-[0.9375rem] leading-[1.35] font-semibold">{v.title}</h3>
              <p className="mt-1.5 text-[0.875rem] leading-[1.5] text-white/65">{v.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </ValuesMotion>
  );
}
