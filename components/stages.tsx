import { Check } from "lucide-react";
import type { ProjectStatus } from "@/lib/data";
import { cn } from "@/lib/cn";

const ORDER: Array<[ProjectStatus, string]> = [
  ["queued", "Dalam giliran"], ["transcribing", "Transkripsi"], ["correcting", "Semak ejaan"],
  ["clipping", "Pilih klip"], ["rendering", "Render pratonton"],
];

export function ProgressStages({ status, progress }: { status: ProjectStatus; progress: number }) {
  const at = ORDER.findIndex(([s]) => s === status);
  return (
    <div>
      <div role="progressbar" aria-label="Kemajuan projek" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}
        className="h-2 max-w-xl overflow-hidden rounded-pill bg-surface-raised">
        <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progress}%` }} />
      </div>
      <ol className="mt-3 flex flex-wrap gap-4 text-text-subtle" aria-live="polite">
        {ORDER.map(([s, label], i) => (
          <li key={s} className={cn("inline-flex items-center gap-1", i < at && "text-success", i === at && "text-accent font-semibold")}
            aria-current={i === at ? "step" : undefined}>
            {i < at && <Check size={14} aria-hidden />}{label}
          </li>
        ))}
      </ol>
    </div>
  );
}
