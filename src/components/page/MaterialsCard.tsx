import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { PRODUCTS } from "@/lib/products";

export type MaterialsCardData = {
  href: string;
  /** Position in the full catalogue, 1-based; shown as "03". */
  number: number;
  name: string;
  /** Small caps line under the name: material, and the brand when it is known. */
  meta: string;
  image: string;
  alt: string;
  /** object-position for crops that cut the 4:5 photo (the product page's square phone crop). */
  position?: string;
};

type Props = MaterialsCardData & {
  text?: string;
  /** Secondary WhatsApp link under the card. */
  ask?: { href: string; label: string };
  sizes: string;
  className?: string;
  /** Filter id, read by MaterialsCatalogueFilter through `data-category`. */
  category?: string;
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
  return { href: `/${lang}/materials/${slug}`, number: index + 1, name, meta: productMeta(t, index), image, alt, position };
}

/**
 * One piece in the catalogue, in the Brands page card style (rounded photo,
 * large serif name, thin rule, small caps meta). On phones it shrinks to
 * photo, name and meta so two fit side by side. Photo and name both open the
 * product page; the WhatsApp link is the secondary action.
 */
export function MaterialsCard({ href, number, name, meta, image, alt, position, text, ask, sizes, className = "", category }: Props) {
  return (
    <li data-category={category} className={`group flex flex-col ${className}`}>
      <div className="mc-photo relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-cream-dark max-md:rounded-2xl">
        {/* same target as the name, so it stays out of the tab order and the accessibility tree */}
        <Link href={href} tabIndex={-1} aria-hidden className="block h-full">
          <Img
            sizes={sizes}
            src={image}
            alt={alt}
            loading="lazy"
            style={position ? { objectPosition: position } : undefined}
            className="h-full w-full object-cover transition-transform duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.04]"
          />
        </Link>
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-taupe/30 pb-4 max-md:mt-3 max-md:pb-2.5">
        <h3 className="font-heading text-[clamp(1.75rem,2.2vw,2.25rem)] leading-[1.1] transition-colors duration-500 group-hover:text-terracotta group-hover:italic max-md:flex max-md:min-h-[2.3em] max-md:items-end max-md:text-[1.25rem] max-md:leading-[1.15]">
          <Link href={href} className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta">
            {name}
          </Link>
        </h3>
        <span className="small shrink-0 text-taupe tabular-nums max-md:hidden">{pad(number)}</span>
      </div>
      <p className="small mt-4 uppercase text-taupe-dark max-md:mt-2.5 max-md:text-[0.6875rem] max-md:leading-snug">{meta}</p>
      {text && <p className="paragraph mt-3 text-ink/75 max-md:hidden">{text}</p>}
      {ask && (
        <div className="mt-auto pt-6 max-md:hidden">
          <a href={ask.href} target="_blank" rel="noopener noreferrer" className="link inline-block text-taupe-dark hover:text-terracotta">
            <span className="sr-only">{name}: </span>
            {ask.label}
          </a>
        </div>
      )}
    </li>
  );
}
