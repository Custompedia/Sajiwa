import Link from "next/link";
import { Mixed } from "./About.parts";
import { ProjectCard, type ProjectCardData } from "./ProjectCard";
import { MaterialsRelatedMotion } from "./MaterialsRelated.motion";

/**
 * "More by <brand>" at the end of a project page, set like the product
 * pages' "More in <material>": a centred heading, three cards from 1024px,
 * a row to swipe through on phones, and the way back to all projects.
 */
export function ProjectsMore({ title, projects, back }: { title: string; projects: ProjectCardData[]; back: { href: string; label: string } }) {
  return (
    <MaterialsRelatedMotion className="bg-cream pb-36 text-ink max-lg:pb-28 max-md:pb-20">
      <div className="wrapper">
        <div className="border-t border-taupe/30 pt-24 text-center max-md:pt-14">
          <h2 className="rl-title heading-2 font-light">
            <Mixed text={title} />
          </h2>
        </div>
        <ul className="rl-list mt-16 grid grid-cols-3 gap-x-8 gap-y-16 max-lg:grid-cols-2 max-md:-mx-5 max-md:mt-10 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:px-5 max-md:pb-2 max-md:[scrollbar-width:none]">
          {projects.map((p) => (
            <li key={p.href} className="max-md:w-[72vw] max-md:shrink-0 max-md:snap-start max-md:scroll-ml-5">
              <ProjectCard {...p} tone="light" frame="aspect-[4/5]" sizes="(max-width: 767px) 72vw, (max-width: 1023px) 45vw, 30vw" />
            </li>
          ))}
        </ul>
        <div className="mt-16 text-center max-md:mt-12">
          <Link href={back.href} className="link text-terracotta">
            {back.label}
          </Link>
        </div>
      </div>
    </MaterialsRelatedMotion>
  );
}
