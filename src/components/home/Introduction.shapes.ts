/*
 * Frame shapes: slanted, architectural quadrilaterals echoing the logogram's
 * stacked diagonals. Same point count so MorphSVG interpolates cleanly.
 * `a` is the initial clip (rendered on the server), `b` the screen-2 shape.
 */
export const FRAME1 = {
  a: "M90 0 L600 70 L600 800 L0 735 Z",
  b: "M0 130 L600 0 L540 800 L0 690 Z",
};
export const FRAME2 = {
  a: "M0 90 L560 0 L520 560 L40 495 Z",
  b: "M70 0 L560 70 L560 470 L0 560 Z",
};
