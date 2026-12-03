import type { Dictionary } from "@/i18n/dictionaries";
import { MaterialsCard, type MaterialsCardData } from "./MaterialsCard";
import { MaterialsCatalogueFilter } from "./MaterialsCatalogueFilter";
import { Kicker, Mixed } from "./About.parts";

type Product = MaterialsCardData & {
  text: string;
  family: string;
  brand?: string;
  /** Name, brand and material, matched by the search box. */
  search: string;
  save: { save: string; remove: string };
};

type Props = {
  id: string;
  t: Dictionary["pages"]["materials"]["catalogue"];
  families: { id: string; label: string }[];
  /** Brands with pieces in the catalogue; `family` is the material all their pieces share ("all" when mixed). */
  brands: { id: string; label: string; family: string }[];
  products: Product[];
};

/*
 * The grid's ten-card rhythm on 12 columns (1024px and up): a large card
 * with its description beside a smaller one resting on the same baseline, a
 * row of three with the middle one dropped, then the pair mirrored and the
 * row of three again. MaterialsCatalogueFilter renumbers the slots after
 * every filter, so the rhythm holds for any set. Below 1024px: two columns,
 * the right one dropped.
 */
const SLOTS = [
  "lg:data-[slot=0]:col-[1/span_6]",
  "lg:data-[slot=1]:col-[9/span_4] lg:data-[slot=1]:self-end",
  "lg:data-[slot=2]:col-[1/span_4]",
  "lg:data-[slot=3]:col-[5/span_4] lg:data-[slot=3]:mt-32",
  "lg:data-[slot=4]:col-[9/span_4]",
  "lg:data-[slot=5]:col-[1/span_4] lg:data-[slot=5]:self-end",
  "lg:data-[slot=6]:col-[7/span_6]",
  "lg:data-[slot=7]:col-[1/span_4]",
  "lg:data-[slot=8]:col-[5/span_4] lg:data-[slot=8]:mt-32",
  "lg:data-[slot=9]:col-[9/span_4]",
  "max-lg:data-[odd]:mt-16 max-md:data-[odd]:mt-10",
].join(" ");

/**
 * Every piece on display, on cream: the chapter heading and search, a sticky
 * filter bar (material and brand), then the editorial grid. Cards render here
 * on the server; the filter only reorders and hides them.
 */
export function MaterialsCatalogue({ id, t, families, brands, products }: Props) {
  const count = (key: "family" | "brand", value: string) => products.filter((p) => p[key] === value).length;
  return (
    <MaterialsCatalogueFilter
      id={id}
      t={t}
      total={products.length}
      families={[{ id: "all", label: t.all, count: products.length }, ...families.map((f) => ({ ...f, count: count("family", f.id) }))]}
      brands={brands.map((b) => ({ ...b, count: count("brand", b.id) }))}
      header={
        <>
          <Kicker className="text-terracotta">{t.kicker}</Kicker>
          <h2 className="ct-title heading-1 mt-8">
            <Mixed text={t.title} />
          </h2>
        </>
      }
      text={t.text}
    >
      {products.map(({ text, family, brand, search, save, ...card }, i) => (
        <MaterialsCard
          key={card.href}
          {...card}
          text={text}
          save={save}
          filter={{ family, brand, search, slot: i % 10 }}
          className={SLOTS}
          sizes="(max-width: 1023px) 46vw, 40vw"
        />
      ))}
    </MaterialsCatalogueFilter>
  );
}
