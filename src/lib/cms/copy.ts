import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { lines, type CareersPage, type EventsPage, type ProjectsPage, type TitledText } from "@shared/content";

/*
 * The CMS's page settings in one language, laid over the dictionary sections they replace: components keep taking a
 * dictionary section, with the CMS's text in it and the interface labels still from the dictionary.
 */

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
