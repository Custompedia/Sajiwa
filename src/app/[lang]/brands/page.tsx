import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { FAMILY_IDS } from "@/lib/products";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { BigStatement } from "@/components/page/BigStatement";
import { ChapterStack } from "@/components/page/ChapterStack";
import { BrandsIndex } from "@/components/page/BrandsIndex";
import { BrandsClosing } from "@/components/page/BrandsClosing";

export async function generateMetadata({ params }: PageProps<"/[lang]/brands">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.brands;
  return pageMetadata({ lang, page: "brands", title: meta.title, description: meta.description });
}

/*
 * Index-matched to brandList.items. `family` is the brand's index in
 * materials.items (stone, wood, aluminium, tiles, water); Puffin (paint) has none.
 * Photos from the brand's own finished projects where the client supplied them
 * (Astral, Primestone, Smartwood, SKAYU); the others show their material category.
 */
const BRANDS: { image: string; family: number | null }[] = [
  { image: "/home/brands/astral.webp", family: 2 },
  { image: "/home/projects/concierge.webp", family: 0 },
  { image: "/home/intro/sign.webp", family: 0 },
  { image: "/home/materials/terrazzo.webp", family: 3 },
  { image: "/home/brands/smartwood.webp", family: 1 },
  { image: "/home/projects/rocher.webp", family: 1 },
  { image: "/home/showroom/corridor.webp", family: 1 },
  { image: "/home/values/meeting.webp", family: 1 },
  { image: "/home/intro/louver-stair.webp", family: 1 },
  { image: "/home/materials/faucet.webp", family: 4 },
  { image: "/home/intro/lobby.webp", family: null },
  { image: "/home/dim/meeting-room.webp", family: 2 },
];

/** Index-matched to materials.items. */
const MATERIAL_IMAGES = [
  "/home/dim/stone-gallery.webp",
  "/home/brands/wood.webp",
  "/home/brands/aluminium.webp",
  "/home/materials/terrazzo-wall.webp",
  "/home/projects/padma.webp",
];

/** Brands & Materials: statement → brand index → one chapter per material → visit / e-catalogue. */
export default async function BrandsPage({ params }: PageProps<"/[lang]/brands">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.brands;
  const b = t.brandList;
  const m = t.materials;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/dim/material-library.webp"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: "#catalogue", label: p.hero.cta }}
      />
      <BigStatement
        id="Curation"
        kicker={b.kicker}
        title={b.heading}
        text={b.description}
        link={{ href: whatsappHref(b.message), label: b.cta, external: true }}
      />
      <BrandsIndex
        id="Brands"
        brands={b.items.map((item, i) => ({ ...item, image: BRANDS[i].image }))}
        t={{ itemCta: b.itemCta, itemMessage: b.itemMessage }}
      />
      <ChapterStack
        id="Materials"
        kicker={m.kicker}
        tone="charcoal"
        chapters={m.items.map((item, i) => ({
          title: item.name,
          tag: b.items.filter((_, k) => BRANDS[k].family === i).map((brand) => brand.name).join(" · "),
          text: item.text,
          image: MATERIAL_IMAGES[i],
          link: { href: `/${lang}/materials#${FAMILY_IDS[i]}`, label: t.pages.materials.familyLink },
        }))}
      />
      <BrandsClosing
        id="catalogue"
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
