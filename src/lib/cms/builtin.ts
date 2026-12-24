import en from "@/i18n/dictionaries/en.json";
import id from "@/i18n/dictionaries/id.json";
import { APPLY_CHANNELS, APPLY_FORM_URL, BENEFITS_EXAMPLE, CAREERS_EMAIL, ROLE_LOCATION, ROLES } from "@/lib/careers";
import { getEvents, type EventCopy, type EventEntry } from "@/lib/events";
import { BRAND_MORE, PROJECTS, type Project } from "@/lib/projects";
import { GALLERY, FAMILY_IDS, PRODUCTS, type Product } from "@/lib/products";
import { BRAND_ASSETS, BRAND_IDS, type BrandCopy } from "@/lib/brands";
import { CONTACT } from "@/lib/contact";
import { CENTER, NAV_KEYS, slugify, SPEC_KEYS, tx, type AboutPage, type BrandContent, type CareersPage, type EventContent, type EventsPage, type Focus, type FramedPhoto, type HomePage, type MaterialContent, type MaterialsPage, type ProjectContent, type ProjectOrder, type ProjectsPage, type RoleContent, type SiteSettings, type Tx } from "@shared/content";
import type { Snapshot } from "./types";

/*
 * The content that ships with the site (src/lib/events.ts, src/lib/careers.ts, src/lib/projects.ts, src/lib/brands.ts,
 * src/lib/products.ts, src/lib/contact.ts and the dictionaries) in the CMS's shape. Two uses: what the website shows while the database cannot be read, and what admin/scripts/seed.mjs puts in
 * the database to start with. A photo's id is its path here ("/home/events/x.webp"); see photo.ts.
 */

const paragraphs = (e?: string[], i?: string[]) => tx((e ?? []).join("\n\n"), (i ?? []).join("\n\n"));
const list = (e?: string[], i?: string[]) => tx((e ?? []).join("\n"), (i ?? []).join("\n"));
/** The same field of both dictionaries. */
const both = <T,>(e: T, i: T, field: (d: T) => string) => tx(field(e), field(i));

/** "44% 50%" -> { x: 44, y: 50 } */
const focus = (position?: string): Focus => {
  const m = position && /^(\d+)% (\d+)%$/.exec(position);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : { ...CENTER };
};

function event(e: EventEntry): EventContent {
  const c = (en.events.items as Record<string, EventCopy>)[e.slug];
  const i = (id.events.items as Record<string, EventCopy>)[e.slug];
  if (!c || !i) throw new Error(`Events: no copy for "${e.slug}"`);
  return {
    slug: e.slug,
    type: e.type,
    example: Boolean(e.example),
    startsAt: e.startsAt,
    endsAt: e.endsAt ?? "",
    dateOnly: Boolean(e.dateOnly),
    venue: { ...e.venue },
    title: tx(c.title, i.title),
    summary: tx(c.summary, i.summary),
    about: paragraphs(c.about, i.about),
    sections: (c.sections ?? []).map((s, n) => ({
      title: tx(s.title, i.sections?.[n]?.title),
      text: paragraphs(s.text, i.sections?.[n]?.text),
      list: list(s.list, i.sections?.[n]?.list),
    })),
    poster: { id: e.poster, alt: tx(c.posterAlt, i.posterAlt), focus: focus(e.posterPosition) },
    gallery: (e.gallery ?? []).map((src, n) => ({ id: src, alt: tx(c.galleryAlt?.[n] ?? c.title, i.galleryAlt?.[n] ?? i.title) })),
    sessions: (e.sessions ?? []).map((s) => ({ ...s, speakers: s.speakers ?? [] })),
    speakers: e.speakers ?? [],
    hosts: e.hosts.map((h) => ({ name: h.name, instagram: h.instagram ?? "", url: h.url ?? "" })),
    registration: e.registration,
    lumaUrl: e.lumaUrl ?? "",
    registrationUrl: e.registrationUrl ?? "",
  };
}

