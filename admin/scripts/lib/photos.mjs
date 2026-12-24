/*
 * The website's own files (public/): its photos in the sizes the dashboard makes of an upload (admin/src/lib/image.ts): fit
 * inside 1920 × 1920, never enlarged, WebP at 640 / 960 / 1280 / 1920 below the master width plus the master itself,
 * and the dominant colour. sharp comes from the website's packages.
 */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = fileURLToPath(new URL('../../../', import.meta.url))
const sharp = createRequire(join(site, 'package.json'))('sharp')

const MAX = 1920
const WIDTHS = [640, 960, 1280, 1920]
// above the dashboard's 80: these files are WebP already, and a second round at 80 shows in stone and wood grain
const QUALITY = 86

export const publicPhotos = {
  read: (path) => readFile(join(site, 'public', path)),

  async resize(bytes) {
    const { width, height, format } = await sharp(bytes).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info)
    const scale = Math.min(1, MAX / width, MAX / height)
    const w = Math.round(width * scale)
    const h = Math.round(height * scale)
    const sizes = [...WIDTHS.filter((x) => x < w), w]
    const variants = await Promise.all(
      sizes.map(async (size) => ({
        w: size,
        // a WebP that needs no resizing goes in as it is
        bytes: size === width && format === 'webp' ? bytes : await sharp(bytes).rotate().resize(size, Math.round((h * size) / w), { fit: 'fill' }).webp({ quality: QUALITY }).toBuffer(),
      })),
    )
    const tiny = await sharp(bytes).rotate().flatten({ background: '#fff' }).toColourspace('srgb').resize(24, 24, { fit: 'fill' }).raw().toBuffer()
    const sum = [0, 0, 0]
    for (let i = 0; i < tiny.length; i++) sum[i % 3] += tiny[i]
    const color = '#' + sum.map((v) => Math.round(v / (tiny.length / 3)).toString(16).padStart(2, '0')).join('')
    return { w, h, color, variants }
  },
}
