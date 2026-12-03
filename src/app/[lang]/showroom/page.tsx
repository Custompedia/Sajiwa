import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { MAPS_URL, whatsappHref } from "@/lib/contact";
import { PRODUCTS, productIndex } from "@/lib/products";
import { productMeta } from "@/components/page/MaterialsCard";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { ShowroomOpening } from "@/components/page/ShowroomOpening";
import { ShowroomRooms, type RoomLayout } from "@/components/page/ShowroomRooms";
import { ShowroomVisit } from "@/components/page/ShowroomVisit";

/*
 * The rooms in walking order, index-matched to pages.showroom.rooms.items
 * (photo i ↔ alts[i]). The first photo opens the room full-bleed; the rest
 * fill its layout. No people in any of them, reflections included.
 * `products` lists only pieces a photo proves are in that room: the room's
 * own photos (here or the product's gallery) show the piece, or the
 * product's cover was taken in the room. Slugs are product pages,
 * /<lang>/materials/<slug>.
 */
const ROOMS: { id: string; layout: RoomLayout; photos: [string, string?][]; products: string[] }[] = [
  {
    id: "arrival",
    layout: "frames",
    photos: [
      ["/home/materials/gallery/grey-stone-facade-cladding-2.webp", "72% 60%"],
      ["/home/about/arrival-empty.webp", "55% 50%"],
      ["/home/dim/entrance.webp", "60% 50%"],
    ],
    products: ["black-and-gold-stone-wall", "grey-stone-facade-cladding", "grey-decking-and-stair-treads", "aluminium-window-system"],
  },
  {
    id: "atrium",
    layout: "mosaic",
    photos: [
      ["/home/dim/material-library.webp"],
      ["/home/showroom/atrium-tree.webp", "60% 50%"],
      ["/home/showroom/atrium-descent.webp", "50% 25%"],
      ["/home/intro/terrazzo-floor.webp"],
      ["/home/showroom/atrium-profiles.webp", "30% 50%"],
      ["/home/showroom/atrium-doors.webp", "70% 50%"],
    ],
    products: [
      "pictorial-terrazzo-floor",
      "colour-profile-wall",
      "blue-grey-slate-cladding",
      "rust-toned-ceiling-beams",
      "interior-door-range",
      "full-height-timber-doors",
    ],
  },
  {
    id: "stone",
    layout: "slabs",
    photos: [
      ["/home/dim/stone-gallery.webp", "65% 50%"],
      ["/home/showroom/products/wave-slab.webp"],
      ["/home/showroom/stone-slabs.webp", "72% 50%"],
      ["/home/showroom/products/veneer-rack.webp", "40% 50%"],
      ["/home/showroom/stone-bench.webp"],
    ],
    products: [
      "rust-veined-stone-slab",
      "wave-patterned-stone-slab",
      "copper-toned-stone-slab",
      "sintered-stone-panel-display",
      "stone-veneer-rack",
      "solid-timber-bench",
    ],
  },
  {
    id: "wood",
    layout: "panorama",
    photos: [["/home/walkthrough/wood-room.webp"], ["/home/showroom/wood-doors.webp", "50% 60%"], ["/home/showroom/products/oak-doors.webp"]],
    products: ["full-height-timber-doors"],
  },
  {
    id: "lounge",
    layout: "lounge",
    photos: [
      ["/home/materials/gallery/black-framed-glass-partition-2.webp", "40% 50%"],
      ["/home/showroom/wood-shelf.webp", "50% 40%"],
      ["/home/showroom/lounge-counter.webp", "60% 60%"],
      ["/home/showroom/lounge-fern.webp", "30% 50%"],
      ["/home/showroom/lounge-table.webp"],
    ],
    products: ["black-framed-glass-partition", "timber-media-wall", "perforated-timber-wall-panel"],
  },
];

const indexOf = (slug: string) => {
  const index = productIndex(slug);
  // a renamed slug would otherwise render a link to a missing product page
  if (index < 0) throw new Error(`Showroom: unknown product slug "${slug}"`);
  return index;
};

export async function generateMetadata({ params }: PageProps<"/[lang]/showroom">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.showroom;
  return pageMetadata({ lang, page: "showroom", title: meta.title, description: meta.description });
}

/**
 * The visit before you come: hero → what the gallery is and the route
 * (cream) → the five rooms in walking order, each opening full-bleed and
 * alternating black and cream → how a visit works, told on a phone
 * (terracotta) → plan your visit (cream).
 */
export default async function ShowroomPage({ params }: PageProps<"/[lang]/showroom">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.showroom;
  const pr = t.products;
  const book = { href: whatsappHref(t.whatsapp.message), label: t.whatsapp.label };

  const rooms = p.rooms.items.map((room, i) => ({
    id: ROOMS[i].id,
    layout: ROOMS[i].layout,
    name: room.name,
    text: room.text,
    photos: ROOMS[i].photos.map(([src, position], k) => ({ src, alt: room.alts[k], position })),
    products: ROOMS[i].products.map((slug) => {
      const index = indexOf(slug);
      const name = pr.items[index].name;
      return {
        slug,
        name,
        meta: productMeta(t, index),
        href: `/${lang}/materials/${slug}`,
        image: PRODUCTS[index].image,
        position: PRODUCTS[index].position,
        save: { save: pr.saveCard.replace("{product}", name), remove: pr.unsaveCard.replace("{product}", name) },
      };
    }),
  }));

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/dim/atrium-stairs.webp"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ ...book, external: true }}
      />
      <ShowroomOpening t={p.opening} rooms={rooms.map(({ id, name, photos }) => ({ id, name, photo: photos[0] }))} />
      <ShowroomRooms route={p.rooms.route} inRoom={p.rooms.inRoom} rooms={rooms} />
      <ShowroomVisit
        id="visit"
        t={p.visit}
        siteLabel={t.around.siteLabel}
        book={book}
        directions={{ href: MAPS_URL, label: t.around.directions }}
      />
    </PageShell>
  );
}
