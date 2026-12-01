import { whatsappHref } from "@/lib/contact";
import { Img } from "@/components/ui/Img";
import { ShowroomProductsFilter } from "./ShowroomProductsFilter";

type Product = {
  name: string;
  /** Filter id this product belongs to. */
  category: string;
  /** Small caps line under the name: material, and the brand when it is known. */
  meta: string;
  text: string;
  alt: string;
  image: string;
  /** object-position for the 4:3 phone crop; the 4:5 desktop crop shows the whole photo. */
  position?: string;
};

type Props = {
  id: string;
  products: Product[];
  /** The first filter shows every product; the others match `Product.category`. */
  filters: { id: string; label: string }[];
  t: {
    title: string;
    filterLabel: string;
    /** `{n}` is replaced with the number of products shown. */
    count: string;
    countOne: string;
    cta: string;
    /** WhatsApp message; `{product}` is replaced with the product's name. */
    message: string;
  };
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * What is on display in the showroom, as the reference's unit grid with its
 * filter column (belgradearbor.rs/residences): filters on the left, product
 * cards on the right. Cards use the Brands page card (rounded photo, large
 * serif name, thin rule, small caps meta, accent link) so both pages read as
 * one catalogue. Cards render here on the server; the filter only toggles them.
 */
export function ShowroomProducts({ id, products, filters, t }: Props) {
  return (
    <ShowroomProductsFilter
      id={id}
      title={t.title}
      filterLabel={t.filterLabel}
      count={t.count}
      countOne={t.countOne}
      filters={filters.map((f, i) => ({
        ...f,
        count: i === 0 ? products.length : products.filter((p) => p.category === f.id).length,
      }))}
    >
      {products.map((p, i) => (
        <li key={p.name} data-category={p.category} className="sp-card group flex flex-col">
          <div className="sp-photo relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-cream-dark max-md:aspect-[4/3]">
            <Img
              sizes="(max-width: 767px) 90vw, (max-width: 1279px) 45vw, 30vw"
              src={p.image}
              alt={p.alt}
              loading="lazy"
              style={p.position ? { objectPosition: p.position } : undefined}
              className="h-full w-full object-cover transition-transform duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.04]"
            />
          </div>
          <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-taupe/30 pb-4">
            <h3 className="font-heading text-[clamp(1.75rem,2.2vw,2.25rem)] leading-[1.1] transition-colors duration-500 group-hover:text-terracotta group-hover:italic">
              {p.name}
            </h3>
            <span className="small shrink-0 text-taupe tabular-nums">{pad(i + 1)}</span>
          </div>
          <p className="small mt-4 uppercase text-taupe-dark">{p.meta}</p>
          <p className="paragraph mt-3 text-ink/75">{p.text}</p>
          <div className="mt-auto pt-6">
            <a
              href={whatsappHref(t.message.replace("{product}", p.name))}
              target="_blank"
              rel="noopener noreferrer"
              className="link inline-block text-terracotta"
            >
              <span className="sr-only">{p.name}: </span>
              {t.cta}
            </a>
          </div>
        </li>
      ))}
    </ShowroomProductsFilter>
  );
}
