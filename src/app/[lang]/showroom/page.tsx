import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { BigStatement } from "@/components/page/BigStatement";
import { ShowroomProducts } from "@/components/page/ShowroomProducts";

/** Filter ids, index-matched to materials.items (stone, wood, aluminium, tiles & terrazzo, bath & water). */
const FAMILIES = ["stone", "wood", "aluminium", "terrazzo", "water"];

/*
 * Index-matched to pages.showroom.products.items. Photos of the pieces in the
 * showroom (Drive "Showroom Sajiwa"). `brand` is an index into brandList.items,
 * set only where the photo shows the brand's label (Astral, Forise, Daalderop)
 * or the brand is the only one listed for that material (Madana: terrazzo).
 */
const PRODUCTS: { image: string; family: number; brand?: number; position?: string }[] = [
  { image: "/home/showroom/products/slate-slab.webp", family: 0 },
  { image: "/home/showroom/products/wave-slab.webp", family: 0 },
  { image: "/home/showroom/products/marble-table.webp", family: 0 },
  { image: "/home/showroom/products/veneer-rack.webp", family: 0 },
  { image: "/home/showroom/products/black-gold-wall.webp", family: 0, position: "50% 30%" },
  { image: "/home/showroom/products/marble-shelf.webp", family: 0, position: "50% 35%" },
  { image: "/home/showroom/products/perforated-panel.webp", family: 1 },
  { image: "/home/showroom/products/media-wall.webp", family: 1, position: "50% 35%" },
  { image: "/home/showroom/products/oak-doors.webp", family: 1 },
  { image: "/home/showroom/products/astral-window.webp", family: 2, brand: 0 },
  { image: "/home/showroom/products/forise-doors.webp", family: 2, brand: 11, position: "50% 60%" },
  { image: "/home/showroom/products/glass-partition.webp", family: 2 },
  { image: "/home/showroom/products/terrazzo-floor.webp", family: 3, brand: 3 },
  { image: "/home/showroom/products/inlaid-terrazzo.webp", family: 3, brand: 3, position: "50% 70%" },
  { image: "/home/showroom/products/water-heaters.webp", family: 4, brand: 9, position: "50% 30%" },
  { image: "/home/showroom/products/floor-taps.webp", family: 4, position: "50% 60%" },
];

export async function generateMetadata({ params }: PageProps<"/[lang]/showroom">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.showroom;
  return pageMetadata({ lang, page: "showroom", title: meta.title, description: meta.description });
}

/** Showroom: hero → what is on display (statement + filterable product grid) → book a visit. */
export default async function ShowroomPage({ params }: PageProps<"/[lang]/showroom">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.showroom;
  const families = t.materials.items;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/dim/atrium-stairs.webp"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: whatsappHref(t.whatsapp.message), label: t.whatsapp.label, external: true }}
      />
      <BigStatement
        id="OnDisplay"
        kicker={p.intro.kicker}
        title={p.intro.title}
        text={p.intro.text}
        link={{ href: whatsappHref(p.intro.message), label: p.intro.cta, external: true }}
      />
      <ShowroomProducts
        id="Products"
        filters={[{ id: "all", label: p.products.all }, ...families.map((f, i) => ({ id: FAMILIES[i], label: f.name }))]}
        products={p.products.items.map((item, i) => {
          const { image, family, brand, position } = PRODUCTS[i];
          const material = families[family].name;
          return {
            ...item,
            image,
            position,
            category: FAMILIES[family],
            meta: brand === undefined ? material : `${material} · ${t.brandList.items[brand].name}`,
          };
        })}
        t={p.products}
      />
      <BigStatement
        id="Visit"
        tone="taupe"
        kicker={p.closing.kicker}
        title={p.closing.title}
        text={p.closing.text}
        link={{ href: whatsappHref(t.whatsapp.message), label: t.whatsapp.label, external: true }}
      />
    </PageShell>
  );
}
