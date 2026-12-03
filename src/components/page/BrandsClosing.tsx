import { Img } from "@/components/ui/Img";
import { BigStatementMotion } from "./BigStatement.motion";

type Link = { href: string; label: string };

type Props = {
  id: string;
  image: string;
  kicker: string;
  /** Huge uppercase title, 2-3 short lines. */
  title: string;
  text: string;
  primary: Link;
  secondary: Link;
};

/**
 * Full-bleed photo chapter before the footer (the reference's last chapter):
 * the reference's editorial statement grid laid over a darkened photo, title
 * hanging from the left edge, paragraph and two WhatsApp links in the right
 * column, bottoms level. Letters rise in one by one (BigStatement.motion).
 */
export function BrandsClosing({ id, image, kicker, title, text, primary, secondary }: Props) {
  return (
    <BigStatementMotion id={id} className="relative flex min-h-svh flex-col justify-end overflow-clip bg-charcoal text-cream">
      <Img sizes="100vw" src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-charcoal/85 via-charcoal/45 to-charcoal/20" />
      <div className="wrapper relative py-24 max-md:pt-40 max-md:pb-16">
        <p className="bs-fade kicker mb-8 text-cream/80">{kicker}</p>
        <div className="flex items-end justify-between gap-12 max-lg:flex-col max-lg:items-start">
          <h2 className="bs-title hero w-[66%] text-[length:min(8.5rem,7.6vw)] leading-[0.92] text-cream uppercase max-lg:w-full max-lg:text-[length:min(5rem,12vw)]">
            {title}
          </h2>
          <div className="w-[26%] pb-2 max-xl:w-[30%] max-lg:w-full max-lg:max-w-[30rem]">
            <p className="bs-fade paragraph text-cream/85">{text}</p>
            <div className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
              {[primary, secondary].map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="bs-fade link text-cream">
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </BigStatementMotion>
  );
}
