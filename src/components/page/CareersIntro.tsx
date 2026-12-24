import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { AboutMotion } from "./About.motion";

type Props = { t: Dictionary["pages"]["careers"]["intro"] };

/**
 * Vision and mission on white, text only (from SAJIWA's vision, mission and
 * core values document): the vision as the serif title, its strategic
 * meaning as the lead beside what the name means for the team, then the
 * first four missions in a row under a hairline. The fifth, about the team
 * itself, closes the section on its own, larger, as the bridge to the rest of
 * the careers page.
 */
export function CareersIntro({ t }: Props) {
  // undefined only in the preview of a draft without missions
  const team = t.missions.at(-1);
  const missions = t.missions.slice(0, -1);
  const number = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <AboutMotion id="bekerja" className="relative overflow-x-clip bg-white pt-28 pb-28 text-ink max-lg:pt-24 max-lg:pb-20 max-md:pt-20 max-md:pb-16">
      <div className="wrapper">
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <h2 className="ab-title mt-6 max-w-[24ch] font-heading text-balance text-[clamp(2.5rem,5.4vw,5.75rem)] leading-[1.02] font-light tracking-[-0.02em]">
          <Mixed text={t.title} />
        </h2>

        <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-6 max-md:mt-10 max-md:grid-cols-1">
          <p className="ab-lines heading-3 col-span-7 font-light max-lg:col-span-8 max-md:col-span-1">{t.lead}</p>
          <p className="ab-lines paragraph col-span-4 col-start-9 self-end text-ink/70 max-lg:col-span-8 max-lg:col-start-1 max-lg:max-w-[34rem] max-md:col-span-1">{t.text}</p>
        </div>

        <div className="ab-rule mt-20 h-px origin-left bg-ink/15 max-md:mt-14" />
        <p className="ab-rise kicker mt-10 text-[0.75rem] text-neutral-600">{t.missionLabel}</p>
        <ol className="mt-8 grid grid-cols-4 gap-x-10 gap-y-12 max-xl:grid-cols-2 max-md:grid-cols-1 max-md:gap-y-10">
          {missions.map((mission, i) => (
            <li key={i} className="ab-rise flex flex-col">
              <span aria-hidden className="font-heading text-[clamp(2.5rem,3.6vw,3.5rem)] leading-none font-light text-ink/25">
                {number(i)}
              </span>
              <h3 className="mt-6 font-heading text-[1.5rem] leading-[1.18]">{mission.title}</h3>
              <p className="mt-4 max-w-[24rem] text-[0.9375rem] leading-[1.6] text-ink/70">{mission.text}</p>
            </li>
          ))}
        </ol>

        {/* the fifth mission is the team's own: it leads into the rest of the page */}
        {team && (
          <div className="ab-rise mt-24 grid grid-cols-12 gap-x-10 gap-y-6 border-t border-ink/15 pt-12 max-md:mt-16 max-md:grid-cols-1 max-md:pt-10">
            <div className="col-span-3 max-lg:col-span-12 max-md:col-span-1">
              <p className="font-heading text-[clamp(2.5rem,3.6vw,3.5rem)] leading-none font-light text-terracotta">{number(missions.length)}</p>
              <p className="kicker mt-5 text-[0.75rem] text-terracotta">{t.teamLabel}</p>
            </div>
            <div className="col-span-9 max-lg:col-span-12 max-md:col-span-1">
              <h3 className="heading-2 max-w-[24ch] font-light">{team.title}</h3>
              <div className="mt-8 flex items-end justify-between gap-x-10 gap-y-4 max-lg:flex-col max-lg:items-start">
                <p className="paragraph max-w-[34rem] text-ink/70">{team.text}</p>
                <p className="shrink-0 font-heading text-[1.5rem] leading-tight italic">{t.teamNote}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AboutMotion>
  );
}
