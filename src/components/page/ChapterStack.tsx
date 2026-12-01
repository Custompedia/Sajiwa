import { Img } from "@/components/ui/Img";
import { Logogram } from "@/components/brand/Logo";
import { ChapterStackMotion } from "./ChapterStack.motion";

export type Chapter = {
  title: string;
  /** Short label next to the logogram bullet, e.g. a category or "On display: stone, terrazzo". */
  tag?: string;
  /** One or two short paragraphs. */
  text: string[];
  image: string;
  imageAlt?: string;
  /** CSS object-position for the photo, e.g. "50% 60%". */
  position?: string;
  link?: { href: string; label: string; external?: boolean };
};

type Props = {
  id: string;
  /** Small caps label shown above the first chapter's title. */
  kicker?: string;
  chapters: Chapter[];
  tone?: "charcoal" | "taupe" | "cream";
};

const TONE = {
  charcoal: { panel: "bg-charcoal text-cream", muted: "text-cream/70", tag: "text-taupe-light", line: "bg-cream/20", fill: "bg-terracotta-light" },
  taupe: { panel: "bg-taupe-dark text-cream", muted: "text-cream/75", tag: "text-cream-dark", line: "bg-cream/25", fill: "bg-cream" },
  cream: { panel: "bg-cream text-charcoal", muted: "text-ink/65", tag: "text-terracotta", line: "bg-taupe/30", fill: "bg-terracotta" },
};

/**
 * The reference's project index (belgradearbor.rs/about-the-investor): one
 * full-screen chapter per item, a coloured panel on the left (title, tag,
 * text) and the photo filling the right. Chapters are sticky, so each next one
 * slides up over the previous while the covered photo dims and settles.
 */
export function ChapterStack({ id, kicker, chapters, tone = "charcoal" }: Props) {
  const c = TONE[tone];
  return (
    <ChapterStackMotion id={id} className="relative">
      {chapters.map((ch, i) => (
        <article
          key={ch.title}
          className="cs-chapter sticky top-0 flex h-svh w-full overflow-clip max-lg:static max-lg:h-auto max-lg:flex-col-reverse"
          style={{ zIndex: i + 1 }}
        >
          <div className={`cs-panel relative flex w-[38%] flex-col px-20 pt-28 pb-14 max-xl:px-12 max-lg:w-full max-lg:pt-12 max-lg:pb-16 max-md:px-5 ${c.panel}`}>
            {kicker && i === 0 && <p className={`kicker mb-5 ${c.tag}`}>{kicker}</p>}
            <h3 className="cs-title font-heading text-[clamp(2rem,2.9vw,2.9rem)] leading-[1.08]">{ch.title}</h3>
            <div className="mt-auto max-lg:mt-8">
              {ch.tag && (
                <p className={`small mb-6 flex items-center gap-3 uppercase ${c.tag}`}>
                  <Logogram aria-hidden title="" className="h-3.5 w-auto shrink-0" />
                  {ch.tag}
                </p>
              )}
              <div className="space-y-4">
                {ch.text.map((p) => (
                  <p key={p} className={`paragraph max-w-[26rem] ${c.muted}`}>
                    {p}
                  </p>
                ))}
              </div>
              {ch.link && (
                <a
                  href={ch.link.href}
                  target={ch.link.external ? "_blank" : undefined}
                  rel={ch.link.external ? "noopener noreferrer" : undefined}
                  className="link mt-8 inline-block"
                >
                  {ch.link.label}
                </a>
              )}
              {/* progress: which chapter of how many */}
              <div className="mt-12 flex items-center gap-5 max-lg:hidden">
                <div className={`relative h-px w-40 ${c.line}`}>
                  <div className={`absolute top-0 left-0 h-full ${c.fill}`} style={{ width: `${((i + 1) / chapters.length) * 100}%` }} />
                </div>
                <span className={`small tabular-nums ${c.muted}`}>
                  {String(i + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
          <div className="cs-media relative w-[62%] overflow-hidden bg-charcoal max-lg:aspect-[4/3] max-lg:w-full">
            <Img
              sizes="(max-width: 1024px) 100vw, 62vw"
              src={ch.image}
              alt={ch.imageAlt ?? ch.title}
              loading="lazy"
              className="cs-img absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: ch.position }}
            />
          </div>
          {/* dims the whole chapter while the next one covers it (opaque layers only: nothing underneath shows through) */}
          <div className="cs-dim pointer-events-none absolute inset-0 bg-charcoal opacity-0" />
        </article>
      ))}
    </ChapterStackMotion>
  );
}
