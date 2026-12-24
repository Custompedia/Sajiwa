import { useRef, useState } from 'react'
import { Button } from '@cloudflare/kumo'
import { ArrowLeft, ArrowRight, CloudArrowUp, ImagesSquare, X } from '@phosphor-icons/react'
import type { Photo } from '../../../shared/content'
import { useFieldLang } from './Fields'
import { MediaPicker } from './MediaPicker'
import { Thumb } from './Thumb'
import { DropArea, JobList, useUploads } from './Upload'

/*
 * An event's documentation photos, in website order: add several at once (drop, upload or pick from Media), each
 * with its alt text in the language being edited, arrows to reorder, X to take one out (it stays in Media).
 */
export function PhotoList({ value, onChange, field }: { value: Photo[]; onChange: (v: Photo[]) => void; field: string }) {
  const [lang] = useFieldLang()
  const [picker, setPicker] = useState(false)
  // uploads finish one after another before the page re-renders: append to the newest list, not the one at hand
  const latest = useRef(value)
  latest.current = value
  const append = (ids: string[]) => {
    const fresh = ids.filter((id) => !latest.current.some((p) => p.id === id)).map((id) => ({ id, alt: { en: '', id: '' } }))
    latest.current = [...latest.current, ...fresh]
    onChange(latest.current)
  }
  const { jobs, add } = useUploads((u) => append([u.id]))
  const move = (i: number, by: number) => {
    const next = [...value]
    const [x] = next.splice(i, 1)
    next.splice(i + by, 0, x)
    onChange(next)
  }
  const setAlt = (i: number, text: string) => onChange(value.map((p, j) => (j === i ? { ...p, alt: { ...p.alt, [lang]: text } } : p)))

  return (
    <div className="grid gap-3" data-field={field}>
      {value.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {value.map((p, i) => (
            <li key={p.id} data-field={`${field}.${i}`} className="grid min-w-0 gap-2 rounded-lg bg-kumo-base p-2 ring-1 ring-kumo-line">
              <div className="relative">
                <Thumb id={p.id} target={640} className="aspect-[4/3] w-full rounded-md" />
                <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 text-xs font-semibold text-white">{i + 1}</span>
                <span className="absolute right-1.5 top-1.5 flex gap-1">
                  <Button size="sm" shape="square" aria-label={`Geser foto ${i + 1} ke kiri`} icon={<ArrowLeft size={14} />} disabled={i === 0} onClick={() => move(i, -1)} />
                  <Button size="sm" shape="square" aria-label={`Geser foto ${i + 1} ke kanan`} icon={<ArrowRight size={14} />} disabled={i === value.length - 1} onClick={() => move(i, 1)} />
                  <Button size="sm" shape="square" aria-label={`Keluarkan foto ${i + 1}`} title="Keluarkan dari galeri (foto tetap ada di Media)" icon={<X size={14} />} onClick={() => onChange(value.filter((_, j) => j !== i))} />
                </span>
              </div>
              <input
                data-field={`${field}.${i}.alt`}
                lang={lang}
                aria-label={`Teks alternatif foto ${i + 1} (${lang.toUpperCase()})`}
                value={p.alt[lang]}
                placeholder={`Alt ${lang.toUpperCase()}: apa yang terlihat di foto`}
                onChange={(e) => setAlt(i, e.target.value)}
                className="h-9 w-full rounded-md bg-kumo-base px-2.5 text-sm text-kumo-default ring-1 ring-kumo-line outline-none placeholder:text-kumo-placeholder focus:ring-[1.5px] focus:ring-kumo-focus/60"
              />
            </li>
          ))}
        </ul>
      )}
      <DropArea onFiles={(f) => void add(f)}>
        {(active, pick) => (
          <div className={`flex flex-wrap items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm ${active ? 'border-kumo-brand bg-kumo-info-tint' : 'border-kumo-fill bg-kumo-recessed/60'}`}>
            <CloudArrowUp size={18} className="text-kumo-subtle" />
            <span className="text-kumo-default">{active ? 'Lepaskan di sini' : 'Seret foto dokumentasi ke sini, atau'}</span>
            {!active && (
              <>
                <Button size="sm" onClick={pick}>
                  Unggah
                </Button>
                <Button size="sm" icon={ImagesSquare} onClick={() => setPicker(true)}>
                  Pilih dari Media
                </Button>
              </>
            )}
          </div>
        )}
      </DropArea>
      <JobList jobs={jobs} />
      <MediaPicker open={picker} onOpenChange={setPicker} multiple onPick={append} />
    </div>
  )
}
