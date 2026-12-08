"use client";
import { useActionState, useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import type { VocabTerm } from "@/lib/data/types";
import { addTermAction, deleteTermAction, importTermsAction, type FormState } from "@/app/settings-actions";
import { Button, Panel, Pill } from "@/components/ui";

const input = "h-10 w-full rounded-md border border-border-input bg-bg px-3";

function Status({ s }: { s: FormState }) {
  if (s.error) return <p role="alert" className="text-danger">{s.error}</p>;
  if (s.ok) return <p role="status" className="text-success">{s.ok}</p>;
  return null;
}

export function Vocabulary({ terms }: { terms: VocabTerm[] }) {
  const [addState, add, adding] = useActionState(addTermAction, {});
  const [importState, importCsv, importing] = useActionState(importTermsAction, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (addState.ok) form.current?.reset(); }, [addState]);

  return (
    <div className="grid gap-6">
      <Panel className="grid gap-4">
        <div>
          <h2 className="text-lg">Tambah istilah</h2>
          <p className="text-text-muted">Nama orang, tempat, program dan jenama yang selalu disebut. Enjin transkripsi akan cuba mengejanya betul, dan ejaan yang tersalah dengar akan dibetulkan.</p>
        </div>
        <form ref={form} action={add} className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
          <div>
            <label htmlFor="term" className="mb-1 block text-xs font-medium text-text-muted">Ejaan betul</label>
            <input id="term" name="term" required maxLength={80} placeholder="Bakar Arang" className={input} />
          </div>
          <div>
            <label htmlFor="soundsLike" className="mb-1 block text-xs font-medium text-text-muted">Bunyi seperti (pisahkan dengan ;)</label>
            <input id="soundsLike" name="soundsLike" maxLength={400} placeholder="bakar arung; bakaran" className={input} />
          </div>
          <Button loading={adding}>Tambah</Button>
        </form>
        <Status s={addState} />
      </Panel>

      <Panel className="grid gap-3">
        <h2 className="text-lg">Kamus ({terms.length})</h2>
        {terms.length === 0 ? (
          <p className="text-text-muted">Tambah nama orang, tempat dan jenama yang selalu disebut.</p>
        ) : (
          <table className="w-full text-left">
            <thead className="text-xs text-text-muted">
              <tr><th className="py-2 font-medium">Ejaan betul</th><th className="py-2 font-medium">Bunyi seperti</th><th className="py-2 font-medium">Sumber</th><th className="py-2"><span className="sr-only">Tindakan</span></th></tr>
            </thead>
            <tbody>
              {terms.map((t) => (
                <tr key={t.id} className="border-t border-border">
                  <td className="py-2 font-semibold">{t.term}</td>
                  <td className="py-2 text-text-muted">{t.soundsLike.join(", ") || "—"}</td>
                  <td className="py-2"><Pill>{t.source === "learned" ? "Dipelajari" : "Pengguna"}</Pill></td>
                  <td className="py-2 text-right">
                    <form action={deleteTermAction}>
                      <input type="hidden" name="id" value={t.id} />
                      <Button variant="ghost" size="sm" aria-label={`Padam ${t.term}`}><Trash2 size={16} aria-hidden /></Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <Panel className="grid gap-3">
        <h2 className="text-lg">Import CSV</h2>
        <p className="text-text-muted">Satu istilah setiap baris: <code>istilah,bunyi seperti 1;bunyi seperti 2</code>. Istilah yang sudah ada dilangkau.</p>
        <form action={importCsv} className="flex flex-wrap items-center gap-3">
          <label htmlFor="csv" className="sr-only">Fail CSV</label>
          <input id="csv" name="csv" type="file" accept=".csv,text/csv" required />
          <Button variant="secondary" loading={importing}>Import</Button>
        </form>
        <Status s={importState} />
      </Panel>
    </div>
  );
}
