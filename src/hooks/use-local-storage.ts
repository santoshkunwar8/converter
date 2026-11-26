"use client";

import { useCallback, useEffect, useState } from "react";

const SYNC_EVENT = "qc:storage";

/** SSR-safe localStorage-backed state. Reads lazily on mount to avoid hydration mismatches. */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  // Several components can use the same key (every pin button, for one). Re-read
  // when any of them writes, so none overwrites another's change with stale state.
  useEffect(() => {
    function sync(event: Event) {
      if ((event as CustomEvent<string>).detail !== key) return;
      try {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) setValue(JSON.parse(raw) as T);
      } catch {
        // ignore malformed storage
      }
    }
    window.addEventListener(SYNC_EVENT, sync);
    return () => window.removeEventListener(SYNC_EVENT, sync);
  }, [key]);

  useEffect(() => {
    // Deliberately reads localStorage post-mount (not in the useState initializer) so the
    // first client render matches SSR markup exactly, then syncs real state right after —
    // the standard hydration-safe pattern for browser-only storage.
    try {
      const raw = window.localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = next instanceof Function ? next(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
          // Deferred: other components must not update while this updater runs.
          queueMicrotask(() => window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: key })));
        } catch {
          // storage full or unavailable; keep in-memory state only
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, update, hydrated] as const;
}
