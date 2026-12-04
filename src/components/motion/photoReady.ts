/**
 * Calls `play` once the photo is downloaded and decoded, so an intro that
 * reveals it never opens on an empty frame; after `wait` ms it plays anyway,
 * so a slow connection delays the intro but never holds the page back. Build
 * the tweens paused (a paused `from` already shows its starting state) and
 * start them in `play`. Returns the cancel for the section's cleanup.
 */
export function whenPhotoReady(img: HTMLImageElement | null, play: () => void, wait = 1500) {
  // no photo, already there, or hidden at this width (no box, so it is never fetched)
  if (!img || (img.complete && img.naturalWidth > 0) || !img.getClientRects().length) {
    play();
    return () => {};
  }
  let settled = false;
  const go = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timer);
    play();
  };
  const timer = window.setTimeout(go, wait);
  img.decode().then(go, go);
  return () => {
    settled = true;
    window.clearTimeout(timer);
  };
}
