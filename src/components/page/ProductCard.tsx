import Link from "next/link";
import type { ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { PRODUCTS } from "@/lib/products";

export type ProductCardData = {
  href: string;
  slug: string;
  /** Position in PRODUCTS, 1-based; shown as "03". */
  number: number;
  name: string;
  /** Small caps line under the name: material, and the brand when it is known. */
  meta: string;
  image: string;
  alt: string;
  /** object-position for crops that cut the 4:5 photo. */
  position?: string;
};

/** "Astral · Aluminium", or just the material when the brand is not known. */
const productMeta = (t: Dictionary, index: number) => {
  const { family, brand } = PRODUCTS[index];
  const material = t.materials.items[family].name;
  return brand === undefined ? material : `${t.brandList.items[brand].name} · ${material}`;
};

/** Card data for the product at `index` in PRODUCTS. */
export function productCardData(t: Dictionary, lang: string, index: number): ProductCardData {
  const { slug, image, position } = PRODUCTS[index];
  const { name, alt } = t.products.items[index];
  return { href: `/${lang}/materials/${slug}`, slug, number: index + 1, name, meta: productMeta(t, index), image, alt, position };
}

type Props = ProductCardData & {
  sizes: string;
  /** Control over the photo's top-right corner: the save toggle, or remove on the moodboard. */
  action?: ReactNode;
  className?: string;
  /** Heading level of the name: h2 where the card sits right under the page's h1 (the moodboard). */
  heading?: "h2" | "h3";
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A piece as a card on the product page ("More in …"), its brand's page and
 * the moodboard:
 * square photo frame, serif name, thin rule, small caps material and brand.
 * On hover the photo lifts inside its frame (it rests slightly enlarged, so
 * the rise never shows an edge) and the name turns italic. `.pc-img` is the
 * element the reveal settles; the hover moves its wrapper, so the two never
 * fight over one transform.
 */
export function ProductCard({ href, number, name, meta, image, alt, position, sizes, action, className = "", heading: Heading = "h3" }: Props) {
  return (
    <li className={`pc group relative flex flex-col ${className}`}>
      <div className="relative z-1 aspect-[4/5] overflow-hidden bg-neutral-100">
        {/* same target as the name, so it stays out of the tab order and the accessibility tree */}
        <Link href={href} tabIndex={-1} aria-hidden className="block h-full">
          <span className="block h-full scale-[1.08] transition-transform duration-1000 ease-(--ease-sajiwa) group-hover:-translate-y-[3%]">
            <Img
              sizes={sizes}
              src={image}
              alt={alt}
              style={position ? { objectPosition: position } : undefined}
              className="pc-img h-full w-full object-cover"
            />
          </span>
        </Link>
        <span aria-hidden className="small pointer-events-none absolute bottom-3 left-3 rounded-full bg-charcoal/45 px-3 py-1 text-white tabular-nums backdrop-blur-md">
          {pad(number)}
        </span>
        {action && <div className="absolute top-3 right-3">{action}</div>}
      </div>
      <div className="mt-5 flex items-end justify-between gap-4 border-b border-neutral-400/30 pb-4 max-md:mt-4 max-md:pb-3">
        <Heading className="font-heading text-[clamp(1.5rem,2vw,2rem)] leading-[1.1] font-light group-hover:italic max-md:text-[1.375rem]">
          {/* stretched over the card, so the caption is a link too (the photo above has its own) */}
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
            {name}
          </Link>
        </Heading>
        <svg
          viewBox="0 0 25 10"
          fill="none"
          aria-hidden
          className="mb-2 w-6 shrink-0 -translate-x-2 text-ink opacity-0 transition-[opacity,transform] duration-500 ease-(--ease-sajiwa) group-hover:translate-x-0 group-hover:opacity-100 max-md:hidden"
        >
          <path d="M0.5 5H24.5M19.5 0.5L24.5 5L19.5 9.5" stroke="currentColor" strokeLinecap="round" />
        </svg>
      </div>
      <p className="small mt-3 uppercase text-neutral-600 max-md:text-[0.6875rem] max-md:leading-snug">{meta}</p>
    </li>
  );
}
