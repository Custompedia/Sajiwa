/**
 * Responsive photo variants for static hosting (works on Cloudflare, no
 * image-optimisation service needed).
 *
 * For every photo under public/home it writes smaller copies next to the
 * original (`photo-640w.webp`, `-1080w`, `-1600w`) and a manifest that
 * <Img> (src/components/ui/Img.tsx) uses to build `srcset`. The browser then
 * downloads the smallest file that is sharp enough for the screen.
 *
 * Run after adding or replacing photos:  npm run images
 */
import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public");
const DIR = path.join(ROOT, "home");
const WIDTHS = [640, 1080, 1600];
const SKIP = [/\/location\//, /-\d+w\.webp$/]; // map texture is used by WebGL; skip our own outputs
const manifest = {};

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(webp|jpe?g|png)$/i.test(e.name) && !SKIP.some((r) => r.test(p))) yield p;
  }
}

for await (const file of walk(DIR)) {
  const { width, height } = await sharp(file).metadata();
  const widths = WIDTHS.filter((w) => w <= width - 200);
  if (!widths.length) continue;
  const srcMtime = (await stat(file)).mtimeMs;
  for (const w of widths) {
    const out = file.replace(/\.(webp|jpe?g|png)$/i, `-${w}w.webp`);
    const fresh = await stat(out).then((s) => s.mtimeMs >= srcMtime, () => false);
    if (!fresh) await sharp(file).resize({ width: w }).webp({ quality: 78, effort: 6 }).toFile(out);
  }
  manifest["/" + path.relative(ROOT, file).split(path.sep).join("/")] = { w: width, h: height, v: widths };
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile("src/lib/image-manifest.json", JSON.stringify(sorted, null, 2) + "\n");
console.log(`image variants: ${Object.keys(sorted).length} photos`);
