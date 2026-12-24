import { upload } from './api'
import { mutate } from './useFetch'

/*
 * Every upload is resized here, in the browser, exactly like scripts/optimize-image.mjs does for the site's own
 * images: fit inside 1920 × 1920 (never enlarged), WebP at 640 / 960 / 1280 / 1920 below the master width plus the master
 * width itself, and the dominant colour for the placeholder. The original travels along and is kept privately.
 */

const MAX = 1920
const WIDTHS = [640, 960, 1280, 1920] // 960 between: frames of ~700-950px need not decode a 1280 file
const QUALITY = 0.8
export const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif'

export interface Uploaded {
  id: string
  w: number
  h: number
  c: string
  s: number[]
}

async function encode(bitmap: ImageBitmap, w: number, h: number) {
  const canvas = new OffscreenCanvas(w, h)
  const g = canvas.getContext('2d')!
  g.imageSmoothingQuality = 'high'
  g.drawImage(bitmap, 0, 0, w, h)
  const blob = await canvas.convertToBlob({ type: 'image/webp', quality: QUALITY })
  if (blob.type !== 'image/webp') throw new Error('Browser ini tidak bisa membuat WebP. Pakai Chrome, Edge, atau Firefox terbaru.')
  return blob
}

function dominant(bitmap: ImageBitmap) {
  const canvas = new OffscreenCanvas(24, 24)
  const g = canvas.getContext('2d')!
  g.fillStyle = '#fff' // under a transparent image, or a black logo would get a black placeholder
  g.fillRect(0, 0, 24, 24)
  g.drawImage(bitmap, 0, 0, 24, 24)
  const d = g.getImageData(0, 0, 24, 24).data
  let r = 0, gg = 0, b = 0
  for (let i = 0; i < d.length; i += 4) (r += d[i]), (gg += d[i + 1]), (b += d[i + 2])
  const n = d.length / 4
  return '#' + [r, gg, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('')
}

/** Resize, encode and upload one image file. `onProgress` gets 0..1 (the first 30% is the resizing). */
export async function uploadImage(file: File, onProgress: (share: number) => void = () => {}): Promise<Uploaded> {
  if (!file.type.startsWith('image/')) throw new Error(`“${file.name}” bukan file gambar.`)
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(`“${file.name}” tidak bisa dibuka. Gunakan JPG, PNG, atau WebP (HEIC dari iPhone belum didukung).`)
  }
  const scale = Math.min(1, MAX / bitmap.width, MAX / bitmap.height)
  const mw = Math.round(bitmap.width * scale)
  const mh = Math.round(bitmap.height * scale)
  const sizes = [...WIDTHS.filter((w) => w < mw), mw]

  const form = new FormData()
  for (const [i, w] of sizes.entries()) {
    form.append(`w${w}`, await encode(bitmap, w, Math.round((mh * w) / mw)), `${w}.webp`)
    onProgress(((i + 1) / sizes.length) * 0.3)
  }
  form.append('meta', JSON.stringify({ filename: file.name, w: mw, h: mh, color: dominant(bitmap), sizes }))
  form.append('original', file, file.name)
  bitmap.close()

  const r = await upload<Uploaded>('/media', form, (p) => onProgress(0.3 + p * 0.7))
  mutate('/media')
  mutate('/storage')
  return r
}

/**
 * A logo as the website needs it: a black shape on nothing, without margins. One on a plain background (white, a
 * colour) loses that background; the further a pixel is from its colour, the more it belongs to the shape.
 */
async function logoFile(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error(`“${file.name}” tidak bisa dibuka. Gunakan PNG, JPG, atau WebP.`)
  const scale = Math.min(1, MAX / bitmap.width, MAX / bitmap.height)
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = new OffscreenCanvas(w, h)
  const g = canvas.getContext('2d', { willReadFrequently: true })!
  g.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const image = g.getImageData(0, 0, w, h)
  const d = image.data
  const at = (x: number, y: number) => (y * w + x) * 4
  const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)]
  if (corners.every((i) => d[i + 3] > 250)) {
    const bg = [0, 1, 2].map((c) => corners.reduce((sum, i) => sum + d[i + c], 0) / 4)
    const far = (i: number) => Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2]))
    if (corners.some((i) => far(i) > 24)) throw new Error('Latar logo ini tidak polos. Gunakan PNG transparan, atau logo di latar satu warna.')
    let most = 0
    for (let i = 0; i < d.length; i += 4) most = Math.max(most, far(i))
    // the first bit is noise (JPG), the last bit already full shape
    for (let i = 0; i < d.length; i += 4) d[i + 3] = Math.round(255 * Math.min(1, Math.max(0, (far(i) / (most || 1) - 0.08) / 0.8)))
  }
  let [x0, y0, x1, y1] = [w, h, -1, -1]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = at(x, y)
      d[i] = d[i + 1] = d[i + 2] = 0
      if (d[i + 3] > 12) ((x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)))
    }
  if (x1 < 0) throw new Error('Logo tidak terlihat di gambar ini.')
  g.putImageData(image, 0, 0)
  const cut = new OffscreenCanvas(x1 - x0 + 1, y1 - y0 + 1)
  cut.getContext('2d')!.drawImage(canvas, -x0, -y0)
  return new File([await cut.convertToBlob({ type: 'image/png' })], file.name.replace(/\.\w+$/, '') + '.png', { type: 'image/png' })
}

export const uploadLogo = async (file: File, onProgress?: (share: number) => void) => uploadImage(await logoFile(file), onProgress)
