import { useEffect, useState } from 'react'
import { inOrder } from '../../../shared/content'
import { api } from '../lib/api'
import type { ListItem } from '../lib/types'
import { mutate } from '../lib/useFetch'
import { ReorderDialog } from './ReorderDialog'

const ALL = 'all'
const WORDS = {
  brand: { title: 'Urutan brand', description: 'Seret untuk mengubah urutan. Berlaku di halaman Brand & Material, Beranda, dan bab-bab di halaman Proyek.', path: '/brands/order' },
  material: { title: 'Urutan material', description: 'Seret untuk mengubah urutan. Pilih satu brand untuk mengatur urutan di halaman brand itu. Nomor di kartu mengikuti urutan ini.', path: '/materials/order' },
}

/** The one order of the brands or of the materials (`items` come in it); materials can be looked at brand by brand. */
export function CatalogueOrderDialog({ kind, open, onOpenChange, items, brands = [] }: { kind: 'brand' | 'material'; open: boolean; onOpenChange: (o: boolean) => void; items: ListItem[]; brands?: { key: string; label: string }[] }) {
  const [tab, setTab] = useState(ALL)
  const [moved, setMoved] = useState<number[] | null>(null)
  useEffect(() => {
    if (open) (setMoved(null), setTab(ALL))
  }, [open])
  const words = WORDS[kind]
  const all = moved ? inOrder(items, moved, (i) => i.id) : items
  const shown = tab === ALL ? all : all.filter((i) => i.brand === tab)

  return (
    <ReorderDialog
      open={open}
      onOpenChange={onOpenChange}
      title={words.title}
      description={words.description}
      tabs={brands.length ? [{ key: ALL, label: 'Semua' }, ...brands] : []}
      tab={tab}
      onTab={setTab}
      list={shown}
      empty="Belum ada yang bisa diurutkan."
      changed={!!moved}
      onMove={(ids) => {
        // the ones on show trade places among themselves; the others stay where they are
        const next = [...ids]
        setMoved(all.map((i) => (ids.includes(i.id) ? next.shift()! : i.id)))
      }}
      onSave={async () => {
        await api(words.path, { method: 'PUT', body: { ids: moved } })
        mutate(words.path)
      }}
    />
  )
}
