import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { lines, paragraphs, type AboutPage, type CareersPage, type EventsPage, type HomePage, type ProjectsPage, type SiteSettings, type TitledText } from "@shared/content";

/*
 * The CMS's page settings in one language, laid over the dictionary sections they replace: components keep taking a
 * dictionary section, with the CMS's text in it and the interface labels still from the dictionary.
 */

type About = Dictionary["pages"]["about"];
type Careers = Dictionary["pages"]["careers"];
type Events = Dictionary["pages"]["events"];
type Projects = Dictionary["pages"]["projects"];

const titled = (items: TitledText[], lang: Locale) => items.map((x) => ({ title: x.title[lang], text: x.text[lang] }));

export function careersCopy(p: Careers, c: CareersPage, lang: Locale): Careers {
  const other: Locale = lang === "en" ? "id" : "en";
  return {
    ...p,
    meta: { title: c.meta.title[lang], description: c.meta.description[lang] },
    hero: { ...p.hero, kicker: c.hero.kicker[lang], title: c.hero.title[lang], description: c.hero.description[lang], cta: c.hero.cta[lang] },
    intro: {
      ...p.intro,
      kicker: c.intro.kicker[lang],
      title: c.intro.title[lang],
      lead: c.intro.lead[lang],
      text: c.intro.text[lang],
      missionLabel: c.intro.missionLabel[lang],
      missions: titled(c.intro.missions, lang),
      teamLabel: c.intro.teamLabel[lang],
      teamNote: c.intro.teamNote[lang],
    },
    values: {
      ...p.values,
      kicker: c.values.kicker[lang],
      title: c.values.title[lang],
      lead: c.values.lead[lang],
      items: c.values.items.map((v) => ({
        letter: v.letter,
        title: v.title[lang],
        alt: v.title[other],
        behaviours: lines(v.behaviours[lang]),
        competencies: v.competencies.map((k) => ({ name: k.name, text: k.text[lang] })),
      })),
    },
    benefits: {
      ...p.benefits,
      kicker: c.benefits.kicker[lang],
      title: c.benefits.title[lang],
      lead: c.benefits.lead[lang],
      imageAlt: c.benefits.photo.alt[lang],
      note: c.benefits.note[lang],
      items: titled(c.benefits.items, lang),
    },
    process: { ...p.process, kicker: c.process.kicker[lang], title: c.process.title[lang], lead: c.process.lead[lang], steps: titled(c.process.steps, lang) },
    openings: {
      ...p.openings,
      kicker: c.openings.kicker[lang],
      title: c.openings.title[lang],
      lead: c.openings.lead[lang],
      message: c.apply.message[lang],
      subject: c.apply.subject[lang],
      empty: { title: c.openings.empty.title[lang], text: c.openings.empty.text[lang] },
      open: { title: c.open.title[lang], text: c.open.text[lang], message: c.open.message[lang], subject: c.open.subject[lang] },
    },
  };
}

/** The label of a department; undefined for a key the page does not have. */
export const departmentLabel = (c: CareersPage, key: string, lang: Locale) => c.departments.find((d) => d.key === key)?.label[lang];

/** The names of the competencies behind these keys, without the ones the page does not have. */
export function competencyNames(c: CareersPage, keys: string[]) {
  const all = c.values.items.flatMap((v) => v.competencies);
  return keys.map((key) => all.find((k) => k.key === key)?.name).filter((name) => name !== undefined);
}

export function eventsCopy(p: Events, c: EventsPage, lang: Locale): Events {
  return {
    ...p,
    meta: { title: c.meta.title[lang], description: c.meta.description[lang] },
    hero: { ...p.hero, kicker: c.hero.kicker[lang], title: c.hero.title[lang], description: c.hero.description[lang] },
    board: { ...p.board, kicker: c.board.kicker[lang], title: c.board.title[lang], empty: c.board.empty[lang], emptyNote: c.board.emptyNote[lang] },
    docs: { ...p.docs, kicker: c.docs.kicker[lang], title: c.docs.title[lang] },
    follow: { ...p.follow, kicker: c.follow.kicker[lang], heading: c.follow.heading[lang], message: c.follow.message[lang] },
  };
}

