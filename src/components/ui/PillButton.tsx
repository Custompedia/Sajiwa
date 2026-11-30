import Link from "next/link";
import type { ReactNode } from "react";

/** Reference-style pill button: thin outline, label, arrow. */
export function Arrow() {
  return (
    <svg viewBox="0 0 25 10" fill="none" aria-hidden>
      <path d="M0.5 5H24.5" stroke="currentColor" strokeLinecap="round" />
      <path d="M19.5 0.5L24.5 5L19.5 9.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="bevel" />
    </svg>
  );
}

type Props = {
  href: string;
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  external?: boolean;
};

export function PillButton({ href, children, tone = "dark", className = "", external }: Props) {
  const cls = `btn ${tone === "light" ? "btn-light" : "btn-dark"} ${className}`;
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
        <Arrow />
      </a>
    );
  return (
    <Link href={href} className={cls}>
      {children}
      <Arrow />
    </Link>
  );
}
