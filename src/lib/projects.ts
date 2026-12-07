/*
 * Completed projects, grouped by brand like the Drive folder "Project Selesai"
 * (one folder per brand, one per project inside it). One entry = one page at
 * /<lang>/projects/<slug>; its copy is `projects.items.<slug>` in the
 * dictionaries (name, scope, text, alts in photo order).
 *
 * `brands` indexes `brandList.items`: every brand whose folder holds the
 * project, the first one leading. Photos are `/home/projects/<slug>/<n>.webp`
 * (n from 1, the first is the cover), picked without people; originals are in
 * assets-src/fullres/projects__<brand>__<slug>__<n>__<file>. Facts only:
 * `place` and `capacity` are set where a folder name (or the brand's own
 * portfolio in public/catalogues, page cited beside the entry) states them, and
 * `products` (catalogue slugs) only where a photo shows that piece's brand
 * label on it.
 *
 * Photos edited with Codex to remove people (and their reflections), each
 * checked against its original and kept only where the edit does not show:
 * sun-seeker-house 22–25, padma-piazza 12–13, the-concierge-bar 16 and
 * malibu-seafood 18 (also trimmed at the left edge). Command, run in a folder
 * holding the photo as source.png and the instructions as prompt.txt:
 *   codex exec --skip-git-repo-check -C . -s workspace-write --image source.png - < prompt.txt
 *
 * `video`: the project has a silent loop, `/home/projects/<slug>/loop*.mp4`
 * (AV1 and H.264, desktop 864×1080 and phone 576×720) with `loop-poster.jpg`,
 * cut from one of its clips in Drive by scripts/encode-loop.sh (source clips
 * in assets-src/videos; the clip plays forward then backward, so it loops
 * without a jump).
 */
import type { VideoSource } from "@/components/ui/video";

export type ProjectPhoto = { src: string; position?: string };

export type Project = {
  slug: string;
  brands: number[];
  photos: ProjectPhoto[];
  /** Town or district, as written in the folder name. */
  place?: string;
  /** Water heater size in litres (Daalderop), from the folder name. */
  capacity?: number;
  /** Catalogue pieces seen in the photos, linked as "materials used". */
  products?: string[];
  /** Photo (index) that stands for the project in another brand's chapter, e.g. its doors for Smartwood. */
  cover?: Partial<Record<number, number>>;
  /** Shown in the home page's project list. */
  featured?: boolean;
  video?: boolean;
  /** Photo (index) beside the loop in the cover, when the first upright photo repeats the loop's view. */
  videoBeside?: number;
};

export const BRAND = { astral: 0, primestone: 1, smartwood: 2, skayu: 3, daalderop: 4 } as const;

/** Photos 1..count of a project, with object-positions for the ones a crop would cut badly. */
const shots = (slug: string, count: number, positions: Record<number, string> = {}): ProjectPhoto[] =>
  Array.from({ length: count }, (_, i) => ({ src: `/home/projects/${slug}/${i + 1}.webp`, position: positions[i + 1] }));

