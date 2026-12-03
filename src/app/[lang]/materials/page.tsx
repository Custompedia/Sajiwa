import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { FAMILY_IDS, PRODUCTS, brandId } from "@/lib/products";
import { brandSwatches, catalogueLinks, type BrandCopy } from "@/lib/brands";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { FeatureSection } from "@/components/home/FeatureSection";
import { MaterialsOpening } from "@/components/page/MaterialsOpening";
import { MaterialsCatalogue } from "@/components/page/MaterialsCatalogue";
import { materialsCardData } from "@/components/page/MaterialsCard";
import { BrandsIndex } from "@/components/page/BrandsIndex";
import { BrandsClosing } from "@/components/page/BrandsClosing";

export async function generateMetadata({ params }: PageProps<"/[lang]/materials">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.materials;
  return pageMetadata({ lang, page: "materials", title: meta.title, description: meta.description });
}

/**
 * Index-matched to FAMILY_IDS, one home-page FeatureSection per family:
 * `background` a wide gallery view of the material, `card` (portrait, for the
 * section's inset parallax) a piece of it on display. No people in either.
 */
const FAMILY_PHOTOS = [
  { background: "/home/dim/stone-gallery.webp", card: "/home/showroom/products/veneer-rack.webp" },
  { background: "/home/showroom/wood-court.webp", card: "/home/showroom/products/media-wall.webp" },
  { background: "/home/showroom/products/black-framed-glass-partition.webp", card: "/home/showroom/products/astral-window.webp" },
  { background: "/home/materials/terrazzo.webp", card: "/home/showroom/products/inlaid-terrazzo.webp" },
  { background: "/home/showroom/products/water-heaters.webp", card: "/home/showroom/products/floor-taps.webp" },
  { background: "/home/showroom/products/textured-wall-finish.webp", card: "/home/materials/panels.webp" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const plural = (n: number, many: string, one: string) => (n === 1 ? one : many.replace("{n}", String(n)));

/*
 * Index-matched to brandList.items.
 * BRAND_FAMILY: the material family (FAMILY_IDS index) each brand's category
 * belongs to; Panelku (panels) and Puffin (paint) sit under walls & finishes.
 * BRAND_IMAGES: the brand's own finished project where the client supplied
 * one (Astral, Smartwood, SKAYU), its material as printed in its e-catalogue
 * (Primestone's Charcoal Gold, catalogue p. 13; the Onyx Tiger slab on
 * Titanium's Nu Vogue cover), its piece in the showroom (Daalderop, Forise
 * Living), otherwise a gallery view of its material.
 */
const BRAND_FAMILY = [2, 0, 0, 3, 1, 1, 1, 5, 1, 4, 5, 2];
const BRAND_IMAGES = [
  { src: "/home/brands/astral.webp" },
  { src: "/home/brands/primestone.webp" },
  { src: "/home/brands/titanium-rejuvenate.webp" },
  { src: "/home/materials/terrazzo.webp" },
  { src: "/home/brands/smartwood.webp" },
  { src: "/home/projects/rocher-house/1.webp" },
  { src: "/home/about/arrival-empty.webp" },
  { src: "/home/values/meeting.webp", position: "70% 50%" },
  { src: "/home/intro/louver-stair.webp" },
  { src: "/home/showroom/products/water-heaters.webp", position: "55% 40%" },
  { src: "/home/intro/lobby.webp", position: "65% 50%" },
  { src: "/home/materials/gallery/interior-door-range.webp" },
];

/**
 * Brands & Materials, one page: hero → opening and counted ledger (cream) →
 * the six material families, each a full-bleed photo chapter (the home
 * page's FeatureSection, alternating sides) whose button filters the
 * catalogue → the catalogue with its floating filter and editorial grid
 * (cream) → the brands, material by material (black, #brands) → visit /
 * e-catalogue.
 */
export default async function MaterialsPage({ params }: PageProps<"/[lang]/materials">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.materials;
  const pr = t.products;
  const b = t.brandList;
  const familyNames = t.materials.items.map((f) => f.name);

  const piecesOf = (brand: number) =>
    PRODUCTS.flatMap((product, i) =>
      product.brand === brand ? [{ name: pr.items[i].name, href: `/${lang}/materials/${product.slug}`, src: product.image, position: product.position }] : [],
    );
  const brands = (b.items as BrandCopy[]).map((item, i) => {
    const pieces = PRODUCTS.filter((product) => product.brand === i);
    const families = new Set(pieces.map((product) => product.family));
    const id = brandId(item.name);
    return {
      ...item,
      id,
      swatches: brandSwatches(id),
      catalogues: catalogueLinks(id, item.catalogues),
      family: BRAND_FAMILY[i],
      image: BRAND_IMAGES[i],
      products: piecesOf(i),
      /** The material all its pieces share, for the filter ("all" when they differ). */
      piecesFamily: families.size === 1 ? FAMILY_IDS[[...families][0]] : "all",
    };
  });
  const brandGroups = FAMILY_IDS.map((_, f) => ({ label: familyNames[f], brands: brands.filter((brand) => brand.family === f) })).filter(
    (g) => g.brands.length,
  );

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/materials/catalogue-hero.webp"
        position="30% 50%"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: "#catalogue", label: p.hero.cta }}
      />
      <MaterialsOpening
        t={p.opening}
        figures={[
          { value: FAMILY_IDS.length, label: p.opening.ledger.families },
          { value: b.items.length, label: p.opening.ledger.brands },
          { value: PRODUCTS.length, label: p.opening.ledger.pieces },
        ]}
      />
      {FAMILY_IDS.map((id, f) => {
        const pieces = PRODUCTS.filter((product) => product.family === f).length;
        const brandCount = brands.filter((brand) => brand.family === f).length;
        const counts = [plural(pieces, p.families.pieces, p.families.piecesOne), brandCount && plural(brandCount, p.families.brands, p.families.brandsOne)];
        return (
          <FeatureSection
            key={id}
            // not `id` itself: `#stone` is the catalogue's filter hash
            id={`family-${id}`}
            {...FAMILY_PHOTOS[f]}
            kicker={[pad(f + 1), ...counts.filter(Boolean)].join(" · ")}
            heading={familyNames[f]}
            description={p.families.lines[f]}
            cta={{ href: `#${id}`, label: p.families.view, arrow: "down" }}
            flip={f % 2 === 1}
          />
        );
      })}
      <MaterialsCatalogue
        id="catalogue"
        t={p.catalogue}
        families={FAMILY_IDS.map((id, f) => ({ id, label: familyNames[f] }))}
        brands={brands.filter((brand) => brand.products.length).map((brand) => ({ id: brand.id, label: brand.name, family: brand.piecesFamily }))}
        products={pr.items.map((item, i) => {
          const card = materialsCardData(t, lang, i);
          const { family, brand } = PRODUCTS[i];
          return {
            ...card,
            text: item.text,
            family: FAMILY_IDS[family],
            brand: brand === undefined ? undefined : brands[brand].id,
            search: `${item.name} ${card.meta}`,
            save: { save: pr.saveCard.replace("{product}", item.name), remove: pr.unsaveCard.replace("{product}", item.name) },
          };
        })}
      />
      <BrandsIndex
        id="brands"
        groups={brandGroups.map((g) => ({ label: g.label, brands: g.brands.map((brand) => ({ ...brand, anchor: brand.products.length === 0 })) }))}
        t={{
          kicker: b.kicker,
          heading: b.heading,
          description: b.description,
          onDisplay: b.onDisplay,
          fromCatalogue: b.fromCatalogue,
          download: b.download,
          itemCta: b.itemCta,
          itemMessage: b.itemMessage,
          ask: b.ask,
          askMessage: b.askMessage,
        }}
      />
      <BrandsClosing
        id="Visit"
        image="/home/dim/entrance.webp"
        kicker={p.closing.kicker}
        title={p.closing.title}
        text={p.closing.text}
        primary={{ href: whatsappHref(b.message), label: p.closing.cta }}
        secondary={{ href: whatsappHref(t.whatsapp.message), label: p.closing.secondary }}
      />
    </PageShell>
  );
}