type Titled = { title: string; text: string };
const titled = (e: Titled[], i: Titled[]) => e.map((x, n) => ({ title: tx(x.title, i[n].title), text: tx(x.text, i[n].text) }));

function roles(): RoleContent[] {
  const e = en.pages.careers.roles;
  const i = id.pages.careers.roles;
  return ROLES.map((r) => {
    const slug = r.slug as keyof typeof e;
    return {
      slug: r.slug,
      department: r.department,
      type: r.type,
      arrangement: r.arrangement,
      location: ROLE_LOCATION,
      posted: r.posted,
      competencies: r.competencies.map(slugify),
      example: Boolean(r.example),
      title: tx(e[slug].title, i[slug].title),
      summary: tx(e[slug].summary, i[slug].summary),
      duties: list(e[slug].responsibilities, i[slug].responsibilities),
      qualifications: list(e[slug].requirements, i[slug].requirements),
    };
  });
}

function careersPage(): CareersPage {
  const e = en.pages.careers;
  const i = id.pages.careers;
  const t = (field: (d: typeof e) => string): Tx => both(e, i, field);
  return {
    meta: { title: t((d) => d.meta.title), description: t((d) => d.meta.description) },
    hero: {
      kicker: t((d) => d.hero.kicker),
      title: t((d) => d.hero.title),
      description: t((d) => d.hero.description),
      cta: t((d) => d.hero.cta),
      photo: {
        id: "/home/showroom/consult-corner.webp",
        alt: tx("The consultation corner in the SAJIWA showroom", "Sudut konsultasi di showroom SAJIWA"),
        focus: { x: 50, y: 60 },
      },
    },
    intro: {
      kicker: t((d) => d.intro.kicker),
      title: t((d) => d.intro.title),
      lead: t((d) => d.intro.lead),
      text: t((d) => d.intro.text),
      missionLabel: t((d) => d.intro.missionLabel),
      missions: titled(e.intro.missions, i.intro.missions),
      teamLabel: t((d) => d.intro.teamLabel),
      teamNote: t((d) => d.intro.teamNote),
    },
    values: {
      kicker: t((d) => d.values.kicker),
      title: t((d) => d.values.title),
      lead: t((d) => d.values.lead),
      items: e.values.items.map((v, n) => ({
        letter: v.letter,
        title: tx(v.title, i.values.items[n].title),
        behaviours: list(v.behaviours, i.values.items[n].behaviours),
        competencies: v.competencies.map((c, m) => ({ key: slugify(c.name), name: c.name, text: tx(c.text, i.values.items[n].competencies[m].text) })),
      })),
    },
    benefits: {
      kicker: t((d) => d.benefits.kicker),
      title: t((d) => d.benefits.title),
      lead: t((d) => d.benefits.lead),
      photo: { id: "/home/walkthrough/lounge.webp", alt: t((d) => d.benefits.imageAlt), focus: { x: 55, y: 50 } },
      items: titled(e.benefits.items, i.benefits.items),
      note: t((d) => d.benefits.note),
      example: BENEFITS_EXAMPLE,
    },
    process: { kicker: t((d) => d.process.kicker), title: t((d) => d.process.title), lead: t((d) => d.process.lead), steps: titled(e.process.steps, i.process.steps) },
    openings: {
      kicker: t((d) => d.openings.kicker),
      title: t((d) => d.openings.title),
      lead: t((d) => d.openings.lead),
      empty: { title: t((d) => d.openings.empty.title), text: t((d) => d.openings.empty.text) },
    },
    open: {
      title: t((d) => d.openings.open.title),
      text: t((d) => d.openings.open.text),
      message: t((d) => d.openings.open.message),
      subject: t((d) => d.openings.open.subject),
    },
    departments: (Object.keys(e.openings.departments) as (keyof typeof e.openings.departments)[]).map((key) => ({
      key,
      label: tx(e.openings.departments[key], i.openings.departments[key]),
    })),
    apply: {
      channels: [...APPLY_CHANNELS],
      whatsapp: "",
      email: CAREERS_EMAIL,
      formUrl: APPLY_FORM_URL,
      message: t((d) => d.openings.message),
      subject: t((d) => d.openings.subject),
    },
  };
}

