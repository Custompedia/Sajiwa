import { blankAboutPage, blankBrand, blankCareersPage, blankEvent, blankEventsPage, blankHomePage, blankMaterial, blankMaterialsPage, blankProject, blankProjectsPage, blankRole, blankSiteSettings, CENTER, tx, validDate, validWibIso, type AboutPage, type BrandContent, type CareersPage, type EventContent, type EventsPage, type HomePage, type MaterialContent, type MaterialsPage, type ProjectContent, type ProjectsPage, type RoleContent, type SiteSettings } from "@shared/content";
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
const BRAND_PART = { line: tx(), more: [wide] };
const BRAND = { ...blankBrand(), swatches: [wide], catalogues: [{ file: "", name: "", label: tx() }] };
const MATERIAL = { ...blankMaterial(), photos: [{ ...wide, focus: CENTER }] };
const MATERIALS_PAGE = { ...blankMaterialsPage(), groups: [{ key: "", label: tx() }] };
const HOME = (() => {
  const p = blankHomePage();
  return { ...p, values: { ...p.values, items: [titled] }, walkthrough: { ...p.walkthrough, stops: [{ label: tx(), photo: { ...wide, focus: CENTER } }] } };
})();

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
export const asProject = (v: unknown) => (isObject(v) && v.slug ? (fill(PROJECT, v) as ProjectContent) : null);
export const asBrand = (v: unknown) => (isObject(v) && v.slug ? (fill(BRAND, v) as BrandContent) : null);
export const asMaterial = (v: unknown) => (isObject(v) && v.slug ? (fill(MATERIAL, v) as MaterialContent) : null);
/** A text the page does not have yet is the one that ships with the site. */
export const asCareersPage = (v: unknown) => (isObject(v) ? (fill(CAREERS, v, builtin().careers) as CareersPage) : null);
export const asEventsPage = (v: unknown) => (isObject(v) ? (fill(blankEventsPage(), v, builtin().eventsPage) as EventsPage) : null);
export const asMaterialsPage = (v: unknown) => (isObject(v) ? (fill(MATERIALS_PAGE, v, builtin().materialsPage) as MaterialsPage) : null);
export const asSiteSettings = (v: unknown) => (isObject(v) ? (fill(blankSiteSettings(), v, builtin().site) as SiteSettings) : null);

/** A list the layout has a fixed number of places for: the one that ships with the site when the number is off. */
const exactly = <T,>(list: T[], standard: T[]) => (list.length === standard.length ? list : standard);

export function asHomePage(v: unknown): HomePage | null {
  if (!isObject(v)) return null;
  const standard = builtin().homePage;
  const p = fill(HOME, v, standard) as HomePage;
  return { ...p, around: { ...p.around, places: exactly(p.around.places, standard.around.places) } };
}
export function asAboutPage(v: unknown): AboutPage | null {
  if (!isObject(v)) return null;
  const standard = builtin().aboutPage;
  const p = fill(blankAboutPage(), v, standard) as AboutPage;
  return {
    ...p,
    purpose: { ...p.purpose, items: exactly(p.purpose.items, standard.purpose.items) },
    audience: { ...p.audience, items: exactly(p.audience.items, standard.audience.items) },
    building: { ...p.building, photos: exactly(p.building.photos, standard.building.photos) },
  };
}
export function asProjectsPage(v: unknown): ProjectsPage | null {
  if (!isObject(v)) return null;
  const brands = isObject(v.brands) ? v.brands : builtin().projectsPage.brands;
  // one part per brand, whichever brands there are
  return { ...(fill(blankProjectsPage(), v, builtin().projectsPage) as ProjectsPage), brands: Object.fromEntries(Object.entries(brands).map(([b, part]) => [b, fill(BRAND_PART, part)])) as ProjectsPage["brands"] };
}
