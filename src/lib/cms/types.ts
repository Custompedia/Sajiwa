import type { AboutPage, BrandContent, CareersPage, EventContent, EventsPage, HomePage, MaterialContent, MaterialsPage, MediaMeta, ProjectContent, ProjectOrder, ProjectsPage, RoleContent, SiteSettings } from "@shared/content";

/** Everything the website shows from the CMS: the published copies only. */
export type Snapshot = {
  /** "builtin": the content that ships with the site, shown while the database cannot be read. */
  source: "cms" | "builtin";
  /** The database is there but does not answer: this may be out of date, so "not in here" does not mean "gone". */
  outage?: true;
  events: EventContent[];
  roles: RoleContent[];
  /** In the order of the site: chapter by chapter, each project once. */
  projects: ProjectContent[];
  /** Per brand, the slugs of its projects in the order of its chapter. */
  projectOrder: ProjectOrder<string>;
  /** In the order of the site. */
  brands: BrandContent[];
  /** In the order of the site: a piece's place is the number on its card. */
  materials: MaterialContent[];
  careers: CareersPage;
  eventsPage: EventsPage;
  projectsPage: ProjectsPage;
  materialsPage: MaterialsPage;
  homePage: HomePage;
  aboutPage: AboutPage;
  /** Contact details, menu and footer, on every page. */
  site: SiteSettings;
  /** Size, colour and widths of every library photo the content uses, by media id. */
  media: Record<string, MediaMeta>;
};
