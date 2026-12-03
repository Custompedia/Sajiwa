import Link from "next/link";
import { SaveToggle } from "@/components/moodboard/SaveToggle";
import { Mixed } from "./About.parts";
import { ProductCard, type ProductCardData } from "./ProductCard";
import { MaterialsRelatedMotion } from "./MaterialsRelated.motion";

type Props = {
  /** May mark one *italic* word. */
  title: string;
  products: ProductCardData[];
  /** "Save the {product} to your moodboard" and its opposite, per card. */
  saveLabels: { save: string; remove: string };
  back: { href: string; label: string };
};

/**
 * "More in <material>": other pieces of the same material, then the same
 * brand, as cards that can be saved where they stand, under a centred heading
 * like the rest of the page. Three columns from 1024px; on phones a row to
 * swipe through. The way back to the catalogue sits centred under the cards.
 */
export function MaterialsRelated({ title, products, saveLabels, back }: Props) {
  const label = (s: string, name: string) => s.replace("{product}", name);
  return (
    <MaterialsRelatedMotion className="bg-cream pb-36 text-ink max-lg:pb-28 max-md:pb-20">
      <div className="wrapper">
        <div className="border-t border-taupe/30 pt-24 text-center max-md:pt-14">
          <h2 className="rl-title heading-2 font-light">
            <Mixed text={title} />
          </h2>
        </div>
        <ul className="rl-list mt-16 grid grid-cols-3 gap-x-8 gap-y-16 max-lg:grid-cols-2 max-md:-mx-5 max-md:mt-10 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:px-5 max-md:pb-2 max-md:[scrollbar-width:none]">
          {products.map((p) => (
            <ProductCard
              key={p.href}
              {...p}
              sizes="(max-width: 767px) 72vw, (max-width: 1023px) 45vw, 30vw"
              className="max-md:w-[72vw] max-md:shrink-0 max-md:snap-start max-md:scroll-ml-5"
              action={<SaveToggle slug={p.slug} labels={{ save: label(saveLabels.save, p.name), remove: label(saveLabels.remove, p.name) }} />}
            />
          ))}
        </ul>
        <div className="mt-16 text-center max-md:mt-12">
          <Link href={back.href} className="link text-terracotta">
            {back.label}
          </Link>
        </div>
      </div>
    </MaterialsRelatedMotion>
  );
}
