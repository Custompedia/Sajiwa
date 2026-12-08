/*
 * The audience scene's geometry, in screen units (vw across, vh down).
 * FRAME: where each photo sits once the scene has zoomed in, 90% of the
 * screen on the section's own background; frames follow each other GAP apart.
 * PIECES: the puzzle beside the title (x 40–94vw, y 14–88vh). The first piece
 * is FRAME at 1 / ZOOM of its size, so zooming the whole puzzle by ZOOM from
 * the screen's top-left corner lands it exactly on the first frame.
 */
export const FRAME = { left: 5, top: 12, width: 90, height: 80 };
export const GAP = 3;
export const ZOOM = 2.5;
export const PIECES = [
  { left: 40, top: 14, width: FRAME.width / ZOOM, height: FRAME.height / ZOOM },
  { left: 76.8, top: 14, width: 17.2, height: 20 },
  { left: 76.8, top: 35.2, width: 17.2, height: 52.8 },
  { left: 40, top: 47.2, width: 17.6, height: 40.8 },
  { left: 58.4, top: 47.2, width: 17.6, height: 19.8 },
  { left: 58.4, top: 68.2, width: 17.6, height: 19.8 },
];
