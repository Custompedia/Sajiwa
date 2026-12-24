"use client";

import { useSyncExternalStore } from "react";

let clientNow: number | undefined;
const subscribe = () => () => {};

/**
 * The visitor's clock, hydration-safe: the first render uses the server's
 * time (what the HTML was rendered with), then React re-renders with the real
 * one if they differ, e.g. an event that ended while the page was on its way.
 */
export function useNow(serverNow: number) {
  return useSyncExternalStore(subscribe, () => (clientNow ??= Date.now()), () => serverNow);
}
