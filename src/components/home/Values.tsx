import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { Kicker } from "@/components/page/About.parts";
import { ValuesMotion } from "./Values.motion";
import { fitTitle } from "@/components/page/BrandsList";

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
};

/**
 * The brand values in the Brands & Materials composition, on black: the word
 * set very large in the serif as the only display type, then a narrow column
 * of small sans text (the statement, the link to About, the values with bold
 * names) beside one photo of the building from the front. The word's letters
 * fly in from the right; the column rises and the photo settles.
 */
export function Values({ lang, t }: Props) {
  return (
    <ValuesMotion id="Values" className="overflow-x-clip bg-charcoal bg-[url(/home/intro/vein.webp)] bg-cover bg-center pt-32 pb-36 text-white max-lg:pt-24 max-lg:pb-28 max-md:pt-16 max-md:pb-20">
      <div className="wrapper">
        <div className="mx-auto max-w-[80rem] lg:px-16">
          <div className="flex flex-col items-center [container-type:inline-size]">
            <Kicker className="text-neutral-400">{t.tag}</Kicker>
            <h2
              style={{ fontSize: fitTitle(t.huge.length) }}
              className="vl-huge mt-10 text-center font-heading leading-[0.95] font-normal tracking-[-0.01em] whitespace-nowrap uppercase max-md:mt-6"
            >
              {t.huge}
            </h2>
          </div>

          <div className="mt-20 flex items-start gap-x-20 gap-y-10 max-lg:mt-14 max-lg:flex-col max-md:mt-10">
            <div className="vl-rise w-[21rem] shrink-0 max-lg:w-full max-lg:max-w-[28rem]">
              <p className="text-[0.9375rem] leading-[1.65] text-white/80">{t.description}</p>
              <p className="mt-5">
                <Link href={`/${lang}/about`} className="link text-white">
                  {t.cta}
                </Link>
              </p>
              <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 max-md:mt-8">
                {t.items.map((v) => (
                  <div key={v.title}>
                    <dt className="text-[0.875rem] leading-[1.4] font-semibold">{v.title}</dt>
                    <dd className="mt-1 text-[0.875rem] leading-[1.45] text-white/70">{v.text}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="aspect-[3/2] min-w-0 flex-1 overflow-hidden bg-white/5 max-lg:w-full max-lg:flex-none">
              <Img sizes="(max-width: 1023px) 92vw, 52vw" src="/home/about/facade-grown.webp" alt={t.imageAlts[0]} loading="lazy" className="vl-img h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </ValuesMotion>
  );
}