function eventsPage(): EventsPage {
  const e = en.pages.events;
  const i = id.pages.events;
  const t = (field: (d: typeof e) => string): Tx => both(e, i, field);
  return {
    meta: { title: t((d) => d.meta.title), description: t((d) => d.meta.description) },
    hero: {
      kicker: t((d) => d.hero.kicker),
      title: t((d) => d.hero.title),
      description: t((d) => d.hero.description),
      photo: {
        id: "/home/events/arsitektour-sajiwa-6.webp",
        alt: tx("Guests in the glass meeting room at SAJIWA", "Para tamu di ruang rapat kaca SAJIWA"),
        focus: { x: 50, y: 62 },
      },
    },
    board: { kicker: t((d) => d.board.kicker), title: t((d) => d.board.title), empty: t((d) => d.board.empty), emptyNote: t((d) => d.board.emptyNote) },
    docs: { kicker: t((d) => d.docs.kicker), title: t((d) => d.docs.title) },
    follow: { kicker: t((d) => d.follow.kicker), heading: t((d) => d.follow.heading), message: t((d) => d.follow.message) },
    home: { title: both(en, id, (d) => d.homeEvents.title), description: both(en, id, (d) => d.homeEvents.description) },
  };
}

type ProjectCopy = { name: string; scope: string; spec?: string; text: string; alts: string[] };

function project(p: Project): ProjectContent {
  const e = (en.projects.items as Record<string, ProjectCopy>)[p.slug];
  const i = (id.projects.items as Record<string, ProjectCopy>)[p.slug];
  if (!e || !i) throw new Error(`Projects: no copy for "${p.slug}"`);
  return {
    slug: p.slug,
    brands: p.brands.map((b) => BRAND_IDS[b]),
    title: tx(e.name, i.name),
    scope: tx(e.scope, i.scope),
    text: tx(e.text, i.text),
    spec: tx(e.spec, i.spec),
    place: p.place ?? "",
    capacity: p.capacity ?? 0,
    products: p.products ?? [],
    photos: p.photos.map((photo, n) => ({ id: photo.src, alt: tx(e.alts[n], i.alts[n]), focus: focus(photo.position) })),
    covers: Object.fromEntries(Object.entries(p.cover ?? {}).map(([b, n]) => [BRAND_IDS[Number(b)], p.photos[n!].src])),
    featured: Boolean(p.featured),
    video: Boolean(p.video),
    videoBeside: p.videoBeside === undefined ? "" : p.photos[p.videoBeside].src,
  };
}

/** The order of PROJECTS is the order of every chapter. */
const projectOrder = (): ProjectOrder<string> => Object.fromEntries(BRAND_IDS.map((b, n) => [b, PROJECTS.filter((p) => p.brands.includes(n)).map((p) => p.slug)]));

function projectsPage(): ProjectsPage {
  const e = en.pages.projects;
  const i = id.pages.projects;
  const t = (field: (d: typeof e) => string): Tx => both(e, i, field);
  const more = (d: typeof en) => d.projects.more as Record<string, string[]>;
  const line = (d: typeof en, b: string) => (d.projects.brands as Record<string, string>)[b];
  return {
    meta: { title: t((d) => d.meta.title), description: t((d) => d.meta.description) },
    hero: {
      kicker: t((d) => d.hero.kicker),
      title: t((d) => d.hero.title),
      description: t((d) => d.hero.description),
      photo: { id: "/home/projects/sun-seeker-house/1.webp", alt: tx(en.projects.items["sun-seeker-house"].alts[0], id.projects.items["sun-seeker-house"].alts[0]), focus: { x: 50, y: 40 } },
    },
    opening: { kicker: t((d) => d.opening.kicker), title: t((d) => d.opening.title), text: t((d) => d.opening.text) },
    moreLabel: t((d) => d.chapters.more),
    brands: Object.fromEntries(
      BRAND_IDS.map((b, n) => [b, { line: tx(line(en, b), line(id, b)), more: (BRAND_MORE[n] ?? []).map((photo, k) => ({ id: photo.src, alt: tx(more(en)[b][k], more(id)[b][k]) })) }]),
    ),
    home: {
      title: both(en, id, (d) => d.projectOptions.bigTitle),
      stat: both(en, id, (d) => d.projectOptions.stat.label),
      cta: both(en, id, (d) => d.projectOptions.cta),
      itemCta: both(en, id, (d) => d.projectOptions.itemCta),
    },
  };
}

