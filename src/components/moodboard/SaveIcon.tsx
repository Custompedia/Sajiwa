/** The moodboard mark: a bookmark, outlined when the piece is not saved, filled when it is. */
export function SaveIcon({ filled = false, className = "size-4" }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 20" className={className} aria-hidden>
      <path
        d="M2 1.5h12v17l-6-4.5-6 4.5z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        className="transition-[fill] duration-300"
      />
    </svg>
  );
}
