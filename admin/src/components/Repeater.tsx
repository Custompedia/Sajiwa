import type { ReactNode } from 'react'
import { Button } from '@cloudflare/kumo'
import { ArrowDown, ArrowUp, Plus, Trash } from '@phosphor-icons/react'

/*
 * A list filled item by item (sessions, hosts, missions, IDEAS values, departments…): each item a card with its
 * number, a title, Up / Down to reorder and a remove button. `locked(item)` says why an item cannot be removed (a
 * department a role still uses); its button is then disabled with that reason as the tooltip. Each card carries
 * data-field="<field>.<index>" for the checklist.
 */
export function Repeater<T>({
  items,
  onChange,
  render,
  blank,
  add,
  title,
  field,
  locked,
  max,
}: {
  items: T[]
  onChange: (items: T[]) => void
  render: (item: T, set: (v: T) => void, index: number) => ReactNode
  blank: () => T
  add: string
  title: (item: T, index: number) => ReactNode
  field?: string
  locked?: (item: T) => string | null
  max?: number
}) {
  const move = (i: number, by: number) => {
    const next = [...items]
    const [x] = next.splice(i, 1)
    next.splice(i + by, 0, x)
    onChange(next)
  }
  return (
    <div className="grid gap-3" data-field={field}>
      {items.map((item, i) => {
        const why = locked?.(item) ?? null
        return (
          <div key={i} data-field={field ? `${field}.${i}` : undefined} className="min-w-0 rounded-lg bg-kumo-base ring-1 ring-kumo-line">
            <div className="flex items-center gap-1.5 border-b border-kumo-hairline py-1.5 pl-3 pr-1.5">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-kumo-recessed text-xs font-semibold text-kumo-default">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate pl-1 text-sm font-medium text-kumo-strong">{title(item, i)}</span>
              <Button variant="ghost" size="sm" shape="square" aria-label="Naikkan" title="Naikkan" icon={<ArrowUp size={15} />} disabled={i === 0} onClick={() => move(i, -1)} />
              <Button variant="ghost" size="sm" shape="square" aria-label="Turunkan urutan" title="Turunkan urutan" icon={<ArrowDown size={15} />} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
              <Button
                variant="ghost"
                size="sm"
                shape="square"
                aria-label={why ? `Tidak bisa dihapus: ${why}` : 'Hapus'}
                title={why ?? 'Hapus'}
                icon={<Trash size={15} />}
                disabled={!!why}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
              />
            </div>
            <div className="grid min-w-0 gap-4 p-3 sm:p-4">{render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))), i)}</div>
          </div>
        )
      })}
      {(!max || items.length < max) && (
        <Button variant="secondary" icon={Plus} className="justify-self-start" onClick={() => onChange([...items, blank()])}>
          {add}
        </Button>
      )}
    </div>
  )
}