/** A field of both copies of a brand or piece; '' where a copy has none. */
const field = <T,>(e: T, i: T, of: (c: T) => string | undefined) => tx(of(e), of(i));

function brand(slug: string, n: number): BrandContent {
  const e = en.brandList.items[n] as BrandCopy;
  const i = id.brandList.items[n] as BrandCopy;
  const a = BRAND_ASSETS[slug];
  return {
    slug,
    name: e.name,
    group: FAMILY_IDS[a.family],
    category: tx(e.category, i.category),
    origin: field(e, i, (c) => c.origin),
    about: tx(e.about, i.about),
    collections: field(e, i, (c) => c.collections),
    more: field(e, i, (c) => c.more),
    logo: { id: `/brands/logos/${slug}.png`, alt: tx() },
    photo: { id: a.photo?.src ?? "", alt: tx(), focus: focus(a.photo?.position) },
    swatches: (a.swatches ?? []).map((sw) => ({ id: `/brands/swatches/${slug}/${sw.slug}.webp`, alt: tx(sw.name, sw.name) })),
    catalogues: a.catalogues.map((file, k) => ({ file: `/catalogues/${file}`, name: file, label: field(e, i, (c) => c.catalogues?.[k]) })),
  };
}

/** One piece in `products.items`; beyond name, text and alt every field is optional. */
type ProductCopy = { name: string; text: string; alt: string; galleryAlt?: string[]; story?: string[]; specs?: Partial<Record<(typeof SPEC_KEYS)[number], string>> };

function material(p: Product, n: number): MaterialContent {
  const e: ProductCopy = en.products.items[n];
  const i: ProductCopy = id.products.items[n];
  return {
    slug: p.slug,
    brand: p.brand === undefined ? "" : BRAND_IDS[p.brand],
    group: FAMILY_IDS[p.family],
    title: tx(e.name, i.name),
    text: tx(e.text, i.text),
    story: paragraphs(e.story, i.story),
    specs: Object.fromEntries(SPEC_KEYS.map((k) => [k, field(e, i, (c) => c.specs?.[k])])) as MaterialContent["specs"],
    photos: [
      { id: p.image, alt: tx(e.alt, i.alt), focus: focus(p.position) },
      ...(GALLERY[p.slug] ?? []).map((src, k) => ({ id: src, alt: tx(e.galleryAlt?.[k] ?? e.alt, i.galleryAlt?.[k] ?? i.alt), focus: { ...CENTER } })),
    ],
  };
}

function materialsPage(): MaterialsPage {
  const t = (of: (d: typeof en) => string): Tx => both(en, id, of);
  return {
    meta: { title: t((d) => d.pages.materials.meta.title), description: t((d) => d.pages.materials.meta.description) },
    title: t((d) => d.pages.materials.title),
    text: t((d) => d.pages.materials.text),
    closing: { title: t((d) => d.pages.materials.closing.title), text: t((d) => d.pages.materials.closing.text), cta: t((d) => d.pages.materials.closing.cta) },
    groups: FAMILY_IDS.map((key, n) => ({ key, label: t((d) => d.materials.items[n].name) })),
    onRequest: t((d) => d.products.onRequest),
    messages: {
      catalogue: t((d) => d.brandList.message),
      product: t((d) => d.products.message),
      sample: t((d) => d.products.sampleMessage),
      visit: t((d) => d.products.visitMessage),
      brand: t((d) => d.brandList.askMessage),
      brandCatalogue: t((d) => d.brandList.itemMessage),
    },
    home: {
      title: t((d) => d.materialOptions.bigTitle),
      stat: t((d) => d.materialOptions.stat.label),
      cta: t((d) => d.materialOptions.cta),
      itemCta: t((d) => d.materialOptions.itemCta),
    },
  };
}

