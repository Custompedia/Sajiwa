import { Button } from '@cloudflare/kumo'
import { ArrowSquareOut, ArrowsClockwise, CloudArrowUp, FilePdf } from '@phosphor-icons/react'
import type { Catalogue } from '../../../shared/content'
import { PDFS } from '../lib/file'
import { DropArea, JobList, useUploads } from './Upload'

/** One PDF: drop or pick it, open it to check, replace it. */
export function FileSlot({ field, value, onChange }: { field: string; value: Catalogue; onChange: (v: Catalogue) => void }) {
  const { jobs, add } = useUploads((u) => onChange({ ...value, file: u.id, name: u.name }), PDFS)
  return (
    <div data-field={field}>
      <DropArea accept="application/pdf,.pdf" onFiles={(f) => void add(f.slice(0, 1))}>
        {(active, pick) =>
          value.file ? (
            <div className={`flex flex-wrap items-center gap-3 rounded-lg px-3 py-2.5 ring-1 ${active ? 'bg-kumo-info-tint ring-kumo-brand' : 'ring-kumo-line'}`}>
              <FilePdf size={22} className="shrink-0 text-kumo-subtle" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-kumo-strong">{active ? 'Lepaskan untuk mengganti' : value.name}</span>
              <a href={`/media/${value.file}.pdf`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-kumo-tint">
                <ArrowSquareOut size={15} /> Buka
              </a>
              <Button size="sm" icon={ArrowsClockwise} onClick={pick}>
                Ganti
              </Button>
            </div>
          ) : (
            <div className={`flex flex-wrap items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm ${active ? 'border-kumo-brand bg-kumo-info-tint' : 'border-kumo-fill bg-kumo-recessed/60'}`}>
              <CloudArrowUp size={18} className="text-kumo-subtle" />
              <span className="text-kumo-default">{active ? 'Lepaskan di sini' : 'Seret file PDF ke sini, atau'}</span>
              {!active && (
                <Button size="sm" onClick={pick}>
                  Unggah PDF
                </Button>
              )}
              <span className="w-full text-center text-xs text-kumo-subtle">Paling besar 25 MB.</span>
            </div>
          )
        }
      </DropArea>
      <JobList jobs={jobs} />
    </div>
  )
}