/** The events part of the home page (t.homeEvents). */
export const homeEventsCopy = (h: Dictionary["homeEvents"], c: EventsPage, lang: Locale): Dictionary["homeEvents"] => ({ ...h, title: c.home.title[lang], description: c.home.description[lang] });

export function projectsCopy(p: Projects, c: ProjectsPage, lang: Locale): Projects {
  return {
    ...p,
    meta: { title: c.meta.title[lang], description: c.meta.description[lang] },
    hero: { ...p.hero, kicker: c.hero.kicker[lang], title: c.hero.title[lang], description: c.hero.description[lang] },
    opening: { ...p.opening, kicker: c.opening.kicker[lang], title: c.opening.title[lang], text: c.opening.text[lang] },
    chapters: { ...p.chapters, more: c.moreLabel[lang] },
  };
}

/** The parts of the home page with only text; the walkthrough's stops carry their photos (see the page). */
export function homeCopy(d: Dictionary, c: HomePage, lang: Locale): Pick<Dictionary, "hero" | "intro" | "around" | "values"> {
  const { intro, around, values } = c;
  return {
    hero: { ...d.hero, title: c.hero.title[lang] },
    intro: {
      kicker: intro.kicker[lang],
      heading1: intro.heading1[lang],
      heading2: intro.heading2[lang],
      heading3: intro.heading3[lang],
      paragraph: intro.paragraph[lang],
      cta: intro.cta[lang],
      cta2: intro.cta2[lang],
    },
    around: { kicker: around.kicker[lang], siteLabel: around.siteLabel[lang], heading: around.heading[lang], description: around.description[lang], directions: around.directions[lang] },
    values: {
      tag: values.tag[lang],
      huge: values.huge[lang],
      description: values.description[lang],
      cta: values.cta[lang],
      imageAlts: [values.wide.alt[lang], values.tall.alt[lang]],
      items: titled(values.items, lang),
    },
  };
}

export function aboutCopy(p: About, c: AboutPage, lang: Locale): About {
  const { intro, story, purpose, audience, building, closing } = c;
  return {
    meta: { title: c.meta.title[lang], description: c.meta.description[lang] },
    hero: { kicker: c.hero.kicker[lang], title: c.hero.title[lang], description: c.hero.description[lang] },
    intro: {
      kicker: intro.kicker[lang],
      title: intro.title[lang],
      lead: intro.lead[lang],
      text: intro.text[lang],
      name: { ...p.intro.name, label: intro.name.label[lang], gloss: [intro.name.glossSa[lang], intro.name.glossJiwa[lang]], meaning: intro.name.meaning[lang], text: intro.name.text[lang] },
      letter: { label: intro.letter.label[lang], text: intro.letter.text[lang] },
      mark: { label: intro.mark.label[lang], text: intro.mark.text[lang] },
    },
    background: { kicker: story.kicker[lang], title: story.title[lang], statement: story.statement[lang], body: paragraphs(story.body[lang]), imageAlts: [story.portrait.alt[lang], story.square.alt[lang]] },
    building: { kicker: building.kicker[lang], title: building.title[lang], statement: building.statement[lang], text: building.text[lang], imageAlts: building.photos.map((x) => x.alt[lang]) },
    purpose: { kicker: purpose.kicker[lang], title: purpose.title[lang], intro: purpose.intro[lang], items: purpose.items.map((x) => ({ word: x.title[lang], text: x.text[lang] })) },
    audience: { kicker: audience.kicker[lang], title: audience.title[lang], intro: audience.intro[lang], items: audience.items.map((x) => ({ name: x.name[lang], text: x.text[lang], alt: x.photo.alt[lang] })) },
    closing: { kicker: closing.kicker[lang], title: closing.title[lang], text: closing.text[lang], cta: closing.cta[lang], next: closing.next[lang], nextImageAlt: closing.nextPhoto.alt[lang] },
  };
}

/** The menu: its pages as the CMS names them, its own controls from the dictionary. */
export function navCopy(d: Dictionary["nav"], { nav }: SiteSettings, lang: Locale): Dictionary["nav"] {
  return { ...d, home: nav.home[lang], about: nav.about[lang], materials: nav.materials[lang], projects: nav.projects[lang], events: nav.events[lang], careers: nav.careers[lang] };
}