const at = (id: string, alt: Tx = tx(), position?: string): FramedPhoto => ({ id, alt, focus: focus(position) });

function homePage(): HomePage {
  const t = (of: (d: typeof en) => string): Tx => both(en, id, of);
  // these photos are cut to a shape in an SVG, which has no alt text
  const plain = (name: string) => ({ id: `/home/intro/${name}.webp`, alt: tx() });
  const stops = ["arrival", "atrium", "stone-gallery", "wood-room", "lounge"];
  return {
    meta: { title: t((d) => d.meta.title), description: t((d) => d.meta.description) },
    hero: { title: t((d) => d.hero.title) },
    intro: {
      kicker: t((d) => d.intro.kicker),
      heading1: t((d) => d.intro.heading1),
      heading2: t((d) => d.intro.heading2),
      cta2: t((d) => d.intro.cta2),
      heading3: t((d) => d.intro.heading3),
      paragraph: t((d) => d.intro.paragraph),
      cta: t((d) => d.intro.cta),
      tall1: plain("entrance"),
      square1: plain("stone-gallery"),
      tall2: plain("atrium-stairs"),
      square2: plain("facade-sign"),
    },
    around: {
      kicker: t((d) => d.around.kicker),
      heading: t((d) => d.around.heading),
      description: t((d) => d.around.description),
      directions: t((d) => d.around.directions),
      siteLabel: t((d) => d.around.siteLabel),
      places: ["SPBU Pertamina BSB Barat", "Wisma BCA BSB", "Basilia Point BSB City", "Virgin Cake & Bakery BSB", "Suzuki BSB City", "Halmahera Music BSB"],
    },
    values: {
      tag: t((d) => d.values.tag),
      huge: t((d) => d.values.huge),
      description: t((d) => d.values.description),
      cta: t((d) => d.values.cta),
      items: titled(en.values.items, id.values.items),
      wide: at("/home/about/facade-grown.webp", t((d) => d.values.imageAlts[0]), "30% 50%"),
      tall: at("/home/values/sign-wall.webp", t((d) => d.values.imageAlts[1]), "45% 38%"),
    },
    walkthrough: { heading: t((d) => d.walkthrough.heading), stops: stops.map((name, n) => ({ label: t((d) => d.walkthrough.markers[n]), photo: at(`/home/walkthrough/${name}.webp`) })) },
  };
}

