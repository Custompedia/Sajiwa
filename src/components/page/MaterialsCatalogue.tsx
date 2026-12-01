import { MaterialsCard, type MaterialsCardData } from "./MaterialsCard";
import { MaterialsCatalogueFilter } from "./MaterialsCatalogueFilter";

type Product = MaterialsCardData & {
  /** Filter id this product belongs to. */
  category: string;
  text: string;
  ask: { href: string; label: string };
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
  };
};

/**
 * Every piece on display, as the reference's unit grid with its filter column
 * (belgradearbor.rs/residences). Cards render here on the server; the filter
 * only toggles them.
 */
export function MaterialsCatalogue({ id, products, filters, t }: Props) {
  return (
    <MaterialsCatalogueFilter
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
      {products.map((p) => (
        <MaterialsCard key={p.href} {...p} className="mc-card" sizes="(max-width: 767px) 46vw, (max-width: 1279px) 45vw, 30vw" />
      ))}
    </MaterialsCatalogueFilter>
  );
}
