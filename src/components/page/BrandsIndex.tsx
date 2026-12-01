import { whatsappHref } from "@/lib/contact";
import { Img } from "@/components/ui/Img";
import { BrandsIndexMotion } from "./BrandsIndex.motion";

type Brand = { name: string; category: string; image: string };

type Props = {
  id: string;
  brands: Brand[];
  t: {
    itemCta: string;
    /** WhatsApp message; `{brand}` is replaced with the brand's name. */
    itemMessage: string;
  };
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The brand index as the reference's unit grid (belgradearbor.rs/residences):
 * every brand on show at once, each with its own photo, a large serif name,
 * its material and an e-catalogue request. Three columns on desktop, two on
 * tablets, one on phones; cards rise in row by row.
 */
export function BrandsIndex({ id, brands, t }: Props) {
  return (
    <BrandsIndexMotion id={id} className="relative bg-cream pb-40 text-ink max-md:pb-24">
      <ul className="wrapper grid grid-cols-3 gap-x-8 gap-y-20 max-lg:grid-cols-2 max-lg:gap-y-14 max-md:grid-cols-1 max-md:gap-y-12">
        {brands.map((b, i) => (
          <li key={b.name} className="bi-card group">
            <div className="bi-photo relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-cream-dark max-md:aspect-[4/3]">
              <Img
                sizes="(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 30vw"
                src={b.image}
                alt={`${b.name}: ${b.category}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.04]"
              />
            </div>
            <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-taupe/30 pb-4">
              <h3 className="font-heading text-[clamp(1.75rem,2.2vw,2.25rem)] leading-[1.1] transition-colors duration-500 group-hover:text-terracotta group-hover:italic">
                {b.name}
              </h3>
              <span className="small shrink-0 text-taupe tabular-nums">{pad(i + 1)}</span>
            </div>
            <div className="mt-4 flex items-start justify-between gap-6">
              <p className="small uppercase text-taupe-dark">{b.category}</p>
              <a
                href={whatsappHref(t.itemMessage.replace("{brand}", b.name))}
                target="_blank"
                rel="noopener noreferrer"
                className="link shrink-0 text-terracotta"
              >
                <span className="sr-only">{b.name}: </span>
                {t.itemCta}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </BrandsIndexMotion>
  );
}
