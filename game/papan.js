// ============================================================
// PAPAN JAWATAN: semua jawatan pemain dipaparkan berpetak seperti senarai dana.
// Tekan satu jawatan untuk membuka kotak aktivitinya; tekan sekali lagi untuk menutup.
// Digunakan untuk Lajnah/Jabatan/Cawangan/Dewan/Jawatan Khas, Gabungan dan GLC/Yayasan.
// ============================================================
function pilihJwSaya(k, papan = "jw") {
  const kunci = "_papan_" + papan;
  SUBTAB[kunci] = SUBTAB[kunci] === k ? null : k;
  if (papan === "jw" && TAB !== "parti") { TAB = "parti"; SUBTAB.parti = "jawatan"; }
  render();
  if (SUBTAB[kunci]) document.getElementById("papan-" + papan)?.scrollIntoView({ block: "start" });
}
function papanGrid(papan, tajuk, nota, items) {
  if (!items.length) return "";
  const sel = items.find((x) => x.k === SUBTAB["_papan_" + papan]);
  return `<section class="kad" id="papan-${papan}"><h3>${tajuk}</h3>${nota ? `<p class="kecil">${nota}</p>` : ""}
    <div class="dana-grid papan">${items.map((x) => `<button class="${sel?.k === x.k ? "aktif-papan" : ""}" onclick="pilihJwSaya('${x.k}','${papan}')">${x.ikon} ${esc(x.t)}<br><span class="kecil">${esc(x.sub || "")}</span></button>`).join("")}</div>
    ${sel ? `<div class="panel-papan"><h4>${sel.ikon} ${esc(sel.t)}</h4>${sel.panel()}</div>` : `<p class="kecil">👆 Tekan jawatan untuk melihat aktiviti & program.</p>`}</section>`;
}
const gridAkt = (L, fn) => `<div class="dana-grid">${L.map(fn).join("")}</div>`;
// ---------- Jawatan parti (Lajnah, Cawangan, Dewan, Khas, Syura) ----------
function itemJawatanParti() {
  if (!adaParti()) return [];
  const J = jl(), L = [];
  Object.entries(J.lajnah).forEach(([kunci, r]) => {
    const lv = r.lv, kk = idKunci(kunci);
    const Lj = infoL(r.l), akt = aktivitiUntuk(Lj);
    L.push({ k: "l_" + kk, ikon: "📚", t: r.nama, sub: `${RM(elaunJL(lv, r))}/bln · ${akt.length} aktiviti`, panel: () => `<p class="kecil">Kesan mingguan: ${esc(KAT_LAJNAH[Lj.kat].teks)}</p><div class="baris">Dana: ${pilihSumber("pl-src-" + kk)}</div>` + gridAkt(akt, (x) => `<button onclick="jalanAktivitiL('${kunci}','${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd(`al_${kk}_${x.id}`, x.cd)}<br><span class="kecil">${RM(kosAktL(x, lv))} · ${esc(x.teks)}</span></button>`) });
  });
  if (J.caw) L.push({ k: "caw", ikon: "🏘️", t: J.caw.nama, sub: `${RM(eMin(infoCaw(J.caw.jaw).e))}/mgg · ${AKTIVITI_CAW.length} aktiviti`, panel: () => `<p class="kecil">Kesan tertumpu pada DM ${esc(namaCawangan())}. Ketua Cawangan mendapat kesan penuh.</p><div class="baris">Dana: ${pilihSumber("caw-src")}</div>` + gridAkt(AKTIVITI_CAW, (x) => `<button onclick="jalanAktivitiC('${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd("ac_" + x.id, x.cd)}<br><span class="kecil">${RM(x.kos)} · ${esc(x.teks)}</span></button>`) });
  dewanAktif().forEach((D) => {
    const akt = aktivitiDewanUntuk(D.s);
    L.push({ k: `d_${D.s}_${D.lv}`, ikon: "👥", t: D.nama, sub: `${namaDewan(D.s, D.lv)} · ${akt.length} aktiviti`, panel: () => `<div class="baris">Dana: ${pilihSumber(`dw-src-${D.s}-${D.lv}`)}</div>` + gridAkt(akt, (x) => `<button onclick="jalanAktivitiD('${D.s}','${D.lv}','${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd(`ad_${D.s}_${D.lv}_${x.id}`, x.cd)}<br><span class="kecil">${RM(kosAktD(x, D.lv))} · ${esc(x.teks)}</span></button>`) });
  });
  if (J.khas) {
    const K = infoKh(J.khas.jaw), akt = aktivitiKhasUntuk(K.id);
    L.push({ k: "khas", ikon: "⭐", t: J.khas.nama, sub: `${RM(eMin(K.e))}/mgg · ${akt.length} aktiviti`, panel: () => `<p class="kecil">${esc(K.teks)}</p><div class="baris">Dana: ${pilihSumber("khas-src")}</div>` + gridAkt(akt, (x) => `<button onclick="jalanAktivitiK('${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd("ak_" + x.id, x.cd)}<br><span class="kecil">${RM(Math.round(x.kos * SKALA_KHAS[K.lv]))} · ${esc(x.teks)}</span></button>`) });
  }
  if (J.syura) L.push({ k: "syura", ikon: adaPAS() ? "🕌" : "🧭", t: J.syura.nama, sub: `${RM(eMin(infoSy(J.syura.jaw).e))}/mgg · kesan mingguan`, panel: () => `<p>${esc(infoSy(J.syura.jaw).teks)}</p><p class="kecil">Jawatan ini memberi kesan setiap minggu secara automatik; tiada aktiviti berasingan.</p>` });
  return L;
}
// ---------- Jawatan gabungan ----------
function itemJawatanGab() {
  if (typeof jawGabSaya !== "function") return [];
  return jawGabSaya().map((r) => {
    const akt = aktGabUntuk(r.jaw);
    return { k: "g_" + r.lv, ikon: "🤝", t: r.nama, sub: `${namaPeringkat(r.lv)} · ${akt.length} aktiviti`, panel: () => `<div class="baris">Dana: ${pilihSumber("ag-src-" + r.lv)}</div>` + gridAkt(akt, (x) => `<button onclick="jalanAktivitiG('${r.lv}','${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd(`ag_${r.lv}_${x.id}`, x.cd)}<br><span class="kecil">${RM(Math.round(x.kos * SKALA_GAB[r.lv]))} · ${esc(x.teks)}</span></button>`) };
  });
}
// ---------- GLC / Yayasan ----------
function itemEntitiGLC(prPilih) {
  if (typeof entitiSaya !== "function") return [];
  const G = glcData();
  return entitiSaya().filter((g) => !prPilih || g.peringkat === prPilih).map((g) => {
    const j = G.jawatan?.[g.id], L = aktivitiEntiti(g);
    return { k: "e_" + g.id, ikon: adaYayasan(g) ? "🤲" : "🏢", t: g.nama, sub: `${j ? JAWATAN_GLC[j].nama : "Di bawah anda (" + pelantik(g) + ")"} · prestasi ${g.prestasi.toFixed(2)} · ${L.length} program`, panel: () => `<div class="baris">Dana: ${pilihSumber("ag-src-" + g.id)}</div>` + gridAkt(L, (a) => `<button onclick="jalanAktGLC('${g.id}','${a.id}')">${a.ikon} ${esc(a.nama)}${labelCd(`ag_${g.id}_${a.id}`, a.cd)}<br><span class="kecil">${a.kos ? RM(a.kos) : "Tiada kos"} · ${esc(a.teks)}</span></button>`) };
  });
}
// ---------- Cangkuk ----------
{
  const nJ = () => itemJawatanParti().length;
  const _kjl = kadJawatanLain;
  kadJawatanLain = function kadJawatanLain__papan() { return papanGrid("jw", `🗂️ Jawatan Saya (${nJ()})`, "Semua jawatan Lajnah, Jabatan, Cawangan, Dewan dan jawatan khas anda. Tekan satu jawatan untuk membuka aktivitinya.", itemJawatanParti()) + _kjl.apply(this, arguments); };
  kadAktivitiGab = function kadAktivitiGab__papan() { const I = itemJawatanGab(); return papanGrid("gab", `🎪 Aktiviti Gabungan ${esc(gab())} (${I.length} jawatan)`, "Tekan jawatan gabungan untuk membuka program. Kos & kesan lebih besar di peringkat lebih tinggi.", I); };
  kadAktivitiGLC = function kadAktivitiGLC__papan(prPilih) { const I = itemEntitiGLC(prPilih); return papanGrid("glc" + (prPilih || ""), `🎪 Aktiviti & Program GLC / Yayasan (${I.length})`, "Tekan entiti untuk membuka program. Program boleh dijalankan oleh Pengerusi, Pengarah Urusan, CEO, pegawai kanan atau ALP (kesan lebih kecil), serta PM/MB bagi entiti di bawahnya.", I); };
}
