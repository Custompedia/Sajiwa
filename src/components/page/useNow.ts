"use client";

import { useSyncExternalStore } from "react";

let clientNow: number | undefined;
const subscribe = () => () => {};

/**
 * The visitor's clock, hydration-safe: the first render uses the prerender's
 * time (what the HTML was built with), then React re-renders with the real
 * one if they differ, e.g. an event that has ended since the last deploy.
 */
export function useNow(serverNow: number) {
  return useSyncExternalStore(subscribe, () => (clientNow ??= Date.now()), () => serverNow);
}
