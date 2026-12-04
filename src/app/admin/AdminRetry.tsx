"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

/**
 * The server checks a cookie that AuthProvider refreshes from the browser session.
 * If the owner arrives with a stale cookie, try once more after the session has loaded.
 */
export default function AdminRetry() {
  const { ready, session } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!ready || !session?.access_token) return;
    const key = "anl-admin-retry";
    try {
      if (sessionStorage.getItem(key) === session.access_token) return;
      sessionStorage.setItem(key, session.access_token);
    } catch {
      return;
    }
    router.refresh();
  }, [ready, session, router]);
  return null;
}
