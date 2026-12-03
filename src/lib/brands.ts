/*
 * What the site holds for each brand in `brandList.items`, keyed by brandId()
 * ("forise-living"). Sources: Drive "Logo Brand" and the brands' own PDFs in
 * Drive "e-catalog" (read in full, Dec 2026); the copy that goes with them
 * (origin, about, collections) is in `brandList.items` of the dictionaries.
 *
 * - `logo`: pixel size of /brands/logos/<id>.png, a one-colour mask (black,
 *   the logo in its alpha) at twice the largest size it is shown, drawn in the
 *   surrounding text colour by <BrandLogo>. Drive logos for Astral (its PDF's
 *   cover mask), Primestone, Titanium, Madana, Smartwood (its PDF's white
 *   version), SKAYU, Timberlab and Daalderop; cut from the catalogue covers for
 *   Wepece, Panelku, Puffin and Forise Living, which have none in Drive.
 * - `catalogues`: PDFs in /catalogues, at most ~15 MB each (the larger
 *   originals are re-saved with images at 110–150 dpi); labels are
 *   `catalogues` in the brand's copy when there are several.
 * - `swatches`: materials as the catalogue names and prints them, cut square
 *   from its pages into /brands/swatches/<id>/<slug>.webp.
 */

/**
 * One brand in `brandList.items`. Beyond name and category the fields differ
 * per brand (JSON gives each item its own type), so read the list as this.
 * `origin`: who and where, as the catalogue says; `about`: what it makes, in
 * the catalogue's facts; `collections`: ranges by name, for brands without
 * swatches; `more`: what else the catalogue holds beyond the swatches shown;
 * `catalogues`: labels of the PDFs, index-matched, when there are several.
 */
export type BrandCopy = {
  name: string;
  category: string;
  origin?: string;
  about: string;
  collections?: string;
  more?: string;
  catalogues?: string[];
};

type Swatch = { name: string; slug: string };

type BrandAssets = {
  logo: [width: number, height: number];
  catalogues: string[];
  swatches?: Swatch[];
};

const named = (...names: string[]): Swatch[] => names.map((name) => ({ name, slug: name.toLowerCase().replace(/\s+/g, "-") }));

export const BRAND_ASSETS: Record<string, BrandAssets> = {
  // E-katalog Astral.pdf (45 pp.); "ppt ASTRAL - updated August 2025.pptx" (280 MB, videos) adds the new Luce
  // sliding system and is not hosted
  astral: { logo: [583, 160], catalogues: ["astral.pdf"] },
  // PRIMESTONE CATALOGUE 2024.pdf: 16 natural and 4 translucent stones, one page each
  primestone: {
    logo: [119, 160],
    catalogues: ["primestone.pdf"],
    swatches: named("Wild Amber", "Tangerine Quartz", "Tourmaline Light", "Carnelian Flame", "Charcoal Gold", "Cosmic White", "Gold Sahara", "Rainforest Green"),
  },
  // Katalog Titanium Rejuvenate.pdf: the Nu Vogue series
  "titanium-rejuvenate": {
    logo: [447, 160],
    catalogues: ["titanium-rejuvenate.pdf"],
    swatches: named("Calcite Oro", "Statuario Imperiale", "Onice Nuvolato", "Onyx Tiger", "Ayers Rock Grigio", "Concreto Romano Nero", "Bahia Verde", "Bahia Azul"),
  },
  // Madana Tiles Catalogue 2024 (pattern families) and Madana Terrazzo Mobile Catalogue; facts from MADANA Tile company profile
  madana: {
    logo: [193, 160],
    catalogues: ["madana-tiles.pdf", "madana-terrazzo.pdf"],
    swatches: named("Classic", "Contemporer", "Hexagon", "Diamond", "Fishscale", "Premium"),
  },
  // Smartwood__Portfolio.pdf: door panels by project, SAJIWA's entrance door last
  smartwood: { logo: [211, 160], catalogues: ["smartwood.pdf"] },
  // no catalogue of its own; SKAYU International publishes the Wepece one
  skayu: { logo: [264, 127], catalogues: [] },
  // e-catalog wepece.pdf: material textures, p. 6
  wepece: {
    logo: [635, 160],
    catalogues: ["wepece.pdf"],
    swatches: named("Peanut", "Walnut", "Teak", "Dark Brown", "Dark Grey", "Mahogany", "Amber"),
  },
  // KATALOG Panelku.pdf
  panelku: { logo: [671, 160], catalogues: ["panelku.pdf"] },
  // Company Profile Timberlab_edited.pdf: glulam finishes, p. 5
  timberlab: {
    logo: [718, 89],
    catalogues: ["timberlab.pdf"],
    swatches: named("Light Oak", "Natural Bleached", "Teak Color", "Dark Teak", "Golden", "Natural Color", "ACQ Treated", "Rustic Dark Brown"),
  },
  // ECatalogue - Daalderop 2023 - B.pdf and Brochure Daalderop.pdf (sizes and specifications)
  daalderop: { logo: [399, 57], catalogues: ["daalderop.pdf", "daalderop-brochure.pdf"] },
  // E-katalog Puffin.pdf: texture, stucco and wood catalogues
  puffin: {
    logo: [349, 160],
    catalogues: ["puffin.pdf"],
    swatches: named("Art Stone", "Multicolour Texture", "Art Texture", "Stucoat Wash", "Stucoat Venesia", "Stucoat Travertine", "Art Wood Maple", "Art Wood Graining"),
  },
  // FORISE Living - gen 1.pdf (kitchens, wardrobes, partitions) and Catalogue Forise Living-1.pdf (doors and partitions)
  "forise-living": { logo: [305, 160], catalogues: ["forise-living.pdf", "forise-living-doors.pdf"] },
};

/** A brand's PDFs, each with its label from the copy when the copy names them. */
export const catalogueLinks = (id: string, labels?: string[]) =>
  (BRAND_ASSETS[id]?.catalogues ?? []).map((file, i) => ({ href: `/catalogues/${file}`, label: labels?.[i] }));

export const brandSwatches = (id: string) =>
  (BRAND_ASSETS[id]?.swatches ?? []).map(({ name, slug }) => ({ name, src: `/brands/swatches/${id}/${slug}.webp` }));
