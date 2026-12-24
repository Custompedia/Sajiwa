import { useEffect, useState } from 'react'
import { Button, Dialog } from '@cloudflare/kumo'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { DotsSixVertical } from '@phosphor-icons/react'
import { BRAND_NAME, BRANDS, type Brand } from '../../../shared/catalogue'
import { inBrandOrder, type ProjectOrder } from '../../../shared/content'
import { api, ApiError } from '../lib/api'
import type { ListItem } from '../lib/types'
import { mutate } from '../lib/useFetch'
import { StateBadge } from './StateBadge'
import { Thumb } from './Thumb'
import { useToasts } from './Toaster'

export type ProjectItem = ListItem & { brands: Brand[] }

/* The order of the projects in each brand's chapter (after Kadanglabo's ReorderDialog): pick a brand, drag, save. Live at once. */
export function ProjectOrderDialog({ open, onOpenChange, items, order }: { open: boolean; onOpenChange: (o: boolean) => void; items: ProjectItem[]; order: ProjectOrder<number> }) {
  const toasts = useToasts()
  const [brand, setBrand] = useState<Brand>(BRANDS[0])
  /** the brands reordered here and not saved yet */
  const [moved, setMoved] = useState<ProjectOrder<number>>({})
  const [saving, setSaving] = useState(false)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  const list = inBrandOrder(items, brand, { ...order, ...moved }, (i) => i.id)

  useEffect(() => {
    if (open) setMoved({})
  }, [open])

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const ids = list.map((i) => i.id)
    setMoved((m) => ({ ...m, [brand]: arrayMove(ids, ids.indexOf(Number(active.id)), ids.indexOf(Number(over.id))) }))
  }

  async function save() {
    setSaving(true)
    try {
      for (const b of BRANDS) if (moved[b]) await api('/projects/order', { method: 'PUT', body: { brand: b, ids: moved[b] } })
      toasts.add({ title: 'Urutan disimpan', description: 'Website sudah memakai urutan ini.', variant: 'success' })
      onOpenChange(false)
    } catch (e) {
      toasts.add({ title: 'Gagal menyimpan urutan', description: (e as ApiError).message, variant: 'error' })
    } finally {
      mutate('/projects/order')
      setSaving(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog size="lg" className="flex max-h-[85vh] flex-col p-0">
        <div className="border-b border-kumo-hairline px-6 pb-4 pt-5">
          <Dialog.Title className="text-lg font-semibold text-kumo-strong">Urutan proyek</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-kumo-subtle">Seret untuk mengubah urutan per brand. Proyek teratas tampil paling besar di halaman Proyek.</Dialog.Description>
          <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Brand">
            {BRANDS.map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={brand === b}
                onClick={() => setBrand(b)}
                className={`rounded-full px-3 py-1 text-sm ring-1 transition ${brand === b ? 'bg-kumo-contrast text-kumo-inverse ring-transparent' : 'text-kumo-default ring-kumo-line hover:bg-kumo-tint'}`}
              >
                {BRAND_NAME[b]}
                {moved[b] ? ' •' : ''}
              </button>
            ))}
          </div>
        </div>
        <div className="min-h-0 flex-1 !shrink overflow-y-auto p-3">
          {list.length === 0 && <p className="py-10 text-center text-sm text-kumo-subtle">Belum ada proyek {BRAND_NAME[brand]}.</p>}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={list.map((i) => i.id)} strategy={verticalListSortingStrategy}>
              <ol className="grid gap-1.5">
                {list.map((item, n) => (
                  <Row key={item.id} item={item} n={n + 1} />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-kumo-hairline px-6 py-4">
          <span className="mr-auto text-xs text-kumo-subtle">Langsung berlaku di website setelah disimpan.</span>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button variant="primary" loading={saving} disabled={!Object.keys(moved).length} onClick={() => void save()}>
            Simpan urutan
          </Button>
        </div>
      </Dialog>
    </Dialog.Root>
  )
}

function Row({ item, n }: { item: ProjectItem; n: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 rounded-lg bg-kumo-base px-3 py-2 ring-1 ring-kumo-line ${isDragging ? 'relative z-10 shadow-lg ring-kumo-fill' : ''}`}
    >
      <button type="button" {...attributes} {...listeners} className="cursor-grab touch-none text-kumo-subtle active:cursor-grabbing" aria-label={`Pindahkan ${item.title}`}>
        <DotsSixVertical size={18} weight="bold" />
      </button>
      <span className="w-6 text-right text-sm tabular-nums text-kumo-subtle">{n}</span>
      <Thumb id={item.poster} className="h-9 w-12 rounded" />
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-kumo-strong">{item.title}</span>
      <StateBadge state={item.state} dirty={!!item.dirty} />
    </li>
  )
}
