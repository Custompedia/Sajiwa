import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { Crosshair } from '@phosphor-icons/react'
import { objectPosition, type FramedPhoto, type Focus } from '../../../shared/content'
import { FieldShell, TxField } from './Fields'
import { ImageSlot } from './ImageSlot'
import { mediaUrl, useMediaMap } from './Thumb'

/*
 * The focal point of a photo the website crops (event poster 4:5, page heroes): click the spot that must stay in
 * view, or move it with the arrow keys (Shift for bigger steps). Next to it, the crop as the website shows it.
 */
export function FocusField({ id, value, onChange, aspect }: { id: string; value: Focus; onChange: (f: Focus) => void; aspect: string }) {
  const { map } = useMediaMap()
  if (!id) return null
  const m = map.get(id)
  const src = mediaUrl(m, id, 960)
  const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)))
  const set = (x: number, y: number) => onChange({ x: clamp(x), y: clamp(y) })
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    set(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2
    const d = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, number[]>)[e.key]
    if (!d) return
    e.preventDefault()
    set(value.x + d[0], value.y + d[1])
  }
  return (
    <FieldShell label="Titik fokus" hint="Klik bagian foto yang harus selalu terlihat. Panah keyboard untuk menggeser, Shift untuk lebih jauh.">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Titik fokus foto"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value.x}
          aria-valuetext={`${value.x}% dari kiri, ${value.y}% dari atas`}
          onPointerDown={pick}
          onKeyDown={key}
          className="relative cursor-crosshair touch-none overflow-hidden rounded-lg ring-1 ring-kumo-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-focus"
          style={{ aspectRatio: m ? `${m.w} / ${m.h}` : '4 / 3' }}
        >
          <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ backgroundColor: m?.color }} />
          <span
            className="pointer-events-none absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-black shadow ring-2 ring-white"
            style={{ left: `${value.x}%`, top: `${value.y}%` }}
          >
            <Crosshair size={18} weight="bold" />
          </span>
        </div>
        <div className="w-24 sm:w-32">
          <div className="overflow-hidden rounded-lg ring-1 ring-kumo-line" style={{ aspectRatio: aspect }}>
            <img src={src} alt="" className="h-full w-full object-cover" style={{ objectPosition: objectPosition(value), backgroundColor: m?.color }} />
          </div>
          <p className="mt-1.5 text-center text-xs text-kumo-subtle">Potongan di website</p>
        </div>
      </div>
    </FieldShell>
  )
}

/**
 * A cropped photo with everything it needs: the photo (drop, upload or pick from Media), its focal point and its
 * alt text in the language being edited. `crop` is the website's crop (CSS aspect-ratio), `slot` the slot's shape.
 */
export function FramedPhotoField({
  field,
  label,
  hint,
  value,
  onChange,
  crop,
  slot = 'aspect-[4/3]',
  altOptional,
}: {
  field: string
  label: string
  hint?: string
  value: FramedPhoto
  onChange: (v: FramedPhoto) => void
  crop: string
  slot?: string
  /** what the website uses when the alt text stays empty, as the hint */
  altOptional?: string
}) {
  // an upload finishes long after the drop: build the change from the newest value, so alt text and focus typed meanwhile survive
  const latest = useRef(value)
  latest.current = value
  const change = (patch: Partial<FramedPhoto>) => {
    latest.current = { ...latest.current, ...patch }
    onChange(latest.current)
  }
  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
      <ImageSlot field={field} label={label} hint={hint} aspect={slot} value={value.id} onChange={(id) => change({ id })} />
      <div className="grid min-w-0 content-start gap-5">
        <FocusField id={value.id} aspect={crop} value={value.focus} onChange={(focus) => change({ focus })} />
        <TxField
          field={`${field}.alt`}
          label="Teks alternatif foto"
          required={!altOptional}
          max={300}
          hint={altOptional ?? 'Apa yang terlihat di foto, untuk pembaca layar dan Google.'}
          value={value.alt}
          onChange={(alt) => change({ alt })}
        />
      </div>
    </div>
  )
}
