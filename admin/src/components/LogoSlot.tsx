import { Button } from '@cloudflare/kumo'
import { ArrowsClockwise, CloudArrowUp, X } from '@phosphor-icons/react'
import { uploadLogo } from '../lib/image'
import { FieldShell } from './Fields'
import { mediaUrl, useMediaMap } from './Thumb'
import { DropArea, IMAGES, JobList, useUploads } from './Upload'

const LOGOS = { ...IMAGES, send: uploadLogo }

/** A brand's logo, shown as the website paints it: its shape in one colour, on white and on black. */
export function LogoSlot({ field, value, onChange }: { field: string; value: string; onChange: (id: string) => void }) {
  const { map } = useMediaMap()
  const { jobs, add } = useUploads((u) => onChange(u.id), LOGOS)
  const src = value ? mediaUrl(map.get(value), value, 960) : undefined
  const mask = src ? `url(${src}) center / contain no-repeat` : undefined
  return (
    <FieldShell field={field} label="Logo" hint="Opsional. PNG transparan, atau logo di latar polos: latarnya dihapus otomatis. Website menampilkannya dalam satu warna.">
      <DropArea onFiles={(f) => void add(f.slice(0, 1))}>
        {(active, pick) =>
          value ? (
            <div className={`flex flex-wrap items-center gap-3 rounded-lg p-3 ring-1 ${active ? 'bg-kumo-info-tint ring-kumo-brand' : 'ring-kumo-line'}`}>
              {['bg-white text-black ring-1 ring-kumo-line', 'bg-black text-white'].map((c) => (
                <span key={c} className={`grid h-24 w-44 max-w-full place-items-center rounded-md p-4 ${c}`}>
                  {mask && <span role="img" aria-label="Logo brand" className="h-full w-full bg-current" style={{ mask, WebkitMask: mask }} />}
                </span>
              ))}
              <span className="flex gap-1.5">
                <Button size="sm" icon={ArrowsClockwise} onClick={pick}>
                  Ganti
                </Button>
                <Button size="sm" shape="square" aria-label="Hapus logo" title="Hapus logo" icon={<X size={16} />} onClick={() => onChange('')} />
              </span>
            </div>
          ) : (
            <div className={`flex flex-wrap items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm ${active ? 'border-kumo-brand bg-kumo-info-tint' : 'border-kumo-fill bg-kumo-recessed/60'}`}>
              <CloudArrowUp size={18} className="text-kumo-subtle" />
              <span className="text-kumo-default">{active ? 'Lepaskan di sini' : 'Seret logo ke sini, atau'}</span>
              {!active && (
                <Button size="sm" onClick={pick}>
                  Unggah logo
                </Button>
              )}
            </div>
          )
        }
      </DropArea>
      <JobList jobs={jobs} />
    </FieldShell>
  )
}
