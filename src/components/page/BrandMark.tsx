import { BrandLogo } from "@/components/brand/BrandLogo";
import { brandId } from "@/lib/products";

/**
 * A brand as it heads its chapter on /projects and the brand block on a
 * project page: its logo in the heading's colour on a line of its own (the
 * heading's alignment), then its name, set by the parent's type. The logo is
 * decorative next to the name, which stays the accessible text. The line
 * holding the logo drops the heading's font size, so its height is the
 * logo's and not the giant type's; About.kit `linesIn` splits the heading
 * and lifts the logo's line out of its mask with the name's.
 */
export function BrandMark({ name }: { name: string }) {
  return (
    <>
      <span className="block text-[length:0] leading-none">
        <BrandLogo id={brandId(name)} name={name} decorative className="align-top [--logo:clamp(2.25rem,3vw,3.25rem)]" />
      </span>
      <span className="mt-[0.22em] block">{name}</span>
    </>
  );
}
