/*
 * The pieces on display in the showroom, index-matched to `products.items` in
 * the dictionaries and grouped by material. One entry = one product page at
 * /<lang>/materials/<slug>; that URL is what goes on the piece's NFC sticker
 * and QR code, so a slug must never change once printed.
 *
 * `family` indexes FAMILY_IDS and `materials.items` (stone, wood, aluminium,
 * tiles & terrazzo, bath & water, walls & finishes). `brand` indexes
 * `brandList.items`, the five brands SAJIWA carries. The owner's rule (Dec
 * 2026): every piece on display belongs to one of them, so a piece takes the
 * brand of its material: stone is Primestone, aluminium and glass systems
 * are Astral, timber doors and panels are Smartwood, the composite decking
 * and slat screen are SKAYU (Wepece), the water heaters are Daalderop. A
 * label in a photo backs this for the Astral windows and Daalderop heaters,
 * the catalogues for Primestone's Charcoal Gold wall and Smartwood's carved
 * entrance door; the rest follows the rule and awaits the client's check.
 * Terrazzo, the taps and the wall finish have no brand among the five.
 * Photos: Drive "Showroom Sajiwa" and "FOTO", without people.
 */
export const FAMILY_IDS = ["stone", "wood", "aluminium", "terrazzo", "water", "finishes"] as const;

export type Product = {
  slug: string;
  image: string;
  family: number;
  brand?: number;
  /** object-position for crops that cut the photo, e.g. "50% 30%". */
  position?: string;
};

export const PRODUCTS: Product[] = [
  { slug: "rust-veined-stone-slab", image: "/home/showroom/products/rust-veined-stone-slab.webp", family: 0, brand: 1, position: "60% 50%" },
  { slug: "wave-patterned-stone-slab", image: "/home/showroom/products/wave-slab.webp", family: 0, brand: 1 },
  { slug: "red-stone-table-top", image: "/home/showroom/products/marble-table.webp", family: 0, brand: 1 },
  { slug: "stone-veneer-rack", image: "/home/showroom/products/veneer-rack.webp", family: 0, brand: 1 },
  { slug: "black-and-gold-stone-wall", image: "/home/showroom/products/black-gold-wall.webp", family: 0, brand: 1, position: "50% 30%" },
  { slug: "red-stone-shelving", image: "/home/showroom/products/marble-shelf.webp", family: 0, brand: 1, position: "50% 35%" },
  { slug: "sintered-stone-panel-display", image: "/home/showroom/products/sintered-stone-panel-display.webp", family: 0, brand: 1, position: "75% 50%" },
  { slug: "copper-toned-stone-slab", image: "/home/showroom/products/copper-toned-stone-slab.webp", family: 0, brand: 1, position: "85% 50%" },
  { slug: "standing-stone-monolith", image: "/home/showroom/products/standing-stone-monolith.webp", family: 0, brand: 1, position: "15% 50%" },
  { slug: "blue-grey-slate-cladding", image: "/home/showroom/products/blue-grey-slate-cladding.webp", family: 0, brand: 1, position: "100% 50%" },
  { slug: "grey-stone-facade-cladding", image: "/home/showroom/products/grey-stone-facade-cladding.webp", family: 0, brand: 1 },
  { slug: "rust-toned-ceiling-beams", image: "/home/showroom/products/rust-toned-ceiling-beams.webp", family: 0, brand: 1 },
  { slug: "perforated-timber-wall-panel", image: "/home/showroom/products/perforated-timber-wall-panel.webp", family: 1, brand: 2, position: "50% 15%" },
  { slug: "timber-media-wall", image: "/home/showroom/products/media-wall.webp", family: 1, brand: 2, position: "50% 35%" },
  { slug: "full-height-timber-doors", image: "/home/showroom/products/full-height-timber-doors.webp", family: 1, brand: 2, position: "70% 50%" },
  { slug: "carved-timber-door", image: "/home/showroom/products/carved-timber-door.webp", family: 1, brand: 2 },
  { slug: "timber-door-with-stone-handle", image: "/home/showroom/products/timber-door-with-stone-handle.webp", family: 1, brand: 2 },
  { slug: "timber-wall-and-ceiling-panelling", image: "/home/showroom/products/timber-wall-and-ceiling-panelling.webp", family: 1, brand: 2 },
  { slug: "solid-timber-bench", image: "/home/showroom/products/solid-timber-bench.webp", family: 1, brand: 2 },
  { slug: "vertical-slat-screen", image: "/home/showroom/products/vertical-slat-screen.webp", family: 1, brand: 3 },
  { slug: "grey-decking-and-stair-treads", image: "/home/showroom/products/grey-decking-and-stair-treads.webp", family: 1, brand: 3 },
  { slug: "aluminium-window-system", image: "/home/showroom/products/astral-window.webp", family: 2, brand: 0 },
  { slug: "interior-door-range", image: "/home/showroom/products/interior-door-range.webp", family: 2, brand: 0 },
  { slug: "black-framed-glass-partition", image: "/home/showroom/products/black-framed-glass-partition.webp", family: 2, brand: 0 },
  { slug: "blue-aluminium-window-sample", image: "/home/showroom/products/blue-aluminium-window-sample.webp", family: 2, brand: 0, position: "65% 50%" },
  { slug: "fluted-glass-sliding-partition", image: "/home/showroom/products/fluted-glass-sliding-partition.webp", family: 2, brand: 0 },
  { slug: "black-glazed-double-doors", image: "/home/showroom/products/black-glazed-double-doors.webp", family: 2, brand: 0 },
  { slug: "finish-sample-plates", image: "/home/showroom/products/finish-sample-plates.webp", family: 2, brand: 0 },
  { slug: "colour-profile-wall", image: "/home/showroom/products/colour-profile-wall.webp", family: 2, brand: 0 },
  { slug: "pictorial-terrazzo-floor", image: "/home/showroom/products/terrazzo-floor.webp", family: 3 },
  { slug: "inlaid-terrazzo-floor", image: "/home/showroom/products/inlaid-terrazzo.webp", family: 3, position: "50% 70%" },
  { slug: "water-heaters", image: "/home/showroom/products/water-heaters.webp", family: 4, brand: 4, position: "55% 40%" },
  { slug: "freestanding-taps", image: "/home/showroom/products/floor-taps.webp", family: 4, position: "50% 60%" },
  { slug: "textured-wall-finish", image: "/home/showroom/products/textured-wall-finish.webp", family: 5, position: "30% 50%" },
];

export const productIndex = (slug: string) => PRODUCTS.findIndex((p) => p.slug === slug);

/** A brand's id, in its page's URL (/brands/forise-living), its chapter's anchor and its files: its name in lower case with hyphens. */
export const brandId = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
