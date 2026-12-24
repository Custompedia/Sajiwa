import type { CareersPage, EventContent, EventsPage, MediaMeta, RoleContent } from "@shared/content";

/** Everything the website shows from the CMS: the published copies only. */
export type Snapshot = {
  /** "builtin": the content that ships with the site, shown while the database cannot be read. */
  source: "cms" | "builtin";
  /** The database is there but does not answer: this may be out of date, so "not in here" does not mean "gone". */
  outage?: true;
  events: EventContent[];
  roles: RoleContent[];
  careers: CareersPage;
  eventsPage: EventsPage;
  /** Size, colour and widths of every library photo the content uses, by media id. */
  media: Record<string, MediaMeta>;
};
