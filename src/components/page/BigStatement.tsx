import { BigStatementMotion } from "./BigStatement.motion";

type Props = {
  id: string;
  kicker?: string;
  /** Huge uppercase statement, 2-4 short lines. */
  title: string;
  /** Paragraph in the right column, level with the last line of the title. */
  text: string;
  link?: { href: string; label: string; external?: boolean };
  tone?: "cream" | "charcoal" | "taupe";
};

const TONE = {
  cream: { bg: "bg-cream text-ink", kicker: "text-terracotta", muted: "text-ink/70", link: "text-terracotta" },
  charcoal: { bg: "bg-charcoal text-cream", kicker: "text-terracotta-light", muted: "text-cream/80", link: "text-terracotta-light" },
  taupe: { bg: "bg-taupe-dark text-cream", kicker: "text-cream-dark", muted: "text-cream/80", link: "text-cream" },
};

/**
 * The reference's editorial statement ("SAVREMENA ARHITEKTURA I …"): a huge
 * uppercase serif title across the left two thirds, one paragraph and a text
 * link in the right column, bottoms aligned. Letters rise in on scroll.
 */
export function BigStatement({ id, kicker, title, text, link, tone = "cream" }: Props) {
  const c = TONE[tone];
  return (
    <BigStatementMotion id={id} className={`relative py-40 max-md:py-24 ${c.bg}`}>
      <div className="wrapper">
        {kicker && <p className={`bs-fade kicker mb-8 ${c.kicker}`}>{kicker}</p>}
        <div className="flex items-end justify-between gap-12 max-lg:flex-col max-lg:items-start">
          <h2 className="bs-title hero w-[66%] text-[length:min(8.5rem,7.6vw)] leading-[0.92] uppercase max-lg:w-full max-lg:text-[length:min(5rem,12vw)]">
            {title}
          </h2>
          <div className="w-[26%] pb-2 max-xl:w-[30%] max-lg:w-full max-lg:max-w-[30rem]">
            <p className={`bs-fade paragraph ${c.muted}`}>{text}</p>
            {link && (
              <a
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className={`bs-fade link mt-8 inline-block ${c.link}`}
              >
                {link.label}
              </a>
            )}
          </div>
        </div>
      </div>
    </BigStatementMotion>
  );
}
