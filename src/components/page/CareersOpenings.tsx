import type { Dictionary } from "@/i18n/dictionaries";
import { Arrow } from "@/components/ui/PillButton";
import type { ApplyLink } from "@/lib/careers";
import { Kicker, Mixed } from "./About.parts";
import { AboutMotion } from "./About.motion";
import { RoleHash } from "./RoleHash";

type Copy = Dictionary["pages"]["careers"]["openings"];

export type OpeningRow = {
  /** Anchor id, posisi-<slug>. */
  id: string;
  title: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  /** Department · type · arrangement · location, already in the page's language. */
  meta: string[];
  /** Core competencies (English names, as in the core values document). */
  competencies: string[];
  posted: string;
  example: boolean;
  apply: ApplyLink[];
};

type Props = {
  t: Copy;
  roles: OpeningRow[];
  /** Links for the open application under the list. */
  open: ApplyLink[];
};

/**
 * Open roles on white, kept calm like the brand list: a count beside the
 * title, then one row per role (serif title, its facts in small sans, a plus
 * that turns into a minus). A row opens in place (<details>, no script
 * needed) to the summary, what you will do, what we look for, and the ways to
 * apply. Under the list, the open application. With no roles, a short
 * note takes the list's place.
 */
export function CareersOpenings({ t, roles, open }: Props) {
  return (
    <AboutMotion id="posisi" className="relative scroll-mt-8 bg-white pt-32 pb-32 text-ink [interpolate-size:allow-keywords] max-lg:pt-24 max-lg:pb-24 max-md:pt-20 max-md:pb-20">
      <RoleHash />
      <div className="wrapper">
        <div className="grid grid-cols-12 gap-x-10 gap-y-6 max-lg:grid-cols-1">
          <div className="col-span-7 max-lg:col-span-1">
            <Kicker className="text-terracotta">{t.kicker}</Kicker>
            <h2 className="ab-title heading-2 mt-6">
              <Mixed text={t.title} />
            </h2>
          </div>
          <div className="col-span-4 col-start-9 self-end max-lg:col-span-1 max-lg:col-start-1">
            <p className="ab-lines paragraph text-ink/70">{t.lead}</p>
            {roles.length > 0 && <p className="ab-rise kicker mt-6 text-[0.75rem] text-neutral-600">{t.count.replace("{n}", String(roles.length))}</p>}
          </div>
        </div>

        {roles.length > 0 ? (
          <div className="mt-20 border-b border-ink/15 max-md:mt-14">
            {roles.map((role) => (
              <details
                key={role.id}
                id={role.id}
                data-role=""
                className="ab-rise group scroll-mt-28 border-t border-ink/15 [&::details-content]:h-0 [&::details-content]:overflow-clip [&::details-content]:transition-[height,content-visibility] [&::details-content]:duration-700 [&::details-content]:ease-(--ease-sajiwa) [&::details-content]:[transition-behavior:allow-discrete] open:[&::details-content]:h-auto"
              >
                <summary className="grid cursor-pointer list-none grid-cols-12 items-center gap-x-10 gap-y-3 py-9 max-lg:grid-cols-[1fr_auto] max-md:py-7 [&::-webkit-details-marker]:hidden">
                  <span className="col-span-6 flex flex-wrap items-center gap-x-4 gap-y-2 max-lg:col-span-1">
                    <span className="font-heading text-[clamp(1.625rem,2.6vw,2.5rem)] leading-[1.1] transition-colors duration-300 group-hover:text-terracotta">{role.title}</span>
                    {role.example && (
                      <span className="rounded-full border border-ink/25 px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-[0.16em] text-neutral-600 uppercase">{t.example}</span>
                    )}
                  </span>
                  <span className="col-span-5 text-[0.875rem] leading-[1.5] text-ink/70 max-lg:col-span-1 max-lg:row-start-2">{role.meta.join(" · ")}</span>
                  {/* plus that turns into a minus */}
                  <span aria-hidden className="relative col-span-1 size-11 justify-self-end rounded-full border border-ink/20 transition-colors duration-300 group-hover:border-ink max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1">
                    <span className="absolute top-1/2 left-1/2 h-px w-3.5 -translate-1/2 bg-current" />
                    <span className="absolute top-1/2 left-1/2 h-3.5 w-px -translate-1/2 bg-current transition-transform duration-500 ease-(--ease-sajiwa) group-open:scale-y-0" />
                  </span>
                </summary>

                <div className="grid grid-cols-12 gap-x-10 gap-y-10 pb-14 max-lg:grid-cols-1 max-md:pb-10">
                  <div className="col-span-6 max-lg:col-span-1">
                    <p className="heading-3 max-w-[28ch] font-light max-md:text-[1.375rem]">{role.summary}</p>
                    {role.competencies.length > 0 && (
                      <>
                        <p className="mt-8 text-[0.875rem] leading-[1.4] font-semibold">{t.competencies}</p>
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {role.competencies.map((c, i) => (
                            <li key={i} className="rounded-full border border-ink/20 px-3 py-1 text-[0.8125rem] leading-snug text-ink/80">
                              {c}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    <p className="small mt-8 text-neutral-600">{role.posted}</p>
                  </div>
                  <div className="col-span-6 grid grid-cols-2 gap-x-10 gap-y-8 max-lg:col-span-1 max-md:grid-cols-1">
                    <List title={t.responsibilities} items={role.responsibilities} />
                    <List title={t.requirements} items={role.requirements} />
                  </div>
                  <div className="col-span-6 col-start-7 max-lg:col-span-1 max-lg:col-start-1">
                    <p className="kicker text-[0.75rem] text-neutral-600">{t.apply}</p>
                    <ApplyButtons links={role.apply} labels={t.channels} className="mt-5" />
                  </div>
                </div>
              </details>
            ))}
          </div>
        ) : (
          <div className="ab-rise mt-20 border-y border-ink/15 py-14 max-md:mt-14 max-md:py-10">
            <h3 className="heading-3">{t.empty.title}</h3>
            <p className="paragraph mt-4 max-w-[34rem] text-ink/70">{t.empty.text}</p>
          </div>
        )}

        {/* the open application */}
        <div className="ab-rise mt-24 grid grid-cols-12 items-end gap-x-10 gap-y-8 border border-ink/15 px-14 py-16 max-lg:grid-cols-1 max-lg:px-10 max-lg:py-12 max-md:mt-16 max-md:px-6 max-md:py-10">
          <div className="col-span-7 max-lg:col-span-1">
            <h3 className="font-heading text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.08] font-light">{t.open.title}</h3>
            <p className="paragraph mt-5 max-w-[34rem] text-ink/70">{t.open.text}</p>
          </div>
          <ApplyButtons links={open} labels={t.channels} className="col-span-5 lg:justify-end" />
        </div>
      </div>
    </AboutMotion>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="text-[0.875rem] leading-[1.4] font-semibold">{title}</h4>
      <ul className="mt-4 flex flex-col gap-2.5">
        {items.map((item, i) => (
          <li key={i} className="relative pl-4 text-[0.9375rem] leading-[1.55] text-ink/75 before:absolute before:top-[0.68em] before:left-0 before:h-px before:w-2 before:bg-ink/40">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The ways to apply, as the client has not chosen one yet: the first is the
 * filled main button, the rest outlined. A channel without a link (the form,
 * until its URL is set) shows as not available yet.
 */
function ApplyButtons({ links, labels, className = "" }: { links: ApplyLink[]; labels: Copy["channels"]; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {links.map(({ channel, href, external }, i) => {
        const tone = i === 0 ? "border-charcoal bg-charcoal text-white hover:bg-transparent hover:text-charcoal" : "btn-dark";
        if (!href)
          return (
            <span key={channel} aria-disabled className="btn btn-dark cursor-not-allowed opacity-40">
              {labels.formSoon}
            </span>
          );
        return (
          <a key={channel} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`btn ${tone}`}>
            {labels[channel]}
            <Arrow />
          </a>
        );
      })}
    </div>
  );
}
