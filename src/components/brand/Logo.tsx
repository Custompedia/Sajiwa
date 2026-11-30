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

/** Outlined logogram, allowed by the brand guide as a graphic element. */
export function LogogramOutline({ title, ...props }: Props) {
  return (
    <svg
      viewBox={LOGOGRAM_OUTLINE.viewBox}
      fill="currentColor"
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...props}
    >
      {LOGOGRAM_OUTLINE.paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

/**
 * SAJIWA logotype. Each letter is its own <path data-letter>, so it can be
 * staggered like SplitText chars.
 */
export function Logotype({ title = "Sajiwa", ...props }: Props) {
  return (
    <svg viewBox={LOGOTYPE.viewBox} fill="currentColor" role="img" aria-label={title} {...props}>
      {LOGOTYPE.paths.map((d, i) => (
        <path key={i} d={d} data-letter={i} />
      ))}
    </svg>
  );
}
