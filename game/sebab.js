// ============================================================
// PANEL "KENAPA BERUBAH?" (P1.1)
// Setiap perubahan pengaruh, integriti, tular dan sokongan direkod bersama puncanya.
// Punca dikenal pasti daripada fungsi yang membuat perubahan (nama fungsi dipetakan kepada
// keterangan; nama yang tiada dalam peta dijadikan ayat biasa). Wang diambil terus daripada lejar.
// Sokongan purata juga dipengaruhi sentimen nasional/negeri yang tidak melalui bonus DM:
// baki yang tidak dapat dijelaskan dipaparkan sebagai "Sentimen umum dan had sokongan".
// State: S.sebab = { [minggu]: { pengaruh: {punca: delta}, integ: {}, viral: {}, sok: {} } } (14 minggu)
//        S._sokMinggu = { [minggu]: sokongan purata pada akhir minggu itu }
// ============================================================
const METRIK_SEBAB = { pengaruh: "Pengaruh parti", integ: "Integriti", viral: "Tular (media sosial)", sok: "Sokongan purata" };
// Fungsi pembantu yang dilangkau ketika mencari punca sebenar
const SEBAB_LANGKAU = new Set(["set", "get", "catatSebab", "puncaSemasa", "tambahPengaruh", "kesanSemua", "clamp", "_int", "_vir", "_intP", "_pg", "integ", "viral", "pengaruh",
  "Proxy", "Object", "Array", "forEach", "map", "reduce", "filter", "apply", "call", "eval", "<anonymous>", "anonymous", "evaluate", "__puppeteer_evaluation_script__", "k", "f", "fn", "cb", "x", "_", "Reflect", "pasangSebab"]);
