import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { Logo } from "@/lib/catalogue";
import { photoUrl, type PhotoSrc } from "@/lib/cms/photo";
import { Mixed } from "./About.parts";
import { ChapterRail } from "./ChapterRail";
import { BrandsRowsMotion, BrandsTitleMotion } from "./Brands.motion";

export type BrandRow = {
  /** BrandContent.slug */
  id: string;
  name: string;
  logo?: Logo;
  /** What it makes, as its catalogue says. */
  about: string;
  /** Two or three small facts: material, origin, pieces on display. */
  facts: { label: string; value: string }[];
  swatches: { name: string; src: PhotoSrc }[];
  photo?: { src: PhotoSrc; position?: string };
  /** The brand's own page. */
  href: string;
};

type Props = {
  /** May mark one *italic* word. */
  title: string;
  text: string;
  /** Name of the rail and of the list ("Brands"). */
  rail: string;
  view: string;
  brands: BrandRow[];
  closing: { title: string; text: string; cta: string; href: string };
};

/**
 * A display size at which `letters` uppercase serif capitals fit the row, capped. The capitals average
 * 0.68em, but names heavy in M and W (MADANA, SMARTWOOD) reach 0.78em, so 0.8em keeps every name inside.
 */
export const fitTitle = (letters: number, max = "8rem") => `min(${max}, calc(100cqi / ${(Math.max(letters, 6) * 0.8).toFixed(2)}))`;

/** Every brand's visual sits in the same landscape frame, photo or swatches, so the page reads evenly. */
const FRAME = "aspect-[3/2] w-[40vw] max-w-[48rem] shrink-0 overflow-hidden bg-neutral-100 max-lg:w-full max-lg:max-w-none";

const LEDE = "text-[0.9375rem] leading-[1.65] text-ink/80";

/**
 * Brands & Materials on one white surface, composed after the client's
 * reference (Stonestyle's brand list): each brand opens with its name set
 * very large in the serif, then a narrow column of small sans text (its
 * logo, what it makes, a link to its page, a few facts, its swatches as rounds)
 * beside one large photo, the sides swapping from brand to brand. The name
 * is the only display type and the text under it is small on purpose: the
 * two never share a face or a size. No rules between brands: space
 * separates them. A
 * brand with no photo of its own shows its swatches large instead. The rest
 * is on the brand's page, which the whole block opens. A slim rail on the
 * left edge (desktop) marks the brand you are at.
 */
export function BrandsList({ title, text, rail, view, brands, closing }: Props) {
  return (
    <>
      <BrandsTitleMotion className="bg-white pt-52 pb-28 text-ink max-lg:pt-40 max-md:pt-32 max-md:pb-16">
        <div className="wrapper flex flex-col items-center text-center">
          {/* the page's one display title: a single line across the page, sized to fit it */}
          <div className="w-full [container-type:inline-size]">
            <h1 style={{ fontSize: fitTitle(18, "12rem") }} className="br-title font-heading leading-[0.95] font-normal tracking-[-0.015em] whitespace-nowrap uppercase">
              <Mixed text={title} />
            </h1>
          </div>
          <p className={`br-in mt-14 max-w-[26rem] max-md:mt-8 ${LEDE}`}>{text}</p>
        </div>
      </BrandsTitleMotion>

      <BrandsRowsMotion id="brands" className="relative bg-white text-ink">
        <h2 className="sr-only">{rail}</h2>
        <ChapterRail label={rail} prefix="brand" dense items={brands.map(({ id, name }) => ({ id, name }))} />
        <div className="wrapper">
          <div className="mx-auto max-w-[80rem] lg:px-16">
            {brands.map((b, i) => {
              const tiles = b.photo ? [] : b.swatches.slice(0, 8);
              return (
                <article
                  key={b.id}
                  id={`brand-${b.id}`}
                  data-tone="light"
                  aria-labelledby={`brand-${b.id}-name`}
                  className="br-row group relative pt-24 pb-32 max-lg:pt-20 max-lg:pb-24 max-md:pt-12 max-md:pb-16"
                >
                  {/* the whole block opens the brand; the visible link below is the one assistive technology and the keyboard get */}
                  <Link href={b.href} tabIndex={-1} aria-hidden className="absolute inset-0" />
                  <div className="[container-type:inline-size]">
                    <h3
                      id={`brand-${b.id}-name`}
                      style={{ fontSize: fitTitle(b.name.length) }}
                      className="text-center font-heading leading-[0.95] font-normal tracking-[-0.01em] whitespace-nowrap uppercase"
                    >
                      {b.name}
                    </h3>
                  </div>

                  <div className={`mt-20 flex items-start justify-center gap-x-[7.5vw] gap-y-10 max-lg:mt-14 max-lg:flex-col max-md:mt-10 ${i % 2 ? "lg:flex-row-reverse" : ""}`}>
                    <div className="w-[21rem] shrink-0 max-lg:w-full max-lg:max-w-[28rem]">
                      <BrandLogo logo={b.logo} name={b.name} decorative className="[--logo:2.25rem]" />
                      <p className={`mt-8 ${LEDE}`}>{b.about}</p>
                      <p className="mt-5">
                        <Link href={b.href} className="link text-ink">
                          {view}
                          <span className="sr-only">: {b.name}</span>
                        </Link>
                      </p>
                      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 max-md:mt-8">
                        {b.facts.map((f) => (
                          <div key={f.label}>
                            <dt className="text-[0.875rem] leading-[1.4] font-semibold">{f.label}</dt>
                            <dd className="mt-1 text-[0.875rem] leading-[1.45] text-ink/75">{f.value}</dd>
                          </div>
                        ))}
                      </dl>
                      {b.photo && b.swatches.length > 0 && (
                        <ul className="mt-9 flex flex-wrap gap-2.5">
                          {b.swatches.map((sw) => (
                            <li key={photoUrl(sw.src)}>
                              <Img sizes="44px" src={sw.src} alt={sw.name} className="size-11 rounded-full bg-neutral-100 object-cover ring-1 ring-ink/10" />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {b.photo && (
                      <div className={FRAME}>
                        <Img
                          sizes="(max-width: 1023px) 92vw, 40vw"
                          src={b.photo.src}
                          alt=""
                          style={b.photo.position ? { objectPosition: b.photo.position } : undefined}
                          className="pc-img h-full w-full object-cover"
                        />
                      </div>
                    )}
                    {tiles.length > 0 && (
                      <ul className={`grid grid-cols-4 grid-rows-2 gap-2 bg-white ${FRAME}`}>
                        {tiles.map((sw) => (
                          <li key={photoUrl(sw.src)} className="min-h-0">
                            <Img sizes="(max-width: 1023px) 23vw, 10vw" src={sw.src} alt={sw.name} className="h-full w-full object-cover" />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </BrandsRowsMotion>

      <section className="bg-white pb-36 text-ink max-md:pb-24">
        <div className="wrapper">
          <div className="mx-auto flex max-w-[80rem] flex-col items-center pt-24 text-center max-md:pt-14">
            <h2 className="font-heading text-[2rem] leading-[1.15] font-light max-md:text-[1.625rem]">{closing.title}</h2>
            <p className={`mt-4 max-w-[26rem] ${LEDE}`}>{closing.text}</p>
            <a href={closing.href} target="_blank" rel="noopener noreferrer" className="link mt-8 text-ink">
              {closing.cta}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
