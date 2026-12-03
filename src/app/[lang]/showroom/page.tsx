import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { MAPS_URL, whatsappHref } from "@/lib/contact";
import { productIndex } from "@/lib/products";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { BigStatement } from "@/components/page/BigStatement";
import { ShowroomRooms } from "@/components/page/ShowroomRooms";
import { ShowroomVisit } from "@/components/page/ShowroomVisit";

/*
 * The rooms, index-matched to pages.showroom.rooms.items (photo i ↔ alts[i]).
 * Photos: Drive "Showroom Sajiwa" and "FOTO"; each room lists only the products that can
 * be seen in its own photos. Slugs are product page URLs: /<lang>/materials/<slug>.
 */
const ROOMS: { photos: [string, string?][]; products: string[] }[] = [
  {
    // PNJ_0008, IMG_6707, IMG_6596
    photos: [["arrival-facade"], ["arrival-stair", "50% 60%"], ["arrival-sign", "0% 50%"]],
    products: ["black-and-gold-stone-wall", "aluminium-window-system"],
  },
  {
    // IMG_6697, IMG_6693, IMG_6721 | IMG_6621, IMG_6590, IMG_6593
    photos: [["atrium-hall"], ["atrium-descent"], ["atrium-tree"], ["atrium-profiles"], ["atrium-garden"], ["atrium-doors", "50% 100%"]],
    products: ["pictorial-terrazzo-floor", "full-height-timber-doors", "interior-door-range"],
  },
  {
    // IMG_6630, IMG_6641, IMG_6677
    photos: [["stone-slabs", "60% 50%"], ["stone-bench"], ["stone-rack"]],
    products: ["rust-veined-stone-slab", "wave-patterned-stone-slab", "stone-veneer-rack"],
  },
  {
    // DIM07121, DIM07083, IMG_6691. The red stone table (IMG_6634) is in the
    // meeting room, which has no entry in this list.
    photos: [["wood-doors"], ["wood-court"], ["products/oak-doors"]],
    products: ["full-height-timber-doors"],
  },
  {
    // IMG_6704, IMG_6703, IMG_6587, IMG_6624, IMG_6625 (the media wall is in the glass-walled sofa room)
    photos: [["lounge-counter", "50% 70%"], ["lounge-table"], ["lounge-fern", "30% 50%"], ["wood-media-wall"], ["wood-shelf"]],
    products: ["black-framed-glass-partition", "timber-media-wall", "perforated-timber-wall-panel"],
  },
];

export async function generateMetadata({ params }: PageProps<"/[lang]/showroom">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.showroom;
  return pageMetadata({ lang, page: "showroom", title: meta.title, description: meta.description });
}

/** Showroom, the place itself: hero → what the gallery is → the rooms one by one → how to visit. */
export default async function ShowroomPage({ params }: PageProps<"/[lang]/showroom">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.showroom;
  const book = { href: whatsappHref(t.whatsapp.message), label: t.whatsapp.label };

  const rooms = p.rooms.items.map((room, i) => ({
    name: room.name,
    text: room.text,
    photos: ROOMS[i].photos.map(([name, position], k) => ({ src: `/home/showroom/${name}.webp`, alt: room.alts[k], position })),
    products: ROOMS[i].products.map((slug) => {
      const index = productIndex(slug);
      // a renamed slug would otherwise render a link to a missing product page
      if (index < 0) throw new Error(`Showroom: unknown product slug "${slug}"`);
      return { name: t.products.items[index].name, href: `/${lang}/materials/${slug}` };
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
      <BigStatement id="Place" kicker={p.opening.kicker} title={p.opening.title} text={p.opening.text} />
      <ShowroomRooms id="Rooms" kicker={p.rooms.kicker} inRoom={p.rooms.inRoom} rooms={rooms} />
      <ShowroomVisit
        id="Visit"
        t={p.visit}
        siteLabel={t.around.siteLabel}
        book={book}
        directions={{ href: MAPS_URL, label: t.around.directions }}
      />
    </PageShell>
  );
}
