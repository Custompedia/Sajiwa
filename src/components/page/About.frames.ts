/*
 * The slanted SAJIWA frames as CSS clip-paths (same corners as FRAME1/FRAME2 in
 * home/Introduction.shapes and mask-slant-a.svg, in percent), so the photos can
 * stay responsive <Img> elements. `from` is the collapsed start of the reveal
 * (every corner on the bottom edge), `a` the resting shape, `b` the shape the
 * frame leans into while it scrolls past. Same point count, so GSAP tweens them.
 */
export const FRAME_BIG = {
  from: "polygon(15% 100%, 100% 100%, 100% 100%, 0% 100%)",
  a: "polygon(15% 0%, 100% 8.75%, 100% 100%, 0% 91.88%)",
  b: "polygon(26.67% 5%, 100% 0%, 100% 95%, 0% 100%)",
};

export const FRAME_SMALL = {
  from: "polygon(0% 100%, 100% 100%, 92.86% 100%, 7.14% 100%)",
  a: "polygon(0% 16.07%, 100% 0%, 92.86% 100%, 7.14% 88.39%)",
  b: "polygon(12.5% 0%, 100% 12.5%, 100% 83.93%, 0% 100%)",
};

export const FRAME_WIDE = {
  from: "polygon(11.67% 100%, 100% 100%, 93.33% 100%, 0% 100%)",
  a: "polygon(11.67% 0%, 100% 13.04%, 93.33% 100%, 0% 86.96%)",
  b: "polygon(0% 8%, 92% 0%, 100% 88%, 6% 100%)",
};
