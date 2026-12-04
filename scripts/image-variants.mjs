/**
 * Responsive photo variants for static hosting (works on Cloudflare, no
 * image-optimisation service needed).
 *
 * For every photo under public/home it writes smaller copies next to the
 * original (`photo-320w.webp`, `-640w`, `-1080w`, `-1600w`) and a manifest that
 * <Img> (src/components/ui/Img.tsx) uses to build `srcset`. The browser then
 * downloads the smallest file that is sharp enough for the screen. The
 * manifest also records each photo's size and key colour (`c`).
 *
 * Run after adding or replacing photos:  npm run images
 */
import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public");
const DIR = path.join(ROOT, "home");
// 320 is for thumbnails (40-96px slots), which otherwise download a 640px file
const WIDTHS = [320, 640, 1080, 1600];
const SKIP = [/\/location\//, /-\d+w\.webp$/, /\/loop-poster\.jpg$/]; // map texture is used by WebGL; skip our own outputs and video posters (set straight on <video>)
const manifest = {};

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(webp|jpe?g|png)$/i.test(e.name) && !SKIP.some((r) => r.test(p))) yield p;
  }
}

/**
 * The photo's key colour, e.g. for an event page's backdrop tinted after its
 * poster: the average of a small thumbnail, each pixel weighted by how
 * saturated and bright it is, so the coloured parts count more than grey ones.
 */
async function keyColour(file) {
  const { data } = await sharp(file).resize(32, 32, { fit: "inside" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  let total = 0;
  for (let i = 0; i < data.length; i += 3) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(r, g, b);
    const weight = max ? ((max - Math.min(r, g, b)) / max) * (max / 255) + 0.02 : 0.02;
    sum[0] += r * weight;
    sum[1] += g * weight;
    sum[2] += b * weight;
    total += weight;
  }
  return "#" + sum.map((n) => Math.round(n / total).toString(16).padStart(2, "0")).join("");
}

for await (const file of walk(DIR)) {
  const { width, height } = await sharp(file).metadata();
  const widths = WIDTHS.filter((w) => w <= width - 200);
  const srcMtime = (await stat(file)).mtimeMs;
  for (const w of widths) {
    const out = file.replace(/\.(webp|jpe?g|png)$/i, `-${w}w.webp`);
    const fresh = await stat(out).then((s) => s.mtimeMs >= srcMtime, () => false);
    if (!fresh) await sharp(file).resize({ width: w }).webp({ quality: 78, effort: 6 }).toFile(out);
  }
  const c = await keyColour(file);
  manifest["/" + path.relative(ROOT, file).split(path.sep).join("/")] = { w: width, h: height, v: widths, c };
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile("src/lib/image-manifest.json", JSON.stringify(sorted, null, 2) + "\n");
console.log(`image variants: ${Object.keys(sorted).length} photos`);
