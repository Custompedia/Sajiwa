import type { ReactNode } from 'react'

/** One choice of several, on or off. */
export function Chip({ on, onClick, small, children }: { on: boolean; onClick: () => void; small?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full ring-1 transition ${small ? 'px-3 py-1 text-[13px]' : 'px-3.5 py-1.5 text-sm'} ${on ? 'bg-kumo-contrast text-kumo-inverse ring-transparent' : 'text-kumo-default ring-kumo-line hover:bg-kumo-tint'}`}
    >
      {children}
    </button>
  )
}
