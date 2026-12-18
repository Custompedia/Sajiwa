"use client";

import { useEffect } from "react";

/**
 * Keeps the open role and the URL in step, so a role's link can be shared:
 * /careers#posisi-<slug> opens that role (on load and when the hash changes),
 * and opening a role writes its anchor into the address bar.
 */
export function RoleHash() {
  useEffect(() => {
    const openFromHash = () => {
      const el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (el instanceof HTMLDetailsElement && el.dataset.role !== undefined) el.open = true;
    };
    // toggle does not bubble: listen in the capture phase
    const onToggle = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLDetailsElement) || el.dataset.role === undefined || !el.open) return;
      if (window.location.hash !== `#${el.id}`) window.history.replaceState(null, "", `#${el.id}`);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("toggle", onToggle, true);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, []);
  return null;
}
