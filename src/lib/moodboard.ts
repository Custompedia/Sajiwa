"use client";

import { useCallback, useSyncExternalStore } from "react";

/*
 * The guest's moodboard: product slugs saved from the catalogue, the product
 * pages and the showroom (NFC). Kept in this browser until the guest-data
 * backend in the brief (name + WhatsApp, admin "Guests & Moodboard") exists;
 * the recap is sent by the guest through WhatsApp meanwhile.
 */
const KEY = "sajiwa:moodboard";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(slugs: string[]) {
  cache = slugs;
  try {
    localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {
    // storage blocked (private mode, quota): the moodboard still works for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // another tab saved or removed a piece
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Saved product slugs (newest last) and the actions on them. Empty during server render. */
export function useMoodboard() {
  const slugs = useSyncExternalStore(subscribe, read, () => EMPTY);
  const has = useCallback((slug: string) => slugs.includes(slug), [slugs]);
  const toggle = useCallback((slug: string) => write(read().includes(slug) ? read().filter((s) => s !== slug) : [...read(), slug]), []);
  const remove = useCallback((slug: string) => write(read().filter((s) => s !== slug)), []);
  /** Drops the pieces that are not among `live`. */
  const keep = useCallback((live: string[]) => {
    const kept = read().filter((s) => live.includes(s));
    if (kept.length < read().length) write(kept);
  }, []);
  const clear = useCallback(() => write([]), []);
  return { slugs, has, toggle, remove, clear, keep };
}
