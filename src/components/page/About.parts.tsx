import type { ReactNode } from "react";

/**
 * The brand guide's chapter headings ("Background *Overview*", "Behind *the*
 * Story"): words between asterisks are set in the italic.
 */
export function Mixed({ text }: { text: string }) {
  return text.split(/\*(.+?)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

/** A chapter kicker; the motion slides it in when the chapter arrives. */
export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`ab-kicker kicker ${className}`}>{children}</p>;
}
