import { useEffect, useState } from 'react'
import { inBrandOrder, type ProjectOrder } from '../../../shared/content'
import { api } from '../lib/api'
import type { ListItem } from '../lib/types'
import { mutate } from '../lib/useFetch'
import { ReorderDialog } from './ReorderDialog'

export type ProjectItem = ListItem & { brands: string[] }

/** The order of the projects in each brand's chapter: pick a brand, drag, save. */
export function ProjectOrderDialog({ open, onOpenChange, items, order, brands }: { open: boolean; onOpenChange: (o: boolean) => void; items: ProjectItem[]; order: ProjectOrder<number>; brands: { key: string; label: string }[] }) {
  const [chosen, setBrand] = useState('')
  const brand = chosen || (brands[0]?.key ?? '')
  /** the brands reordered here and not saved yet */
  const [moved, setMoved] = useState<ProjectOrder<number>>({})
  useEffect(() => {
    if (open) setMoved({})
  }, [open])

  return (
    <ReorderDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Urutan proyek"
      description="Seret untuk mengubah urutan per brand. Proyek teratas tampil paling besar di halaman Proyek."
      tabs={brands.map((b) => ({ ...b, label: moved[b.key] ? `${b.label} •` : b.label }))}
      tab={brand}
      onTab={setBrand}
      list={inBrandOrder(items, brand, { ...order, ...moved }, (i) => i.id)}
      empty="Belum ada proyek di brand ini."
      changed={Object.keys(moved).length > 0}
      onMove={(ids) => setMoved((m) => ({ ...m, [brand]: ids }))}
      onSave={async () => {
        try {
          for (const [b, ids] of Object.entries(moved)) await api('/projects/order', { method: 'PUT', body: { brand: b, ids } })
        } finally {
          mutate('/projects/order')
        }
      }}
    />
  )
}
