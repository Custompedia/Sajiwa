import { MAP_TEXTURE } from "./data";

/*
 * Warm-up for the 3D location map, kept free of three.js so the section can
 * call it early (idle time) without pulling the WebGL bundle in:
 * - the street texture is fetched and decoded OFF the main thread
 *   (createImageBitmap), already flipped for WebGL, so the GPU upload later is
 *   a plain copy with no decode jank;
 * - the scene chunk is imported so it is parsed before it is needed.
 */

let bitmap: Promise<ImageBitmap> | null = null;

export function preloadMapBitmap() {
  bitmap ??= fetch(MAP_TEXTURE)
    .then((r) => r.blob())
    .then((b) => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none" }));
  return bitmap;
}

let scene: Promise<unknown> | null = null;

export function preloadMapScene() {
  scene ??= import("./MapScene");
  preloadMapBitmap();
  return scene;
}
