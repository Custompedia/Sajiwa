import Link from "next/link";
import { MaterialsCard, type MaterialsCardData } from "./MaterialsCard";

type Props = {
  title: string;
  products: MaterialsCardData[];
  back: { href: string; label: string };
};

/**
 * "More in <material>": the other pieces of the same family, in the catalogue
 * card. Three columns from 1024px; on phones a row of two and a bit to swipe
 * through, so the way back to the catalogue stays close.
 */
export function MaterialsRelated({ title, products, back }: Props) {
  const backLink = (className: string) => (
    <Link href={back.href} className={`link shrink-0 text-terracotta ${className}`}>
      {back.label}
    </Link>
  );
  return (
    <section className="bg-cream-dark py-32 text-ink max-lg:py-24 max-md:py-20">
      <div className="wrapper">
        <div className="flex items-end justify-between gap-10">
          <h2 className="heading-2">{title}</h2>
          {backLink("pb-2 max-md:hidden")}
        </div>
        <ul className="mt-16 grid grid-cols-3 gap-x-8 gap-y-14 max-lg:grid-cols-2 max-md:-mx-5 max-md:mt-10 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-3 max-md:overflow-x-auto max-md:px-5 max-md:pb-2 max-md:[scrollbar-width:none]">
          {products.map((p) => (
            <MaterialsCard
              key={p.href}
              {...p}
              sizes="(max-width: 767px) 42vw, (max-width: 1023px) 45vw, 30vw"
              className="max-md:w-[42vw] max-md:shrink-0 max-md:snap-start max-md:scroll-ml-5"
            />
          ))}
        </ul>
        {backLink("mt-12 inline-block md:hidden")}
      </div>
    </section>
  );
}
