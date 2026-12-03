import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { SaveToggle } from "@/components/moodboard/SaveToggle";
import { PRODUCTS } from "@/lib/products";

export type MaterialsCardData = {
  href: string;
  slug: string;
  /** Position in the full catalogue, 1-based; shown as "03". */
  number: number;
  name: string;
  /** Small caps line over the name: material, and the brand when it is known. */
  meta: string;
  image: string;
  alt: string;
  /** object-position for crops that cut the 4:5 photo (the product page's square phone crop). */
  position?: string;
};

type Props = MaterialsCardData & {
  sizes: string;
  className?: string;
  /** Description, shown only where the catalogue gives the card a large slot. */
  text?: string;
  /** Moodboard toggle labels, already filled in with the piece's name. */
  save?: { save: string; remove: string };
  /**
   * Read by MaterialsCatalogueFilter: the piece's material and brand ids, its
   * search text, and its starting place in the grid's ten-card rhythm.
   */
  filter?: { family: string; brand?: string; search: string; slot: number };
};

const pad = (n: number) => String(n).padStart(2, "0");

/** "Astral · Aluminium", or just the material when the brand is not known. */
export const productMeta = (t: Dictionary, index: number) => {
  const { family, brand } = PRODUCTS[index];
  const material = t.materials.items[family].name;
  return brand === undefined ? material : `${t.brandList.items[brand].name} · ${material}`;
};

/** Card data for the product at `index` in PRODUCTS. */
export function materialsCardData(t: Dictionary, lang: string, index: number): MaterialsCardData {
  const { slug, image, position } = PRODUCTS[index];
  const { name, alt } = t.products.items[index];
  return { href: `/${lang}/materials/${slug}`, slug, number: index + 1, name, meta: productMeta(t, index), image, alt, position };
}

/**
 * One piece: a rounded 4:5 frame, small caps material and brand over a serif
 * name. On hover the frame's bottom edge draws in while the photo lifts inside
 * it (after Dinesen's tiles), and the name turns terracotta. The photo rests
 * slightly enlarged so the lift never shows an edge. In the catalogue a
 * `data-slot` set by the filter decides the card's place in the editorial
 * grid; the large slots turn square and also show the description.
 */
export function MaterialsCard({ href, slug, number, name, meta, image, alt, position, sizes, className = "", text, save, filter }: Props) {
  return (
    <li
      data-family={filter?.family}
      data-brand={filter?.brand}
      data-search={filter?.search}
      data-slot={filter?.slot}
      data-odd={filter && filter.slot % 2 ? "" : undefined}
      className={`mc-card group relative flex flex-col ${className}`}
    >
      <div className="relative z-1 aspect-[4/5] overflow-hidden bg-cream-dark lg:group-data-[slot=0]:aspect-square lg:group-data-[slot=6]:aspect-square transition-[clip-path] duration-700 ease-(--ease-sajiwa) [clip-path:inset(0_0_0_0_round_1.25rem)] group-hover:[clip-path:inset(0_0_0.75rem_0_round_1.25rem)] max-md:[clip-path:inset(0_0_0_0_round_1rem)]">
        {/* same target as the name, so it stays out of the tab order and the accessibility tree */}
        <Link href={href} tabIndex={-1} aria-hidden className="block h-full overflow-hidden">
          <span className="block h-full scale-[1.06] transition-transform duration-700 ease-(--ease-sajiwa) group-hover:-translate-y-2">
            <Img
              sizes={sizes}
              src={image}
              alt={alt}
              style={position ? { objectPosition: position } : undefined}
              className="mc-img h-full w-full object-cover"
            />
          </span>
        </Link>
        {save && (
          <div className="absolute top-3 right-3 max-md:top-2 max-md:right-2">
            <SaveToggle slug={slug} labels={save} />
          </div>
        )}
      </div>
      <div className="mc-cap mt-5 max-md:mt-3">
        <p className="small flex items-baseline justify-between gap-4 uppercase text-taupe-dark max-md:text-[0.6875rem] max-md:leading-snug">
          <span>{meta}</span>
          <span className="tabular-nums max-md:hidden">{pad(number)}</span>
        </p>
        <h3 className="mt-2 font-heading text-[clamp(1.5rem,2vw,2rem)] leading-[1.1] font-light transition-colors duration-500 group-hover:text-terracotta max-md:mt-1.5 max-md:text-[1.25rem] lg:group-data-[slot=0]:text-[clamp(2rem,3vw,3rem)] lg:group-data-[slot=6]:text-[clamp(2rem,3vw,3rem)]">
          {/* stretched over the card, so the caption is a link too (the photo above has its own) */}
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta">
            {name}
          </Link>
        </h3>
        {text && (
          <p className="paragraph mt-4 hidden max-w-[30rem] text-ink/70 lg:group-data-[slot=0]:block lg:group-data-[slot=6]:block">{text}</p>
        )}
      </div>
    </li>
  );
}
