"use client";
import { useState } from "react";
import { Button } from "@/components/ui";

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button variant="secondary" size="sm" aria-label={label}
      onClick={async () => { await navigator.clipboard?.writeText(text).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 2000); }}>
      <span aria-live="polite">{done ? "Disalin" : "Salin"}</span>
    </Button>
  );
}
