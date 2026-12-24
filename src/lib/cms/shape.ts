import { BRANDS, MATERIALS } from "@shared/catalogue";
import { blankCareersPage, blankEvent, blankEventsPage, blankProject, blankProjectsPage, blankRole, CENTER, tx, validDate, validWibIso, type CareersPage, type EventContent, type EventsPage, type ProjectContent, type ProjectsPage, type RoleContent } from "@shared/content";
import { builtin } from "./builtin";

/*
 * Published content keeps the shape it had when it was published. When a later release adds a field, older rows lack
 * it: these functions complete them, so the pages can rely on every field being there.
 */

const titled = { title: tx(), text: tx() };
const wide = { id: "", alt: tx() };

/** The blank documents, with each list holding one blank item: the shape of all its items. */
const EVENT = {
  ...blankEvent(),
  sections: [{ title: tx(), text: tx(), list: tx() }],
  gallery: [wide],
  sessions: [{ name: "", startsAt: "", endsAt: "", format: "offline", speakers: [] }],
  hosts: [{ name: "", instagram: "", url: "" }],
};
const CAREERS = (() => {
  const p = blankCareersPage();
  return {
    ...p,
    intro: { ...p.intro, missions: [titled] },
    values: { ...p.values, items: [{ letter: "", title: tx(), behaviours: tx(), competencies: [{ key: "", name: "", text: tx() }] }] },
    benefits: { ...p.benefits, items: [titled] },
    process: { ...p.process, steps: [titled] },
    departments: [{ key: "", label: tx() }],
  };
})();
const PROJECT = { ...blankProject(), photos: [{ ...wide, focus: CENTER }] };
const PROJECTS_PAGE = { ...blankProjectsPage(), brands: Object.fromEntries(BRANDS.map((b) => [b, { line: tx(), more: [wide] }])) };

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

/** `value` with everything `shape` has and it lacks: from `defaults` where given, else blank. Extra fields stay. */
function fill(shape: unknown, value: unknown, defaults?: unknown): unknown {
  if (value === undefined && defaults !== undefined) return defaults;
  if (Array.isArray(shape)) return Array.isArray(value) ? (shape.length ? value.map((v) => fill(shape[0], v)) : value) : [];
  if (isObject(shape)) {
    const given = isObject(value) ? value : {};
    const base = isObject(defaults) ? defaults : {};
    return { ...given, ...Object.fromEntries(Object.entries(shape).map(([k, s]) => [k, fill(s, given[k], base[k])])) };
  }
  return typeof value === typeof shape ? value : shape;
}

/** Null when it cannot be shown at all: no address or no real start. */
export function asEvent(v: unknown): EventContent | null {
  if (!isObject(v) || !v.slug || typeof v.startsAt !== "string" || !validWibIso(v.startsAt)) return null;
  const e = fill(EVENT, v) as EventContent;
  return { ...e, endsAt: validWibIso(e.endsAt) ? e.endsAt : "", sessions: e.sessions.filter((s) => validWibIso(s.startsAt) && validWibIso(s.endsAt)) };
}
export function asRole(v: unknown): RoleContent | null {
  if (!isObject(v) || !v.slug || typeof v.posted !== "string" || !validDate(v.posted)) return null;
  return fill(blankRole(), v) as RoleContent;
}
/** A brand or piece that has left the catalogue since is left out. */
export function asProject(v: unknown): ProjectContent | null {
  if (!isObject(v) || !v.slug) return null;
  const p = fill(PROJECT, v) as ProjectContent;
  return { ...p, brands: p.brands.filter((b) => BRANDS.includes(b)), products: p.products.filter((s) => MATERIALS.some((m) => m.slug === s)) };
}
/** A text the page does not have yet is the one that ships with the site. */
export const asCareersPage = (v: unknown) => (isObject(v) ? (fill(CAREERS, v, builtin().careers) as CareersPage) : null);
export const asEventsPage = (v: unknown) => (isObject(v) ? (fill(blankEventsPage(), v, builtin().eventsPage) as EventsPage) : null);
export const asProjectsPage = (v: unknown) => (isObject(v) ? (fill(PROJECTS_PAGE, v, builtin().projectsPage) as ProjectsPage) : null);
