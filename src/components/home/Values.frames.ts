/*
 * The slanted SAJIWA frames as CSS clip-paths, in percent of the photo box, so
 * the photos stay responsive <Img> elements. `from` is the collapsed start of
 * the reveal (every corner on the bottom edge), `a` the resting shape. Same
 * point count, so GSAP tweens between them. Kept out of the "use client"
 * motion file because the server markup needs the resting shape too.
 */
export const FRAME_WIDE = {
  from: "polygon(11.67% 100%, 100% 100%, 93.33% 100%, 0% 100%)",
  a: "polygon(11.67% 0%, 100% 13.04%, 93.33% 100%, 0% 86.96%)",
};

export const FRAME_TALL = {
  from: "polygon(15% 100%, 100% 100%, 100% 100%, 0% 100%)",
  a: "polygon(15% 0%, 100% 8.75%, 100% 100%, 0% 91.88%)",
};
