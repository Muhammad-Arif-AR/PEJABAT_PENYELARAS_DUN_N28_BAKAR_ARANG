"use client";
import { useActionState, useEffect, useState } from "react";
import type { Brand, FontId, LogoPosition } from "@/lib/brand";
import { FONTS, LOGO_POSITIONS, MAX_LOGO_BYTES } from "@/lib/brand";
import { saveBrandAction } from "@/app/settings-actions";
import { Button, Panel } from "@/components/ui";
import { BumperField } from "@/components/bumper-field";

// The same files the worker burns in, so the preview shows the real face.
const FACES = FONTS.map(([id, family]) => `@font-face{font-family:"Klip ${family}";src:url(/fonts/${family}.ttf) format("truetype");font-weight:400 900;font-display:swap}`).join("");

const CORNER: Record<LogoPosition, string> = { tl: "left-[3%] top-[3%]", tr: "right-[3%] top-[3%]", bl: "left-[3%] bottom-[3%]", br: "right-[3%] bottom-[3%]" };

export function BrandForm({ brand, storageOn }: { brand: Brand; storageOn: boolean }) {
  const [state, save, saving] = useActionState(saveBrandAction, {});
  const [highlight, setHighlight] = useState(brand.highlight);
  const [font, setFont] = useState<FontId>(brand.font);
  const [position, setPosition] = useState<LogoPosition>(brand.logoPosition);
  const [preview, setPreview] = useState<string | null>(brand.logoUrl);
  const [remove, setRemove] = useState(false);
  const [tooBig, setTooBig] = useState(false);
  useEffect(() => { setPreview(brand.logoUrl); setRemove(false); }, [brand.logoUrl]);
  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);
  const shown = remove ? null : preview;

  return (
    <Panel className="grid gap-4">
      <div>
        <h2 className="text-lg">Templat jenama</h2>
        <p className="text-text-muted">Fon kapsyen, warna perkataan yang sedang disebut, logo anda, serta intro dan outro, untuk setiap eksport MP4.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-[1fr_auto]">
        <form action={save} className="grid content-start gap-4">
          <div>
            <label htmlFor="highlight" className="mb-1 block text-xs font-medium text-text-muted">Warna sorotan</label>
            <div className="flex items-center gap-3">
              <input id="highlight" name="highlight" type="color" value={highlight} onChange={(e) => setHighlight(e.target.value)}
                className="h-10 w-16 cursor-pointer rounded-md border border-border-input bg-bg" />
              <span className="font-mono text-sm text-text-muted">{highlight}</span>
            </div>
          </div>
          <div>
            <label htmlFor="font" className="mb-1 block text-xs font-medium text-text-muted">Fon kapsyen</label>
            <select id="font" name="font" value={font} onChange={(e) => setFont(e.target.value as FontId)}
              className="h-10 w-full max-w-xs rounded-md border border-border-input bg-bg px-3">
              {FONTS.map(([k, , label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="logo" className="mb-1 block text-xs font-medium text-text-muted">Logo (PNG atau JPEG, maksimum 200 KB)</label>
            <input id="logo" name="logo" type="file" accept="image/png,image/jpeg" aria-describedby={tooBig ? "logo-big" : undefined}
              onChange={(e) => {
                const f = e.target.files?.[0];
                setTooBig(!!f && f.size > MAX_LOGO_BYTES);
                if (f) { setPreview(URL.createObjectURL(f)); setRemove(false); }
              }}
              className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-border-input file:bg-surface file:px-3 file:py-2" />
            {tooBig && <p id="logo-big" className="mt-1 text-danger">Fail ini melebihi 200 KB.</p>}
            {brand.logoUrl && (
              <label className="mt-2 flex items-center gap-2">
                <input type="checkbox" name="removeLogo" checked={remove} onChange={(e) => setRemove(e.target.checked)} /> Buang logo
              </label>
            )}
          </div>
          <fieldset>
            <legend className="mb-1 text-xs font-medium text-text-muted">Kedudukan logo</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {LOGO_POSITIONS.map(([k, label]) => (
                <label key={k} className="flex items-center gap-2">
                  <input type="radio" name="logoPosition" value={k} checked={position === k} onChange={() => setPosition(k)} /> {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div><Button loading={saving} disabled={tooBig}>Simpan templat</Button></div>
          {state.error && <p role="alert" className="text-danger">{state.error}</p>}
          {state.ok && <p role="status" className="text-success">{state.ok}</p>}
        </form>
        <figure className="grid justify-items-center gap-2">
          <style>{FACES}</style>
          <div aria-hidden className="relative aspect-[9/16] w-40 overflow-hidden rounded-md border border-border"
            style={{ background: "linear-gradient(160deg, #4a5160 0%, #2a2f38 55%, #16191f 100%)" }}>
            {shown && <img src={shown} alt="" className={`absolute w-[16%] ${CORNER[position]}`} />}
            <p className="absolute inset-x-2 bottom-[22%] text-center text-sm font-bold leading-tight text-white [text-shadow:0_0_3px_#000]"
              style={{ fontFamily: `"Klip ${FONTS.find(([k]) => k === font)![1]}", sans-serif` }}>
              Terima kasih <span style={{ color: highlight }}>semua</span> hadirin
            </p>
          </div>
          <figcaption className="text-xs text-text-muted">Pratonton</figcaption>
        </figure>
      </div>
      <section aria-labelledby="bumpers" className="grid gap-3 border-t border-border pt-4">
        <div>
          <h3 id="bumpers" className="font-semibold">Intro dan outro</h3>
          <p className="text-text-muted">Disambung sebelum dan selepas setiap eksport MP4. Video dimuatkan ke dalam bingkai klip dengan jalur hitam jika bentuknya lain.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <BumperField kind="intro" url={brand.introUrl} storageOn={storageOn} />
          <BumperField kind="outro" url={brand.outroUrl} storageOn={storageOn} />
        </div>
      </section>
    </Panel>
  );
}
