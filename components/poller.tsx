"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Refresh the server component while a project is processing.
export function Poller({ everyMs = 1000 }: { everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), everyMs);
    return () => clearInterval(t);
  }, [router, everyMs]);
  return null;
}
