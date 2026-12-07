/*
 * The five brands SAJIWA carries (Drive "Project Selesai": one folder each), in
 * the order of `brandList.items`, and what the site holds for each, keyed by brandId()
 * ("forise-living"). Sources: Drive "Logo Brand" and the brands' own PDFs in
 * Drive "e-catalog" (read in full, Dec 2026); the copy that goes with them
 * (origin, about, collections) is in `brandList.items` of the dictionaries.
 *
 * - `logo`: pixel size of /brands/logos/<id>.png, a one-colour mask (black,
 *   the logo in its alpha), drawn in the surrounding text colour by
 *   <BrandLogo>: small, above the brand's description, never as a title.
 * - `catalogues`: PDFs in /catalogues, at most ~15 MB each (the larger
 *   originals are re-saved with images at 110–150 dpi); labels are
 *   `catalogues` in the brand's copy when there are several.
 * - `swatches`: materials as the catalogue names and prints them, cut square
 *   from its pages into /brands/swatches/<id>/<slug>.webp.
 * - `family`: the material family (FAMILY_IDS index) the brand's category
 *   belongs to; Panelku (panels) and Puffin (paint) sit under walls & finishes.
 * - `photo`: one photo that shows the brand's own work, left out where the
 *   site has none: its finished project where the client supplied one
 *   (Astral, Smartwood, SKAYU), its material as printed in its e-catalogue
 *   (Primestone's Charcoal Gold, p. 13; the Onyx Tiger slab on Titanium's Nu
 *   Vogue cover), or its piece in the showroom (Madana, Daalderop, Forise
 *   Living). No people.
 */

/**
 * One brand in `brandList.items`. Beyond name and category the fields differ
 * per brand (JSON gives each item its own type), so read the list as this.
 * `origin`: who and where, as the catalogue says; `about`: a paragraph of the
 * catalogue's facts whose first sentence sums the brand up on its own (see
 * aboutLead); `collections`: ranges by name, for brands without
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
  family: number;
  photo?: { src: string; position?: string };
};

const named = (...names: string[]): Swatch[] => names.map((name) => ({ name, slug: name.toLowerCase().replace(/\s+/g, "-") }));

export const BRAND_ASSETS: Record<string, BrandAssets> = {
  // E-katalog Astral.pdf (45 pp.)
  astral: { logo: [583, 160], catalogues: ["astral.pdf"], family: 2, photo: { src: "/home/showroom/products/black-framed-glass-partition.webp" } },
  // PRIMESTONE CATALOGUE 2024.pdf: 16 natural and 4 translucent stones, one page each
  primestone: {
    logo: [119, 160],
    catalogues: ["primestone.pdf"],
    family: 0,
    photo: { src: "/home/dim/stone-gallery.webp" },
    swatches: named("Wild Amber", "Tangerine Quartz", "Tourmaline Light", "Carnelian Flame", "Charcoal Gold", "Cosmic White", "Gold Sahara", "Rainforest Green"),
  },
  // Smartwood__Portfolio.pdf: door panels by project, SAJIWA's entrance door last
  smartwood: { logo: [211, 160], catalogues: ["smartwood.pdf"], family: 1, photo: { src: "/home/showroom/products/full-height-timber-doors.webp", position: "70% 50%" } },
  // SKAYU International publishes the catalogue of Wepece, its wood-plastic composite: material textures, p. 6
  skayu: {
    logo: [264, 127],
    catalogues: ["wepece.pdf"],
    family: 1,
    photo: { src: "/home/showroom/products/grey-decking-and-stair-treads.webp" },
    swatches: named("Peanut", "Walnut", "Teak", "Dark Brown", "Dark Grey", "Mahogany", "Amber"),
  },
  // ECatalogue - Daalderop 2023 - B.pdf and Brochure Daalderop.pdf (sizes and specifications)
  daalderop: {
    logo: [399, 57],
    catalogues: ["daalderop.pdf", "daalderop-brochure.pdf"],
    family: 4,
    photo: { src: "/home/showroom/products/water-heaters.webp", position: "55% 40%" },
  },
};

/**
 * The opening sentences of a brand's `about`, for places too small for the
 * paragraph: the meta description (one) and the maker block on a product page
 * (two). Sentences end at a full stop followed by a space, so `about` must not
 * abbreviate with one ("PT Surya", not "PT. Surya").
 */
export const aboutLead = (about: string, sentences = 1) => about.split(/(?<=\.) /).slice(0, sentences).join(" ");

/** A brand's PDFs, each with its label from the copy when the copy names them. */
export const catalogueLinks = (id: string, labels?: string[]) =>
  (BRAND_ASSETS[id]?.catalogues ?? []).map((file, i) => ({ href: `/catalogues/${file}`, label: labels?.[i] }));

export const brandSwatches = (id: string) =>
  (BRAND_ASSETS[id]?.swatches ?? []).map(({ name, slug }) => ({ name, src: `/brands/swatches/${id}/${slug}.webp` }));
