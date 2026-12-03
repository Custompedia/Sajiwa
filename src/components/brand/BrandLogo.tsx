import type { CSSProperties } from "react";
import { BRAND_ASSETS } from "@/lib/brands";

type Props = {
  /** brandId(): "forise-living". */
  id: string;
  /** The brand's name: the logo's accessible name, unless `decorative`. */
  name: string;
  /** Next to the brand's name in text: hidden from assistive technology. */
  decorative?: boolean;
  className?: string;
};

/**
 * A brand's logo in one colour, the text colour around it (cream on dark,
 * ink on light): its mask file painted with currentColor, never recoloured
 * beyond that. Logos differ wildly in shape (Timberlab is 8:1, Primestone
 * taller than wide), so they are sized between equal height and equal area:
 * `--logo` (e.g. `[--logo:2.5rem]`) is the height of a square logo; a wide
 * one is lower and a tall one taller, by aspect^0.4.
 */
export function BrandLogo({ id, name, decorative = false, className = "" }: Props) {
  const assets = BRAND_ASSETS[id];
  if (!assets) return null;
  const [w, h] = assets.logo;
  const aspect = w / h;
  const mask = `url(/brands/logos/${id}.png)`;
  const style = {
    width: `calc(var(--logo) * ${(aspect ** 0.6).toFixed(3)})`,
    height: `calc(var(--logo) / ${(aspect ** 0.4).toFixed(3)})`,
    maskImage: mask,
    WebkitMaskImage: mask,
  } as CSSProperties;
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      style={style}
      className={`inline-block shrink-0 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] ${className}`}
    />
  );
}
