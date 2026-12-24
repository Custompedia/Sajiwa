import en from "@/i18n/dictionaries/en.json";
import id from "@/i18n/dictionaries/id.json";
import { APPLY_CHANNELS, APPLY_FORM_URL, BENEFITS_EXAMPLE, CAREERS_EMAIL, ROLE_LOCATION, ROLES } from "@/lib/careers";
import { getEvents, type EventCopy, type EventEntry } from "@/lib/events";
import { BRAND_MORE, PROJECTS, type Project } from "@/lib/projects";
import { BRANDS } from "@shared/catalogue";
import { CENTER, slugify, tx, type CareersPage, type EventContent, type EventsPage, type Focus, type ProjectContent, type ProjectOrder, type ProjectsPage, type RoleContent, type Tx } from "@shared/content";
import type { Snapshot } from "./types";

/*
 * The content that ships with the site (src/lib/events.ts, src/lib/careers.ts, src/lib/projects.ts and the
 * dictionaries) in the CMS's shape. Two uses: what the website shows while the database cannot be read, and what admin/scripts/seed.mjs puts in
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
    brands: p.brands.map((b) => BRANDS[b]),
    title: tx(e.name, i.name),
    scope: tx(e.scope, i.scope),
    text: tx(e.text, i.text),
    spec: tx(e.spec, i.spec),
    place: p.place ?? "",
    capacity: p.capacity ?? 0,
    products: p.products ?? [],
    photos: p.photos.map((photo, n) => ({ id: photo.src, alt: tx(e.alts[n], i.alts[n]), focus: focus(photo.position) })),
    covers: Object.fromEntries(Object.entries(p.cover ?? {}).map(([b, n]) => [BRANDS[Number(b)], p.photos[n!].src])),
    featured: Boolean(p.featured),
    video: Boolean(p.video),
    videoBeside: p.videoBeside === undefined ? "" : p.photos[p.videoBeside].src,
  };
}

/** The order of PROJECTS is the order of every chapter. */
const projectOrder = (): ProjectOrder<string> => Object.fromEntries(BRANDS.map((b, n) => [b, PROJECTS.filter((p) => p.brands.includes(n)).map((p) => p.slug)]));

function projectsPage(): ProjectsPage {
  const e = en.pages.projects;
  const i = id.pages.projects;
  const t = (field: (d: typeof e) => string): Tx => both(e, i, field);
  const more = (d: typeof en) => d.projects.more as Record<string, string[]>;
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
      BRANDS.map((b, n) => [b, { line: both(en, id, (d) => d.projects.brands[b]), more: (BRAND_MORE[n] ?? []).map((photo, k) => ({ id: photo.src, alt: tx(more(en)[b][k], more(id)[b][k]) })) }]),
    ) as ProjectsPage["brands"],
    home: {
      title: both(en, id, (d) => d.projectOptions.bigTitle),
      stat: both(en, id, (d) => d.projectOptions.stat.label),
      cta: both(en, id, (d) => d.projectOptions.cta),
      itemCta: both(en, id, (d) => d.projectOptions.itemCta),
    },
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
    careers: careersPage(),
    eventsPage: eventsPage(),
    projectsPage: projectsPage(),
    media: {},
  });
}
