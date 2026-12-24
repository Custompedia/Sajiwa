/*
 * The fixed lists a project picks from. They belong to the website's code (src/lib/products.ts, `brandList` and
 * `products` in its dictionaries, the videos under public/home/projects); this is the copy the dashboard and its
 * Worker use, because their build only has admin/ and shared/. admin/tests/test-website.mjs fails when the two differ.
 */

/** The five brands, in the order the website shows them. The key is also the anchor on the projects page. */
export const BRANDS = ['astral', 'primestone', 'smartwood', 'skayu', 'daalderop'] as const
export type Brand = (typeof BRANDS)[number]
export const BRAND_NAME: Record<Brand, string> = { astral: 'Astral', primestone: 'Primestone', smartwood: 'Smartwood', skayu: 'SKAYU', daalderop: 'Daalderop' }

/** Projects with a silent video on the website (public/home/projects/<slug>/loop*). */
export const PROJECT_VIDEOS: readonly string[] = ['ap-consultant-office', 'solo-residence', 'the-concierge-bar', 'virgin-bakery']

/** The showroom pieces with a page of their own under Brand & Material, with their Indonesian names. */
export const MATERIALS: readonly { slug: string; name: string }[] = [
  { slug: 'rust-veined-stone-slab', name: 'Lembaran batu berurat karat' },
  { slug: 'wave-patterned-stone-slab', name: 'Lembaran batu bermotif gelombang' },
  { slug: 'red-stone-table-top', name: 'Meja berlapis batu merah' },
  { slug: 'stone-veneer-rack', name: 'Rak veneer batu' },
  { slug: 'black-and-gold-stone-wall', name: 'Dinding batu hitam keemasan' },
  { slug: 'red-stone-shelving', name: 'Rak batu merah' },
  { slug: 'sintered-stone-panel-display', name: 'Display panel batu sinter' },
  { slug: 'copper-toned-stone-slab', name: 'Lembaran batu bernuansa tembaga' },
  { slug: 'standing-stone-monolith', name: 'Monolit batu berdiri' },
  { slug: 'blue-grey-slate-cladding', name: 'Pelapis dinding batu sabak biru keabuan' },
  { slug: 'grey-stone-facade-cladding', name: 'Pelapis fasad batu abu-abu' },
  { slug: 'rust-toned-ceiling-beams', name: 'Balok plafon bernuansa karat' },
  { slug: 'perforated-timber-wall-panel', name: 'Panel dinding kayu berlubang' },
  { slug: 'timber-media-wall', name: 'Dinding media kayu' },
  { slug: 'full-height-timber-doors', name: 'Pintu kayu setinggi plafon' },
  { slug: 'carved-timber-door', name: 'Pintu kayu berukir' },
  { slug: 'timber-door-with-stone-handle', name: 'Pintu kayu dengan gagang batu' },
  { slug: 'timber-wall-and-ceiling-panelling', name: 'Panel kayu dinding dan plafon' },
  { slug: 'solid-timber-bench', name: 'Bangku kayu solid' },
  { slug: 'vertical-slat-screen', name: 'Kisi-kisi bilah vertikal' },
  { slug: 'grey-decking-and-stair-treads', name: 'Decking dan anak tangga abu-abu' },
  { slug: 'aluminium-window-system', name: 'Sistem jendela aluminium' },
  { slug: 'interior-door-range', name: 'Koleksi pintu interior' },
  { slug: 'black-framed-glass-partition', name: 'Partisi kaca berbingkai hitam' },
  { slug: 'blue-aluminium-window-sample', name: 'Sampel jendela aluminium biru' },
  { slug: 'fluted-glass-sliding-partition', name: 'Partisi geser kaca bergaris' },
  { slug: 'black-glazed-double-doors', name: 'Pintu ganda kaca berbingkai hitam' },
  { slug: 'finish-sample-plates', name: 'Pelat sampel finishing' },
  { slug: 'colour-profile-wall', name: 'Dinding profil warna' },
  { slug: 'pictorial-terrazzo-floor', name: 'Lantai terrazzo bergambar' },
  { slug: 'inlaid-terrazzo-floor', name: 'Lantai terrazzo bertatah' },
  { slug: 'water-heaters', name: 'Pemanas air' },
  { slug: 'freestanding-taps', name: 'Keran berdiri' },
  { slug: 'textured-wall-finish', name: 'Finishing dinding bertekstur' },
]
