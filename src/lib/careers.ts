import { whatsappHref } from "@/lib/contact";

/*
 * Careers. One entry per open role; the text that changes per language
 * (title, summary, duties, requirements) lives in the dictionaries under
 * `pages.careers.roles.<slug>`.
 *
 * The page is a skeleton for the client (Dec 2026): every role below is an
 * example and shows an "Example" tag. Replace them with real roles, or empty
 * ROLES to show the "no openings" state.
 */

export type Department = "sales" | "partnership" | "project" | "operations" | "design";
export type JobType = "fullTime" | "partTime" | "internship";
/** "field": the showroom and visits to studios and sites. */
export type Arrangement = "onsite" | "field" | "hybrid";

/**
 * The core competencies from SAJIWA's core values (Ikigai Consulting, "Core
 * Competency"), grouped by value. The names stay in English in both languages,
 * as in the document; their meaning is in `pages.careers.values.items`.
 */
export type Competency =
  | "Creative Thinking"
  | "Problem Solving"
  | "Optimistic"
  | "Accountability"
  | "Learning Agility"
  | "Empathic Listening"
  | "Consultative Communication"
  | "Assertive Communication";

export type Role = {
  /** Anchor of the role on the page, #posisi-<slug>. Do not change once shared. */
  slug: string;
  department: Department;
  type: JobType;
  arrangement: Arrangement;
  /** The competencies the role leans on most, shown under its summary. */
  competencies: Competency[];
  /** ISO date the role was posted, newest first on the page. */
  posted: string;
  /** Placeholder for the client pitch, not a real opening. */
  example?: true;
};

export const ROLES: Role[] = [
  { slug: "material-consultant", department: "sales", type: "fullTime", arrangement: "onsite", competencies: ["Empathic Listening", "Consultative Communication"], posted: "2026-12-15", example: true },
  { slug: "project-coordinator", department: "project", type: "fullTime", arrangement: "onsite", competencies: ["Problem Solving", "Accountability"], posted: "2026-12-15", example: true },
  { slug: "architect-relations", department: "partnership", type: "fullTime", arrangement: "field", competencies: ["Consultative Communication", "Assertive Communication"], posted: "2026-12-10", example: true },
  { slug: "showroom-admin", department: "operations", type: "fullTime", arrangement: "onsite", competencies: ["Accountability", "Empathic Listening"], posted: "2026-12-10", example: true },
  { slug: "architecture-interior-intern", department: "design", type: "internship", arrangement: "onsite", competencies: ["Learning Agility", "Creative Thinking"], posted: "2026-12-05", example: true },
];

/** Every role works from the showroom. */
export const ROLE_LOCATION = "BSB City, Semarang";

/** Anchor id of a role on the careers page. */
export const roleAnchor = (slug: string) => `posisi-${slug}`;

/*
 * How to apply. The client has not chosen yet, so all three are built: remove
 * the ones not used from APPLY_CHANNELS (the first is the main button).
 */
export type ApplyChannel = "whatsapp" | "email" | "form";
export const APPLY_CHANNELS: ApplyChannel[] = ["whatsapp", "email", "form"];

/** Placeholder until the client confirms the address. */
export const CAREERS_EMAIL = "careers@sajiwa.co.id";

/** Google Form for applications. While empty, the form button shows as not available yet. */
export const APPLY_FORM_URL = "";

/** The benefits are examples until the owner confirms them: shows a small note under the list. */
export const BENEFITS_EXAMPLE = true;

export type ApplyLink = { channel: ApplyChannel; href: string | null; external: boolean };

/** One link per channel, carrying the role (or the open application) in the message. */
export function applyLinks({ message, subject }: { message: string; subject: string }): ApplyLink[] {
  return APPLY_CHANNELS.map((channel) => {
    switch (channel) {
      case "whatsapp":
        return { channel, href: whatsappHref(message), external: true };
      case "email":
        return {
          channel,
          href: `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
          external: false,
        };
      case "form":
        return { channel, href: APPLY_FORM_URL || null, external: true };
    }
  });
}