export const PROJECTS: Project[] = [
  { slug: "sun-seeker-house", brands: [BRAND.astral, BRAND.smartwood], photos: shots("sun-seeker-house", 25), cover: { [BRAND.smartwood]: 8 }, featured: true },
  { slug: "a-house", brands: [BRAND.astral], photos: shots("a-house", 20), featured: true },
  // Smartwood portfolio (public/catalogues/smartwood.pdf) p.24 lists "Office AP Consultant, Kota Semarang" with its
  // doors; photos 7–8 are that page's two photos
  { slug: "ap-consultant-office", brands: [BRAND.astral, BRAND.smartwood], photos: shots("ap-consultant-office", 8), cover: { [BRAND.smartwood]: 6 }, place: "Semarang", video: true, videoBeside: 6 },

  { slug: "padma-piazza", brands: [BRAND.primestone], photos: shots("padma-piazza", 13, { 1: "50% 60%" }), featured: true },
  { slug: "the-concierge-bar", brands: [BRAND.primestone], photos: shots("the-concierge-bar", 16, { 1: "50% 30%" }), featured: true, video: true },
  { slug: "virgin-bakery", brands: [BRAND.primestone], photos: shots("virgin-bakery", 6, { 1: "50% 45%" }), video: true },
  { slug: "solo-residence", brands: [BRAND.primestone], photos: shots("solo-residence", 11, { 1: "50% 55%" }), place: "Solo", video: true },

  // the Smartwood portfolio names it "Henis PIK 2" (p.22)
  { slug: "henis-pik", brands: [BRAND.smartwood], photos: shots("henis-pik", 12, { 1: "50% 35%" }), place: "PIK 2" },
  // the Smartwood portfolio shows these doors as "Rumah Tinggal, Kota Salatiga" (Levi Grup p.27, Nadia p.29) and SJE
  // as "SJE, Kota Solo" (p.2); their `spec` copy quotes those pages
  { slug: "levi-grup-salatiga", brands: [BRAND.smartwood], photos: shots("levi-grup-salatiga", 8), place: "Salatiga" },
  { slug: "nadia-salatiga", brands: [BRAND.smartwood], photos: shots("nadia-salatiga", 2), place: "Salatiga" },
  { slug: "sje-solo", brands: [BRAND.smartwood], photos: shots("sje-solo", 4), place: "Solo" },

  { slug: "rocher-house", brands: [BRAND.skayu], photos: shots("rocher-house", 18), featured: true },
  { slug: "bukit-sari-residence", brands: [BRAND.skayu], photos: shots("bukit-sari-residence", 12) },
  { slug: "malibu-seafood", brands: [BRAND.skayu], photos: shots("malibu-seafood", 18), featured: true },

  { slug: "damai-residence", brands: [BRAND.daalderop], photos: shots("damai-residence", 1), capacity: 30, products: ["water-heaters"] },
  { slug: "pag-bsb", brands: [BRAND.daalderop], photos: shots("pag-bsb", 3), capacity: 80, place: "BSB", products: ["water-heaters"] },
  { slug: "temanggung-residence", brands: [BRAND.daalderop], photos: shots("temanggung-residence", 6), capacity: 80, place: "Temanggung", products: ["water-heaters"] },
  { slug: "residence-150l", brands: [BRAND.daalderop], photos: shots("residence-150l", 1), capacity: 150, products: ["water-heaters"] },
  { slug: "bukit-sari-150l", brands: [BRAND.daalderop], photos: shots("bukit-sari-150l", 2), capacity: 150, products: ["water-heaters"] },
  { slug: "residence-50l", brands: [BRAND.daalderop], photos: shots("residence-50l", 4), capacity: 50, products: ["water-heaters"] },
];

/** The brands with projects, in the order of `brandList.items` (the order the rest of the site uses). */
export const PROJECT_BRANDS = [...new Set(PROJECTS.flatMap((p) => p.brands))].sort((a, b) => a - b);

export const projectsOf = (brand: number) => PROJECTS.filter((p) => p.brands.includes(brand));

export const findProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);

/** The photo that stands for a project in `brand`'s chapter. */
export const coverFor = (p: Project, brand: number) => p.photos[p.cover?.[brand] ?? 0];

export type Loop = { desktop: VideoSource[]; mobile: VideoSource[]; poster: string };

/** The project's silent loop, best-compressed first. */
export const loopFor = (slug: string): Loop => {
  const dir = `/home/projects/${slug}`;
  return {
    desktop: [
      { src: `${dir}/loop-av1.mp4`, type: 'video/mp4; codecs="av01.0.05M.08"' },
      { src: `${dir}/loop.mp4`, type: 'video/mp4; codecs="avc1.640020"' },
    ],
    mobile: [
      { src: `${dir}/loop-m-av1.mp4`, type: 'video/mp4; codecs="av01.0.04M.08"' },
      { src: `${dir}/loop-m.mp4`, type: 'video/mp4; codecs="avc1.64001F"' },
    ],
    poster: `${dir}/loop-poster.jpg`,
  };
};

/**
 * Photos in a brand's "Project Selesai" folder that belong to no named
 * project (loose files beside the project folders). They are shown in the
 * brand's chapter as more of its finished work, without names or places;
 * alt texts are `projects.more.<brand>` in the dictionaries, same order.
 */
export const BRAND_MORE: Partial<Record<number, ProjectPhoto[]>> = {
  [BRAND.astral]: shots("astral-more", 7),
};
