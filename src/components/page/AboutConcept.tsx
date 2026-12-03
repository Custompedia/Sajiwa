import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { AboutConceptMotion } from "./AboutConcept.motion";
import { ConceptRow } from "./ConceptRow";

type Props = { t: Dictionary["pages"]["about"]["concept"] };

/**
 * Chapter 3 on terracotta: the brand guide's six pillars (p.4) as a numbered
 * ledger beside a sticky title column, after the reference's residence spec
 * list. Each row opens to the pillar's two points. All text is full cream.
 */
export function AboutConcept({ t }: Props) {
  return (
    <AboutConceptMotion id="Concept" className="relative bg-terracotta py-40 text-cream max-lg:py-28 max-md:py-20">
      <div className="wrapper flex justify-between gap-16 max-lg:flex-col max-lg:gap-14">
        <div className="w-[34%] max-lg:w-full">
          <div className="lg:sticky lg:top-32">
            <Kicker>{t.kicker}</Kicker>
            <h2 className="cc-title heading-1 mt-8">
              <Mixed text={t.title} />
            </h2>
            <p className="cc-intro paragraph mt-10 max-w-[22rem]">{t.intro}</p>
          </div>
        </div>

        <ol className="w-[60%] border-b border-cream/25 max-lg:w-full">
          {t.pillars.map((p, i) => (
            <ConceptRow key={p.title} index={i} title={p.title} points={p.points} more={t.more} less={t.less} />
          ))}
        </ol>
      </div>
    </AboutConceptMotion>
  );
}
