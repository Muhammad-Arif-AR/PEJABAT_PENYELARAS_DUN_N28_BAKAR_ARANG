"use client";
import { useActionState, useState } from "react";
import { saveSettingsAction } from "@/app/settings-actions";
import { Button, Panel } from "@/components/ui";
import { cn } from "@/lib/cn";

const SAMPLE = {
  baku: "Kami tidak hendak tangguh lagi, program sudah bermula.",
  sebutan: "Kami tak nak tangguh lagi, program dah bermula.",
};

export function WorkspaceSettings({ spelling, learn }: { spelling: "baku" | "sebutan"; learn: boolean }) {
  const [state, save, saving] = useActionState(saveSettingsAction, {});
  const [choice, setChoice] = useState(spelling);
  return (
    <Panel className="grid gap-5">
      <form action={save} className="grid gap-5">
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-lg">Ejaan kapsyen</legend>
          <p className="text-text-muted">Transkrip menyimpan apa yang disebut. Pilihan ini hanya mengubah cara kapsyen ditulis pada video.</p>
          {(["baku", "sebutan"] as const).map((v) => (
            <label key={v} className={cn("grid cursor-pointer gap-1 rounded-md border p-3", choice === v ? "border-accent" : "border-border")}>
              <span className="flex items-center gap-2 font-semibold">
                <input type="radio" name="captionSpelling" value={v} checked={choice === v} onChange={() => setChoice(v)} />
                {v === "baku" ? "Ejaan baku" : "Ikut sebutan"}
              </span>
              <span className="font-caption text-text-muted">“{SAMPLE[v]}”</span>
            </label>
          ))}
        </fieldset>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="learn" defaultChecked={learn} className="mt-1" />
          <span>
            <span className="font-semibold">Belajar daripada pembetulan saya</span>
            <span className="block text-text-muted">Perkataan yang anda betulkan dalam editor disimpan supaya kamus ruang kerja ini makin tepat. Data tidak dikongsi dengan ruang kerja lain.</span>
          </span>
        </label>
        <div className="flex items-center gap-3">
          <Button loading={saving}>Simpan</Button>
          {state.ok && <p role="status" className="text-success">{state.ok}</p>}
          {state.error && <p role="alert" className="text-danger">{state.error}</p>}
        </div>
      </form>
    </Panel>
  );
}