// Peta nama fungsi kepada keterangan
const LABEL_SEBAB = {
  mingguSeterusnya: "Perubahan mingguan biasa", tambahanMingguan: "Perubahan mingguan biasa",
  belanjaPengaruh: "Belanja untuk tambah pengaruh", perbelanjaanWajib: "Perbelanjaan wajib bulanan",
  pilihIsu: "Respons kepada isu semasa", responsIsu: "Respons kepada isu semasa", isuTamat: "Isu tidak diselesaikan dalam 3 bulan",
  jawabAduan: "Tindakan ke atas aduan rakyat", selesaiAduan: "Tindakan ke atas aduan rakyat",
  aktiviti: "Aktiviti di kawasan", buatAktiviti: "Aktiviti di kawasan", jelajah: "Jelajah kawasan", bantuan: "Bantuan kepada penduduk",
  penaltiMasalah: "Masalah tidak diselesaikan dalam 3 bulan", semakPegawai: "Kerja pegawai dan staf",
  keputusanMahkamah: "Keputusan mahkamah", semakTarikGelaran: "Siasatan SPRM",
  jalankanPilihanRaya: "Keputusan pilihan raya", kiraUndi: "Keputusan pilihan raya",
  berita: "Liputan berita", beritaBaru: "Liputan berita", responsBerita: "Respons kepada berita",
  respKomp: "Respons kepada rakan gabungan", mesyuarat: "Keputusan mesyuarat", keputusanMesyuarat: "Keputusan mesyuarat",
  bayarPencen: "Pencen", beriHadiah: "Ganjaran misi", semakPencapaian: "Ganjaran pencapaian", kadTutorial: "Ganjaran tutorial",
  terapDasar: "Dasar yang dilaksanakan", medsosMingguan: "Media sosial mingguan", susutPengaruh: "Susutan pengaruh melebihi 70", pembangkangMingguan: "Tekanan pembangkang", untungBisnes: "Perniagaan peribadi",
};
// Punca ikut fail modul (untuk perubahan mingguan yang dibuat terus dalam pembalut mingguan)
const LABEL_FAIL = {
  agenda: "Agenda dan dasar", ahliparlimen: "Tugas Ahli Parlimen", antarabangsa: "Hal ehwal antarabangsa", bajetnegeri: "Bajet negeri",
  belanjawan: "Belanjawan negara", berita: "Liputan berita", calonkerusi: "Pencalonan kerusi", dana: "Dana dan sumbangan", dasar2: "Dasar kerajaan",
  dewan: "Persidangan dewan", dewan2: "Persidangan dewan", gabdinamik: "Hubungan gabungan", gabkembang: "Perkembangan gabungan",
  game: "Perubahan mingguan asas", gelaran: "Gelaran dan anugerah", glc: "Syarikat GLC", glc2: "Syarikat GLC", harta: "Harta dan aset", harta2: "Harta dan aset",
  isuaduan: "Isu dan aduan rakyat", isupintar: "Isu dan aduan rakyat", jawatan2: "Jawatan parti", kabinet: "Tugas Kabinet", kehidupan: "Kehidupan peribadi",
  kemahiran2: "Kemahiran", kempen: "Kempen pilihan raya", kemudahan: "Kemudahan awam", kerajaan2: "Hal ehwal kerajaan", komponen: "Rakan gabungan",
  lanjutan: "Perubahan mingguan biasa", lantikan: "Lantikan jawatan", majlis: "Majlis tempatan", majoriti: "Pembentukan kerajaan", masyarakat: "Program masyarakat",
  mesyuarat: "Mesyuarat parti", meta: "Pencapaian dan misi", nasional: "Politik nasional", niaga: "Perniagaan parti", pakatan: "Pakatan politik", papan: "Papan pendahulu",
  pegawai: "Kerja pegawai dan staf", pencen: "Pencen", pengarahpr: "Pengarah pilihan raya", penyempurnaan: "Perubahan mingguan biasa", peribadi: "Kemahiran peribadi",
  peristiwa: "Peristiwa semasa", projek: "Projek pembangunan", rundingankerusi: "Rundingan kerusi", semasa: "Isu semasa", sistem: "Perubahan mingguan biasa",
  sosial: "Hubungan sosial", staf: "Kerja pegawai dan staf", susunan: "Perubahan mingguan biasa", tambahan: "Aktiviti tambahan", tambahan2: "Aktiviti tambahan",
  wakilrakyat: "Tugas wakil rakyat", wakilrakyat2: "Tugas wakil rakyat", ui: "Perubahan mingguan biasa", carta: "Carta organisasi parti", content: "Isu semasa",
};
const SEBAB_UMUM = new Set(["mingguSeterusnya", "tambahanMingguan", "render", "langkauMinggu", "langkauBulan", "tekanBulan", "langkau4"]);
Object.assign(LABEL_SEBAB, {
  isuMingguan: "Isu semasa mingguan", laksanaPilihan: "Keputusan yang anda pilih", terapKesanBerita: "Kesan berita", terapKesan: "Kesan keputusan",
  putus: "Hubungan diputuskan", nilaiCabaran: "Cabaran", peristiwaMingguan: "Peristiwa semasa", seteruMingguan: "Seteru politik", jalankanAGM: "Mesyuarat agung parti",
  jalankanAgm: "Mesyuarat agung parti", bentukPakatan: "Pembentukan pakatan", masyMingguan: "Program masyarakat mingguan", kesanKaum: "Sentimen kaum",
  kenalanMingguan: "Kenalan dan rangkaian", jawabKomp: "Respons kepada rakan gabungan",
});
function _manusiakan(n) {
  const w = n.replace(/^_+/, "").replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase().trim();
  return w ? w[0].toUpperCase() + w.slice(1) : "Lain-lain";
}
// Cari punca daripada timbunan panggilan semasa (paling dalam dahulu)
function puncaSemasa() {
  if (window._puncaPaksa) return window._puncaPaksa;
  const had = Error.stackTraceLimit; Error.stackTraceLimit = 40;
  const st = new Error().stack || ""; Error.stackTraceLimit = had;
  let calon = null;
  for (const m of st.matchAll(/at (?:new )?([\w$.<>]+)\s*\(/g)) {
    const penuh = m[1].split(".").pop(), [asas, fail] = penuh.split("__");
    if (SEBAB_LANGKAU.has(asas) || asas === "onclick" || asas === "HTMLButtonElement") continue;
    if (LABEL_SEBAB[asas] && !SEBAB_UMUM.has(asas)) return LABEL_SEBAB[asas];
    if (SEBAB_UMUM.has(asas)) {
      if (calon) return _manusiakan(calon);
      return fail ? LABEL_FAIL[fail] || _manusiakan(fail) : asas === "render" ? "Tindakan anda" : LABEL_FAIL.game;
    }
    if (!calon) calon = asas;
  }
  return calon ? _manusiakan(calon) : "Tindakan anda";
}
function catatSebab(metrik, d, punca) {
  if (!S || !d || !Number.isFinite(d)) return;
  const R = (S.sebab ??= {}), w = S.minggu, b = (R[w] ??= {});
  const m = (b[metrik] ??= {}), p = punca || puncaSemasa();
  m[p] = +((m[p] || 0) + d).toFixed(4);
  const ks = Object.keys(R).map(Number).sort((a, c) => a - c); while (ks.length > 14) delete R[ks.shift()];
}
// Pasang penjejak pada S (dipanggil semula jika S atau S.bonus diganti)
function pasangSebab() {
  if (!S || S._sebabPasang === S) return;
  for (const k of ["pengaruh", "integ", "viral"]) {
    const d = Object.getOwnPropertyDescriptor(S, k);
    if (!d || d.get) continue;
    let v = d.value;
    Object.defineProperty(S, k, { configurable: true, enumerable: true, get: () => v, set: (n) => { const dl = n - v; v = n; if (dl && typeof n === "number" && typeof dl === "number") catatSebab(k, dl); } });
  }
  pasangBonus();
  Object.defineProperty(S, "_sebabPasang", { value: S, enumerable: false, configurable: true, writable: true });
}
function _jumPemilih() { return DM.reduce((a, d) => a + (d.pemilih || 0), 0) || 1; }
function pasangBonus() {
  if (!Array.isArray(S.bonus) || S.bonus._sebab) return;
  const asal = S.bonus;
  S.bonus = new Proxy(asal, {
    get: (t, k) => (k === "_sebab" ? true : t[k]),
    set: (t, k, n) => {
      const i = typeof k === "string" && /^\d+$/.test(k) ? +k : -1;
      if (i >= 0 && DM[i] && !window._sebabSenyap) {
        // Perubahan berkesan (selepas had sokongan) ditimbang ikut bilangan pemilih DM
        const sebelum = hadBonus(t[i] || 0, i), selepas = hadBonus(n, i), dl = (selepas - sebelum) * (DM[i].pemilih || 0) / _jumPemilih();
        t[k] = n; if (Math.abs(dl) > 1e-6) catatSebab("sok", dl);
        return true;
      }
      t[k] = n; return true;
    },
  });
}
// Ringkasan N minggu terakhir untuk satu metrik: [[punca, delta]] ikut magnitud
function ringkasSebab(metrik, minggu = 4) {
  const R = S.sebab || {}, out = {};
  Object.entries(R).forEach(([w, b]) => { if (S.minggu - w < minggu && b[metrik]) Object.entries(b[metrik]).forEach(([p, d]) => (out[p] = (out[p] || 0) + d)); });
  return Object.entries(out).filter(([, d]) => Math.abs(d) >= 0.005).sort((a, c) => Math.abs(c[1]) - Math.abs(a[1]));
}
function bukaKenapa(minggu = 4) {
  const tanda = (d, dp = 2) => `<b class="${d >= 0 ? "hijau" : "merah"}">${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(dp)}</b>`;
  const tempoh = minggu === 1 ? "minggu lepas" : `${minggu} minggu lepas`;
  let h = `<p class="kecil">Punca perubahan dalam tempoh <b>${tempoh}</b>. Angka positif menaikkan nilai, angka negatif menurunkannya.</p>
    <div class="baris">${[1, 4, 13].map((n) => `<button class="${n === minggu ? "" : "kedua"} kecil" onclick="this.closest('.modal').remove();bukaKenapa(${n})">${n === 1 ? "1 minggu" : n === 4 ? "1 bulan" : "3 bulan"}</button>`).join("")}</div>`;
  for (const [k, nama] of Object.entries(METRIK_SEBAB)) {
    let L = ringkasSebab(k, minggu);
    if (k === "sok") {
      // Bandingkan dengan perubahan sebenar; baki = sentimen umum
      const SM = S._sokMinggu || {}, w0 = S.minggu - minggu, awal = SM[w0] ?? SM[Object.keys(SM).map(Number).filter((w) => w >= w0).sort((a, c) => a - c)[0]];
      if (awal != null) {
        const sebenar = sokPurata() - awal, dijelas = L.reduce((a, [, d]) => a + d, 0), baki = sebenar - dijelas;
        if (Math.abs(baki) >= 0.05) L = [...L, ["Sentimen umum, demografi dan had sokongan", baki]].sort((a, c) => Math.abs(c[1]) - Math.abs(a[1]));
        h += `<h3>${nama}: ${tanda(sebenar)} mata peratus</h3>`;
      } else h += `<h3>${nama}</h3>`;
    } else {
      const jum = L.reduce((a, [, d]) => a + d, 0);
      h += `<h3>${nama}: ${tanda(jum)}</h3>`;
    }
    h += L.length ? L.slice(0, 8).map(([p, d]) => `<div class="baris-s"><span>${esc(p)}</span>${tanda(d)}</div>`).join("") + (L.length > 8 ? `<p class="kecil">Dan ${L.length - 8} punca kecil lain.</p>` : "") : `<p class="kecil">Tiada perubahan direkod.</p>`;
  }
  // Wang daripada lejar
  const a = (S.akaun || []).filter((x) => S.minggu - x.w < minggu && !SUMBER_DANA_LAIN.has(x.src)), W = {};
  a.forEach((x) => { const p = katLejar(x.ket); W[p] = (W[p] || 0) + (x.jenis === "masuk" ? x.amt : -x.amt); });
  const LW = Object.entries(W).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])), jw = LW.reduce((s, [, v]) => s + v, 0);
  h += `<h3>Duit sendiri: <b class="${jw >= 0 ? "hijau" : "merah"}">${jw >= 0 ? "+" : "−"}${RM(Math.abs(jw))}</b></h3>` + (LW.length ? LW.slice(0, 8).map(([p, v]) => `<div class="baris-s"><span>${esc(p)}</span><b class="${v >= 0 ? "hijau" : "merah"}">${v >= 0 ? "+" : "−"}${RM(Math.abs(v))}</b></div>`).join("") : `<p class="kecil">Tiada transaksi.</p>`);
  modal("❓ Kenapa berubah?", h);
}
{
  // Kesan menyeluruh: satu rekod sahaja (bukan satu bagi setiap DM)
  const _ks = kesanSemua;
  kesanSemua = function kesanSemua__sebab(v) {
    const s0 = sokPurata(), p = puncaSemasa();
    window._sebabSenyap = true;
    try { return _ks.apply(this, arguments); } finally { window._sebabSenyap = false; const d = sokPurata() - s0; if (Math.abs(d) > 1e-6) catatSebab("sok", d, p); }
  };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__sebab() {
    pasangSebab();
    if (S) (S._sokMinggu ??= {})[S.minggu] ??= +sokPurata().toFixed(3);
    const r = _ms.apply(this, arguments);
    if (S) {
      if (!S.bonus?._sebab) pasangBonus();
      const SM = (S._sokMinggu ??= {}); SM[S.minggu] = +sokPurata().toFixed(3);
      const ks = Object.keys(SM).map(Number).sort((a, c) => a - c); while (ks.length > 15) delete SM[ks.shift()];
    }
    return r;
  };
  const _r = render;
  render = function render__sebab() { try { pasangSebab(); if (S && !S.bonus?._sebab) pasangBonus(); } catch (e) { console.error(e); } return _r.apply(this, arguments); };
}
