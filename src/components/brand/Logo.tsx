import type { SVGProps } from "react";
import { LOGOGRAM, LOGOGRAM_OUTLINE, LOGOTYPE } from "./paths";

type Props = SVGProps<SVGSVGElement> & { title?: string };

/** SAJIWA logogram (stacked architectural lines). Uses currentColor. */
export function Logogram({ title = "Sajiwa", ...props }: Props) {
  return (
    <svg viewBox={LOGOGRAM.viewBox} fill="currentColor" role="img" aria-label={title} {...props}>
      {LOGOGRAM.paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

/**
 * Outlined logogram, allowed by the brand guide as a graphic element. Always
 * decorative and large (~8 KB of path data), so it is drawn from the cached
 * SVG file instead of being inlined in every page that shows it.
 */
export function LogogramOutline({ title, ...props }: Props) {
  return (
    <svg
      viewBox={LOGOGRAM_OUTLINE.viewBox}
      fill="currentColor"
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...props}
    >
      <use href={LOGOGRAM_OUTLINE.href} />
    </svg>
  );
}

/**
 * SAJIWA logotype (the official wordmark), drawn from public/brand/logotype.svg.
 * Each letter is its own <use data-letter>, so it can be staggered like SplitText chars.
 */
export function Logotype({ title = "Sajiwa", ...props }: Props) {
  return (
    <svg viewBox={LOGOTYPE.viewBox} fill="currentColor" role="img" aria-label={title} {...props}>
      {Array.from({ length: LOGOTYPE.letters }, (_, i) => (
        <use key={i} href={`${LOGOTYPE.src}#l${i}`} data-letter={i} />
      ))}
    </svg>
  );
}
