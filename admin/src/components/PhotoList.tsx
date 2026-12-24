import { useRef, useState } from 'react'
import { Button, Dialog } from '@cloudflare/kumo'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowLeft, ArrowRight, CloudArrowUp, Crosshair, DotsSixVertical, ImagesSquare, X } from '@phosphor-icons/react'
import { tx, type Focus, type Lang, type Photo } from '../../../shared/content'
import { useFieldLang } from './Fields'
import { FocusField } from './FocusField'
import { MediaPicker } from './MediaPicker'
import { Thumb } from './Thumb'
import { DropArea, JobList, useUploads } from './Upload'

type ListPhoto = Photo & { focus?: Focus }

/*
 * Several photos in website order (an event's documentation, a project's photos): add several at once (drop, upload
 * or pick from Media), each with its alt text in the language being edited; drag the handle or use the arrows to
 * reorder, X to take one out (it stays in Media).
 *   make          a new photo from its media id, when it needs more than an alt text
 *   first         a tag on the first photo ("Sampul")
 *   optionalAlt   alt texts may stay empty, except the first when it is tagged: the website then names the photo itself
 *   named         the text under each photo is its name, one for both languages (a brand's samples), not an alt text
 * A photo with a `focus` also gets a button for its focal point.
 */
export function PhotoList<T extends ListPhoto>({
  value,
  onChange,
  field,
  make = (id) => ({ id, alt: tx() }) as T,
  noun = 'foto dokumentasi',
  first,
  optionalAlt,
  named,
}: {
  value: T[]
  onChange: (v: T[]) => void
  field: string
  make?: (id: string) => T
  noun?: string
  first?: string
  optionalAlt?: boolean
  named?: boolean
}) {
  const [lang] = useFieldLang()
  const [picker, setPicker] = useState(false)
  const [focusing, setFocusing] = useState<string | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  // uploads finish one after another before the page re-renders: append to the newest list, not the one at hand
  const latest = useRef(value)
  latest.current = value
  const append = (ids: string[]) => {
    const fresh = ids.filter((id) => !latest.current.some((p) => p.id === id)).map(make)
    latest.current = [...latest.current, ...fresh]
    onChange(latest.current)
  }
  const { jobs, add } = useUploads((u) => append([u.id]))
  const move = (from: number, to: number) => onChange(arrayMove(value, from, to))
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) move(value.findIndex((p) => p.id === active.id), value.findIndex((p) => p.id === over.id))
  }
  const patch = (id: string, change: Partial<ListPhoto>) => onChange(value.map((p) => (p.id === id ? { ...p, ...change } : p)))
  const focused = value.find((p) => p.id === focusing)

  return (
    <div className="grid gap-3" data-field={field}>
      {value.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={value.map((p) => p.id)} strategy={rectSortingStrategy}>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {value.map((p, i) => (
                <PhotoItem
                  key={p.id}
                  photo={p}
                  index={i}
                  last={i === value.length - 1}
                  field={`${field}.${i}`}
                  lang={lang}
                  tag={i === 0 ? first : undefined}
                  label={named ? `Nama contoh material ${i + 1}` : `Teks alternatif foto ${i + 1} (${lang.toUpperCase()})`}
                  placeholder={named ? 'Nama, misalnya Calacatta Gold' : `Alt ${lang.toUpperCase()}: ${optionalAlt && !(first && i === 0) ? 'opsional' : 'apa yang terlihat di foto'}`}
                  onMove={(by) => move(i, i + by)}
                  onRemove={() => onChange(value.filter((x) => x.id !== p.id))}
                  onAlt={(text) => patch(p.id, { alt: named ? tx(text, text) : { ...p.alt, [lang]: text } })}
                  onFocus={p.focus && (() => setFocusing(p.id))}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <DropArea onFiles={(f) => void add(f)}>
        {(active, pick) => (
          <div className={`flex flex-wrap items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm ${active ? 'border-kumo-brand bg-kumo-info-tint' : 'border-kumo-fill bg-kumo-recessed/60'}`}>
            <CloudArrowUp size={18} className="text-kumo-subtle" />
            <span className="text-kumo-default">{active ? 'Lepaskan di sini' : `Seret ${noun} ke sini, atau`}</span>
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
      <Dialog.Root open={!!focused} onOpenChange={(open) => !open && setFocusing(null)}>
        <Dialog size="lg" className="w-[min(680px,94vw)] max-w-none p-6">
          <Dialog.Title className="mb-4 text-lg font-semibold text-kumo-strong">Titik fokus foto {focused ? value.indexOf(focused) + 1 : ''}</Dialog.Title>
          {focused?.focus && <FocusField id={focused.id} aspect="4 / 5" value={focused.focus} onChange={(focus) => patch(focused.id, { focus })} />}
          <div className="mt-5 flex justify-end">
            <Button variant="primary" onClick={() => setFocusing(null)}>
              Selesai
            </Button>
          </div>
        </Dialog>
      </Dialog.Root>
    </div>
  )
}

function PhotoItem({
  photo,
  index,
  last,
  field,
  lang,
  tag,
  label,
  placeholder,
  onMove,
  onRemove,
  onAlt,
  onFocus,
}: {
  photo: ListPhoto
  index: number
  last: boolean
  field: string
  lang: Lang
  tag?: string
  label: string
  placeholder: string
  onMove: (by: number) => void
  onRemove: () => void
  onAlt: (text: string) => void
  onFocus?: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: photo.id })
  const n = index + 1
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      data-field={field}
      className={`grid min-w-0 gap-2 rounded-lg bg-kumo-base p-2 ring-1 ring-kumo-line ${isDragging ? 'relative z-10 shadow-lg ring-kumo-fill' : ''}`}
    >
      <div className="relative">
        <Thumb id={photo.id} target={640} className="aspect-[4/3] w-full rounded-md" />
        <span className="absolute left-1.5 top-1.5 flex items-center gap-1">
          <Button {...attributes} {...listeners} size="sm" shape="square" className="cursor-grab touch-none active:cursor-grabbing" aria-label={`Seret foto ${n} untuk mengubah urutan`} title="Seret untuk mengubah urutan" icon={<DotsSixVertical size={15} weight="bold" />} />
          <span className="rounded bg-black/60 px-1.5 text-xs font-semibold text-white">{tag ? `${n} · ${tag}` : n}</span>
        </span>
        <span className="absolute bottom-1.5 right-1.5 flex gap-1">
          {onFocus && <Button size="sm" shape="square" aria-label={`Atur titik fokus foto ${n}`} title="Titik fokus: bagian yang selalu terlihat saat foto dipotong" icon={<Crosshair size={14} />} onClick={onFocus} />}
          <Button size="sm" shape="square" aria-label={`Geser foto ${n} ke kiri`} icon={<ArrowLeft size={14} />} disabled={index === 0} onClick={() => onMove(-1)} />
          <Button size="sm" shape="square" aria-label={`Geser foto ${n} ke kanan`} icon={<ArrowRight size={14} />} disabled={last} onClick={() => onMove(1)} />
          <Button size="sm" shape="square" aria-label={`Keluarkan foto ${n}`} title="Keluarkan dari daftar (foto tetap ada di Media)" icon={<X size={14} />} onClick={onRemove} />
        </span>
      </div>
      <input
        data-field={`${field}.alt`}
        lang={lang}
        maxLength={300}
        aria-label={label}
        value={photo.alt[lang]}
        placeholder={placeholder}
        onChange={(e) => onAlt(e.target.value)}
        className="h-9 w-full rounded-md bg-kumo-base px-2.5 text-sm text-kumo-default ring-1 ring-kumo-line outline-none placeholder:text-kumo-placeholder focus:ring-[1.5px] focus:ring-kumo-focus/60"
      />
    </li>
  )
}
