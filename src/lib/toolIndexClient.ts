"use client";

import { useEffect, useState } from "react";
import type { ToolIndexEntry } from "@/lib/toolIndex";

/*
 * Browser-side access to the small tool list served at /tool-index.json.
 * Client components use this instead of importing the full tool data, so
 * every tool's page text isn't shipped in each page's JavaScript.
 */
let promise: Promise<ToolIndexEntry[]> | null = null;
let cache: ToolIndexEntry[] | null = null;
const EVENT = "anl-tool-index-ready";

export function loadToolIndex(): Promise<ToolIndexEntry[]> {
  if (!promise) {
    promise = fetch("/tool-index.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: ToolIndexEntry[]) => {
        cache = list;
        try { window.dispatchEvent(new Event(EVENT)); } catch {}
        return list;
      })
      .catch(() => { promise = null; return [] as ToolIndexEntry[]; });
  }
  return promise;
}

export function cachedToolIndex(): ToolIndexEntry[] | null {
  return cache;
}

/** Re-renders the component once the tool list has loaded (and starts loading it). */
export function useToolIndex(load = true): ToolIndexEntry[] | null {
  const [list, setList] = useState<ToolIndexEntry[] | null>(cache);
  useEffect(() => {
    if (!load) return;
    if (cache) { setList(cache); return; }
    const on = () => setList(cache);
    window.addEventListener(EVENT, on);
    loadToolIndex();
    return () => window.removeEventListener(EVENT, on);
  }, [load]);
  return list;
}
