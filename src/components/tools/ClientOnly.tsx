"use client";

import { useEffect, useState } from "react";

/**
 * Renders its children only in the browser. Used for tools whose first screen
 * depends on today's date: the page is built ahead of time, so rendering the
 * date on the server would show the build day and break hydration later.
 */
export default function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div className="card relative overflow-hidden p-5 shadow-tool sm:p-8" aria-busy="true" aria-label="Loading tool">
        <div className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" aria-hidden />
        <div className="animate-pulse bg-ink-100 dark:bg-ink-800 h-11 w-full rounded-xl" />
        <div className="mt-3 animate-pulse bg-ink-100 dark:bg-ink-800 h-11 w-2/3 rounded-xl" />
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <div className="animate-pulse bg-ink-100 dark:bg-ink-800 h-24 rounded-2xl" />
          <div className="animate-pulse bg-ink-100 dark:bg-ink-800 h-24 rounded-2xl" />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
