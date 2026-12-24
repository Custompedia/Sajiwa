/*
 * The showroom pieces that ship with the site. What visitors see comes from the CMS (src/lib/cms); this is what it
 * started with (npm run seed in admin/) and what shows while its database cannot be read. A new piece is made in the
 * dashboard, not here.
 *
 * The pieces on display in the showroom, index-matched to `products.items` in
 * the dictionaries and grouped by material. One entry = one product page at
 * /<lang>/materials/<slug>; that URL is what goes on the piece's NFC sticker
 * and QR code, so a slug must never change once printed.
 *
 * `family` indexes FAMILY_IDS (the keys of the CMS's groups) and `materials.items` (stone, wood, aluminium,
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

/**
 * Extra photos after the main one (at most three), from Drive "Showroom
 * Sajiwa" and "FOTO", without people; alt texts are `galleryAlt` in the
 * piece's copy, same order.
 */
export const GALLERY: Record<string, string[]> = {
  "rust-veined-stone-slab": ["/home/materials/gallery/rust-veined-stone-slab-2.webp"],
  "wave-patterned-stone-slab": ["/home/materials/gallery/wave-patterned-stone-slab-2.webp"],
  "red-stone-table-top": ["/home/materials/gallery/red-stone-table-top-2.webp", "/home/materials/gallery/red-stone-table-top-3.webp"],
  "stone-veneer-rack": ["/home/materials/gallery/stone-veneer-rack.webp"],
  "black-and-gold-stone-wall": ["/home/materials/gallery/black-and-gold-stone-wall.webp", "/home/materials/gallery/black-and-gold-stone-wall-3.webp", "/home/materials/gallery/black-and-gold-stone-wall-4.webp"],
  "red-stone-shelving": ["/home/materials/gallery/red-stone-shelving-2.webp"],
  "sintered-stone-panel-display": ["/home/materials/gallery/sintered-stone-panel-display-2.webp"],
  "standing-stone-monolith": ["/home/materials/gallery/standing-stone-monolith-2.webp"],
  "blue-grey-slate-cladding": ["/home/materials/gallery/blue-grey-slate-cladding-2.webp"],
  "grey-stone-facade-cladding": ["/home/materials/gallery/grey-stone-facade-cladding-2.webp", "/home/materials/gallery/grey-stone-facade-cladding-3.webp", "/home/materials/gallery/grey-stone-facade-cladding-4.webp"],
  "rust-toned-ceiling-beams": ["/home/materials/gallery/rust-toned-ceiling-beams-2.webp", "/home/materials/gallery/rust-toned-ceiling-beams-3.webp"],
  "perforated-timber-wall-panel": ["/home/materials/gallery/perforated-timber-wall-panel.webp", "/home/materials/gallery/perforated-timber-wall-panel-3.webp", "/home/materials/gallery/perforated-timber-wall-panel-4.webp"],
  "timber-media-wall": ["/home/materials/gallery/timber-media-wall.webp"],
  "full-height-timber-doors": ["/home/materials/gallery/full-height-timber-doors-2.webp", "/home/materials/gallery/full-height-timber-doors-3.webp", "/home/materials/gallery/full-height-timber-doors-4.webp"],
  "carved-timber-door": ["/home/materials/gallery/carved-timber-door-2.webp", "/home/materials/gallery/carved-timber-door-3.webp"],
  "timber-door-with-stone-handle": ["/home/materials/gallery/timber-door-with-stone-handle-2.webp", "/home/materials/gallery/timber-door-with-stone-handle-3.webp"],
  "timber-wall-and-ceiling-panelling": ["/home/materials/gallery/timber-wall-and-ceiling-panelling-2.webp"],
  "solid-timber-bench": ["/home/materials/gallery/solid-timber-bench-2.webp", "/home/materials/gallery/solid-timber-bench-3.webp"],
  "vertical-slat-screen": ["/home/materials/gallery/vertical-slat-screen-2.webp", "/home/materials/gallery/vertical-slat-screen-3.webp"],
  "grey-decking-and-stair-treads": ["/home/materials/gallery/grey-decking-and-stair-treads-2.webp", "/home/materials/gallery/grey-decking-and-stair-treads-3.webp", "/home/materials/gallery/grey-decking-and-stair-treads-4.webp"],
  "aluminium-window-system": ["/home/materials/gallery/aluminium-window-system-2.webp"],
  "interior-door-range": ["/home/materials/gallery/interior-door-range.webp", "/home/materials/gallery/interior-door-range-3.webp"],
  "black-framed-glass-partition": ["/home/materials/gallery/black-framed-glass-partition-2.webp"],
  "fluted-glass-sliding-partition": ["/home/materials/gallery/fluted-glass-sliding-partition-2.webp", "/home/materials/gallery/fluted-glass-sliding-partition-3.webp", "/home/materials/gallery/fluted-glass-sliding-partition-4.webp"],
  "black-glazed-double-doors": ["/home/materials/gallery/black-glazed-double-doors-2.webp"],
  "finish-sample-plates": ["/home/materials/gallery/finish-sample-plates-2.webp"],
  "colour-profile-wall": ["/home/materials/gallery/colour-profile-wall-2.webp", "/home/materials/gallery/colour-profile-wall-3.webp", "/home/materials/gallery/colour-profile-wall-4.webp"],
  "pictorial-terrazzo-floor": ["/home/materials/gallery/pictorial-terrazzo-floor.webp", "/home/materials/gallery/pictorial-terrazzo-floor-3.webp"],
  "water-heaters": ["/home/materials/gallery/water-heaters-2.webp"],
  "textured-wall-finish": ["/home/materials/gallery/textured-wall-finish-2.webp", "/home/materials/gallery/textured-wall-finish-3.webp", "/home/materials/gallery/textured-wall-finish-4.webp"],
};

/** A brand's id, in its page's URL (/brands/forise-living), its chapter's anchor and its files: its name in lower case with hyphens. */
export const brandId = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
