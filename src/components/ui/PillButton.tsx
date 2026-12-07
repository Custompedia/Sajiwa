import Link from "next/link";
import type { ReactNode } from "react";

/** Reference-style pill button: thin outline, label, arrow. */
export function Arrow({ down }: { down?: boolean }) {
  return (
    <svg viewBox="0 0 25 10" fill="none" aria-hidden className={down ? "rotate-90" : undefined}>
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
  /** "down" for a link further down the same page. */
  arrow?: "right" | "down";
};

export function PillButton({ href, children, tone = "dark", className = "", external, arrow }: Props) {
  const cls = `btn ${tone === "light" ? "btn-light" : "btn-dark"} ${className}`;
  const icon = <Arrow down={arrow === "down"} />;
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
        {icon}
      </a>
    );
  // an in-page anchor stays a plain link, so the page's own hash handling (e.g. the catalogue's filters) sees the click
  if (href.startsWith("#"))
    return (
      <a href={href} className={cls}>
        {children}
        {icon}
      </a>
    );
  return (
    <Link href={href} className={cls}>
      {children}
      {icon}
    </Link>
  );
}
