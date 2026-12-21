"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { checkLink } from "@/lib/sources";
import { Button, buttonClass } from "@/components/ui";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function ImportBar() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="max-w-2xl"
      onSubmit={(e) => {
        e.preventDefault();
        const c = checkLink(value);
        if (!c.ok) return setError(c.reason);
        router.push(`/projek/baharu?pautan=${encodeURIComponent(c.url.toString())}`);
      }}
    >
      <div className={cn("flex gap-2 rounded-lg border bg-surface p-2", error ? "border-danger" : "border-border-input")}>
        <label htmlFor="import-link" className="sr-only">Pautan video</label>
        <input id="import-link" value={value} onChange={(e) => { setValue(e.target.value); setError(null); }}
          aria-invalid={!!error} aria-describedby={error ? "import-err" : undefined}
          placeholder="Tampal pautan fail video (https://...)" className="min-w-0 flex-1 bg-transparent px-3 text-base placeholder:text-text-subtle focus-visible:outline-none" />
        <Button type="submit">Mula</Button>
        <Link href="/projek/baharu?muatnaik=1" className={buttonClass("secondary")}><Upload size={16} aria-hidden /><span className="hidden sm:inline">Muat naik</span><span className="sr-only sm:hidden">Muat naik fail</span></Link>
      </div>
      {error && <p id="import-err" className="mt-1 text-danger">{error}</p>}
    </form>
  );
}
