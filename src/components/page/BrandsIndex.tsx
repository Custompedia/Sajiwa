import Link from "next/link";
import { whatsappHref } from "@/lib/contact";
import { Img } from "@/components/ui/Img";
import { Kicker, Mixed } from "./About.parts";
import { BrandsIndexMotion } from "./BrandsIndex.motion";

type Photo = { src: string; position?: string };

type Brand = {
  /** Lower-case, hyphenated name ("forise-living"). */
  id: string;
  name: string;
  category: string;
  image: Photo;
  /** This brand's pieces in the catalogue; may be empty. */
  products: ({ name: string; href: string } & Photo)[];
  /**
   * Carry `id` as the row's anchor (#primestone). Off for brands with pieces:
   * their hash belongs to the catalogue, where it filters to those pieces.
   */
  anchor: boolean;
};

type Props = {
  id: string;
  /** Brands grouped by material, in page order. */
  groups: { label: string; brands: Brand[] }[];
  t: {
    kicker: string;
    heading: string;
    description: string;
    onDisplay: string;
    itemCta: string;
    /** WhatsApp message; `{brand}` is replaced with the brand's name. */
    itemMessage: string;
  };
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The brands on black, told material by material. On desktop a sticky frame
 * on the left holds the photo of the brand being read: as each row passes
 * the middle of the screen (or is hovered or focused) its name comes to full
 * cream and its photo slides up into the frame over the last one, so
 * twelve brands read one at a time instead of as a wall. Each row: number,
 * the name set large, its category, its pieces on display as linked
 * thumbnails, and the e-catalogue request.
 * Phones and tablets show each brand's photo in its row instead.
 */
export function BrandsIndex({ id, groups, t }: Props) {
  const all = groups.flatMap((g) => g.brands);
  const number = new Map(all.map((b, i) => [b.id, i]));
  return (
    <BrandsIndexMotion id={id} className="relative bg-charcoal py-40 text-cream max-lg:py-28 max-md:py-20">
      <div className="wrapper">
        <div className="flex items-end justify-between gap-16 max-lg:flex-col max-lg:items-start max-lg:gap-10">
          <div className="w-[56%] max-lg:w-full">
            <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
            <h2 className="bi-title heading-1 mt-8">
              <Mixed text={t.heading} />
            </h2>
          </div>
          <p className="bi-statement w-[34%] pb-2 font-heading text-[length:clamp(1.375rem,1.8vw,1.75rem)] leading-[1.35] font-light max-lg:w-full max-lg:max-w-[36rem]">
            {t.description}
          </p>
        </div>

        <div className="mt-28 flex items-start justify-between gap-16 max-lg:mt-14">
          <div aria-hidden className="bi-stage sticky top-[max(7rem,calc(50svh-min(20rem,34svh)))] w-[38%] max-lg:hidden">
            <div className="relative aspect-[4/5] max-h-[68svh] overflow-hidden rounded-[1.25rem] bg-cream/5">
              {all.map((b, i) => (
                <Img
                  key={b.id}
                  data-i={i}
                  data-on={i === 0 ? "" : undefined}
                  // most are landscape photos in a portrait frame: about 1.9x the frame's width
                  sizes="60vw"
                  src={b.image.src}
                  alt=""
                  style={b.image.position ? { objectPosition: b.image.position } : undefined}
                  className="bi-img absolute inset-0 h-full w-full translate-y-[5%] scale-[1.08] object-cover opacity-0 transition-[opacity,scale,translate] duration-1000 ease-(--ease-sajiwa) data-[on]:z-1 data-[on]:translate-y-0 data-[on]:scale-100 data-[on]:opacity-100"
                />
              ))}
            </div>
            <div className="relative mt-5 h-5">
              {all.map((b, i) => (
                <p
                  key={b.id}
                  data-i={i}
                  data-on={i === 0 ? "" : undefined}
                  className="bi-cap small absolute inset-0 flex justify-between gap-6 uppercase text-taupe opacity-0 transition-opacity duration-700 data-[on]:opacity-100"
                >
                  <span className="truncate">{b.name}</span>
                  <span className="tabular-nums">
                    {pad(i + 1)} / {pad(all.length)}
                  </span>
                </p>
              ))}
            </div>
          </div>

          <div className="w-[54%] max-lg:w-full">
            {groups.map((g) => (
              <div key={g.label} className="[&+&]:mt-24 max-md:[&+&]:mt-16">
                <h3 className="bi-group kicker flex items-baseline justify-between gap-6 border-b border-cream/15 pb-5 text-terracotta-light">
                  {g.label}
                  <span className="text-taupe tabular-nums">{pad(g.brands.length)}</span>
                </h3>
                <ol>
                  {g.brands.map((b) => {
                    const i = number.get(b.id)!;
                    return (
                      <li
                        key={b.id}
                        id={b.anchor ? b.id : undefined}
                        data-i={i}
                        data-on={i === 0 ? "" : undefined}
                        className="bi-row group scroll-mt-28 border-b border-cream/15 py-10 max-md:py-8"
                      >
                        <div className="mb-7 aspect-[3/2] overflow-hidden rounded-2xl bg-cream/5 lg:hidden">
                          <Img
                            sizes="(max-width: 1023px) 92vw, 1px"
                            src={b.image.src}
                            alt=""
                            style={b.image.position ? { objectPosition: b.image.position } : undefined}
                            className="bi-photo h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex items-baseline gap-6 max-md:gap-4">
                          <span className="small w-7 shrink-0 text-taupe tabular-nums">{pad(i + 1)}</span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
                              <h4 className="bi-name heading-2 font-light transition-colors duration-700 ease-(--ease-sajiwa) lg:text-cream/45 lg:group-data-[on]:text-cream">
                                {b.name}
                              </h4>
                              <p className="bi-fade small uppercase text-taupe">{b.category}</p>
                            </div>
                            {b.products.length > 0 && (
                              <div className="bi-fade mt-7">
                                <p className="small uppercase text-taupe">{t.onDisplay}</p>
                                <ul className="mt-3 flex flex-wrap gap-2.5">
                                  {b.products.map((p) => (
                                    <li key={p.href}>
                                      <Link
                                        href={p.href}
                                        className="group/piece flex items-center gap-3 rounded-full border border-cream/20 py-1 pr-5 pl-1 transition-colors duration-500 hover:border-cream/60 focus-visible:outline-cream"
                                      >
                                        <span className="size-10 shrink-0 overflow-hidden rounded-full bg-cream/5">
                                          <Img
                                            sizes="40px"
                                            src={p.src}
                                            alt=""
                                            style={p.position ? { objectPosition: p.position } : undefined}
                                            className="h-full w-full object-cover"
                                          />
                                        </span>
                                        <span className="small text-cream/80 transition-colors group-hover/piece:text-cream">{p.name}</span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            <a
                              href={whatsappHref(t.itemMessage.replace("{brand}", b.name))}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bi-fade link mt-7 inline-block text-terracotta-light"
                            >
                              <span className="sr-only">{b.name}: </span>
                              {t.itemCta}
                            </a>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BrandsIndexMotion>
  );
}
