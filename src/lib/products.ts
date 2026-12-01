/*
 * The pieces on display in the showroom, index-matched to `products.items` in
 * the dictionaries. One entry = one product page at /<lang>/materials/<slug>;
 * that URL is what goes on the piece's NFC sticker and QR code, so a slug must
 * never change once printed.
 *
 * `family` indexes `materials.items` (stone, wood, aluminium, tiles &
 * terrazzo, bath & water). `brand` indexes `brandList.items` and is set only
 * where a photo shows the brand's label (Astral, Forise Living, Daalderop) or
 * the brand is the only one listed for that material (Madana: terrazzo).
 * Photos: Drive "Showroom Sajiwa".
 */
export const FAMILY_IDS = ["stone", "wood", "aluminium", "terrazzo", "water"] as const;

export type Product = {
  slug: string;
  image: string;
  family: number;
  brand?: number;
  /** object-position for crops that cut the photo, e.g. "50% 30%". */
  position?: string;
};

export const PRODUCTS: Product[] = [
  { slug: "rust-veined-stone-slab", image: "/home/showroom/products/slate-slab.webp", family: 0 },
  { slug: "wave-patterned-stone-slab", image: "/home/showroom/products/wave-slab.webp", family: 0 },
  { slug: "red-stone-table-top", image: "/home/showroom/products/marble-table.webp", family: 0 },
  { slug: "stone-veneer-rack", image: "/home/showroom/products/veneer-rack.webp", family: 0 },
  { slug: "black-and-gold-stone-wall", image: "/home/showroom/products/black-gold-wall.webp", family: 0, position: "50% 30%" },
  { slug: "red-stone-shelving", image: "/home/showroom/products/marble-shelf.webp", family: 0, position: "50% 35%" },
  { slug: "perforated-timber-wall-panel", image: "/home/showroom/products/perforated-panel.webp", family: 1 },
  { slug: "timber-media-wall", image: "/home/showroom/products/media-wall.webp", family: 1, position: "50% 35%" },
  { slug: "full-height-timber-doors", image: "/home/showroom/products/oak-doors.webp", family: 1 },
  { slug: "aluminium-window-system", image: "/home/showroom/products/astral-window.webp", family: 2, brand: 0 },
  { slug: "interior-door-range", image: "/home/showroom/products/forise-doors.webp", family: 2, brand: 11, position: "50% 60%" },
  { slug: "black-framed-glass-partition", image: "/home/showroom/products/glass-partition.webp", family: 2 },
  { slug: "pictorial-terrazzo-floor", image: "/home/showroom/products/terrazzo-floor.webp", family: 3, brand: 3 },
  { slug: "inlaid-terrazzo-floor", image: "/home/showroom/products/inlaid-terrazzo.webp", family: 3, brand: 3, position: "50% 70%" },
  { slug: "water-heaters", image: "/home/showroom/products/water-heaters.webp", family: 4, brand: 9, position: "50% 30%" },
  { slug: "freestanding-taps", image: "/home/showroom/products/floor-taps.webp", family: 4, position: "50% 60%" },
];

export const productIndex = (slug: string) => PRODUCTS.findIndex((p) => p.slug === slug);