function aboutPage(): AboutPage {
  const e = en.pages.about;
  const i = id.pages.about;
  const t = (of: (d: typeof e) => string): Tx => both(e, i, of);
  const audiences: [string, string?][] = [
    ["/home/showroom/products/sintered-stone-panel-display.webp", "65% 50%"],
    ["/home/showroom/consult-corner.webp"],
    ["/home/showroom/products/timber-wall-and-ceiling-panelling.webp", "45% 50%"],
    ["/home/about/arrival-facade.webp", "62% 50%"],
    ["/home/showroom/lounge-table.webp", "52% 50%"],
    ["/home/materials/gallery/grey-decking-and-stair-treads-2.webp"],
  ];
  const building: [string, string?][] = [
    ["/home/about/facade-grown.webp", "50% 60%"],
    ["/home/about/entrance.webp", "50% 60%"],
    ["/home/about/exterior-bloom.webp", "40% 50%"],
    ["/home/about/arrival-empty.webp"],
    ["/home/about/atrium-empty.webp", "60% 50%"],
    ["/home/dim/atrium-stairs.webp"],
    ["/home/showroom/wood-doors.webp"],
  ];
  return {
    meta: { title: t((d) => d.meta.title), description: t((d) => d.meta.description) },
    hero: {
      kicker: t((d) => d.hero.kicker),
      title: t((d) => d.hero.title),
      description: t((d) => d.hero.description),
      photo: at("/home/about/facade-grown.webp", t((d) => d.building.imageAlts[0]), "50% 60%"),
    },
    intro: {
      kicker: t((d) => d.intro.kicker),
      title: t((d) => d.intro.title),
      lead: t((d) => d.intro.lead),
      text: t((d) => d.intro.text),
      name: {
        label: t((d) => d.intro.name.label),
        glossSa: t((d) => d.intro.name.gloss[0]),
        glossJiwa: t((d) => d.intro.name.gloss[1]),
        meaning: t((d) => d.intro.name.meaning),
        text: t((d) => d.intro.name.text),
      },
      letter: { label: t((d) => d.intro.letter.label), text: t((d) => d.intro.letter.text) },
      mark: { label: t((d) => d.intro.mark.label), text: t((d) => d.intro.mark.text) },
    },
    story: {
      kicker: t((d) => d.background.kicker),
      title: t((d) => d.background.title),
      statement: t((d) => d.background.statement),
      body: paragraphs(e.background.body, i.background.body),
      portrait: at("/home/intro/entrance.webp", t((d) => d.background.imageAlts[0])),
      square: at("/home/intro/stone-gallery.webp", t((d) => d.background.imageAlts[1])),
    },
    purpose: {
      kicker: t((d) => d.purpose.kicker),
      title: t((d) => d.purpose.title),
      intro: t((d) => d.purpose.intro),
      items: e.purpose.items.map((x, n) => ({ title: tx(x.word, i.purpose.items[n].word), text: tx(x.text, i.purpose.items[n].text) })),
    },
    audience: {
      kicker: t((d) => d.audience.kicker),
      title: t((d) => d.audience.title),
      intro: t((d) => d.audience.intro),
      items: e.audience.items.map((x, n) => {
        const y = i.audience.items[n];
        const [src, position] = audiences[n];
        return { name: tx(x.name, y.name), text: tx(x.text, y.text), photo: at(src, tx(x.alt, y.alt), position) };
      }),
    },
    building: {
      kicker: t((d) => d.building.kicker),
      title: t((d) => d.building.title),
      statement: t((d) => d.building.statement),
      text: t((d) => d.building.text),
      photos: building.map(([src, position], n) => at(src, t((d) => d.building.imageAlts[n]), position)),
    },
    closing: {
      kicker: t((d) => d.closing.kicker),
      title: t((d) => d.closing.title),
      text: t((d) => d.closing.text),
      cta: t((d) => d.closing.cta),
      next: t((d) => d.closing.next),
      nextPhoto: at("/home/about/samples.webp", t((d) => d.closing.nextImageAlt)),
    },
  };
}

function site(): SiteSettings {
  const t = (of: (d: typeof en) => string): Tx => both(en, id, of);
  return {
    contact: { ...CONTACT },
    nav: Object.fromEntries(NAV_KEYS.map((k) => [k, t((d) => d.nav[k])])) as SiteSettings["nav"],
    footer: {
      heading: t((d) => d.footer.heading),
      visit: t((d) => d.footer.visit),
      address: t((d) => d.footer.address),
      contact: t((d) => d.footer.contact),
      follow: t((d) => d.footer.follow),
      rights: t((d) => d.footer.rights),
      photo: at("/home/footer-dusk.webp", t((d) => d.footer.imageAlt), "50% 55%"),
    },
    booking: { label: t((d) => d.whatsapp.label), message: t((d) => d.whatsapp.message) },
  };
}

let made: Snapshot | undefined;

/** The built-in content, made once. */
export function builtin(): Snapshot {
  return (made ??= {
    source: "builtin",
    events: getEvents().map(event),
    roles: roles(),
    projects: PROJECTS.map(project),
    projectOrder: projectOrder(),
    brands: BRAND_IDS.map(brand),
    materials: PRODUCTS.map(material),
    careers: careersPage(),
    eventsPage: eventsPage(),
    projectsPage: projectsPage(),
    materialsPage: materialsPage(),
    homePage: homePage(),
    aboutPage: aboutPage(),
    site: site(),
    media: {},
  });
}
