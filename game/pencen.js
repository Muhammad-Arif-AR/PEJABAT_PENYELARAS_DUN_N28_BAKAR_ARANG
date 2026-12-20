// ============================================================
// PENCEN JAWATAN KERAJAAN
// Setiap jawatan kerajaan bergaji (ADUN, Ahli Parlimen, Senator, Ahli Majlis, Exco, MB/KM,
// Menteri, Timbalan Menteri, TPM, PM, jawatan GLC) mempunyai SATU rekod pencen sendiri
// (Kaedah A). Exco dengan beberapa portfolio atau Menteri dengan beberapa kementerian tetap
// satu jawatan, jadi satu rekod sahaja:
//  - Dilantik terus dikira 1 penggal. Setiap kali kekal selepas pilihan raya juris jawatan
//    itu: +1 penggal. GLC, Senator & Ahli Majlis: +1 penggal setiap 2 tahun berterusan.
//  - Kadar pencen = 60% bagi penggal pertama, +10% bagi setiap penggal tambahan, tiada had
//    (kadar = 50% + 10% × penggal). Pencen bulanan = gaji pokok jawatan × kadar.
//  - Dibayar SEBULAN SEKALI (awal bulan) selepas pemain tidak lagi memegang jawatan itu
//    (proses 4 minggu). Penggal yang sama tidak dikira dua kali.
//  - Jika kembali memegang jawatan yang sama: pencen DITANGGUHKAN; penggal baharu ditambah
//    ke kiraan lama, jadi pencen lebih besar apabila tamat semula.
//  - Pencen semua jawatan dijumlahkan. Gugur hanya jika didapati BERSALAH oleh mahkamah
//    (selepas siasatan SPRM).
// State: S.pencen = { [key]: { nama, gaji, jur, tempoh, penggal, pegang, prN, mulaW, lepasW, bayar } }
//        S.bilPR = { [juris]: bil pilihan raya }, S.kesMahkamah = minggu keputusan, S.pencenGugur = [{ w, n }]
// ============================================================
const PROSES_PENCEN = 4, SAMBUNG_PENCEN = 8, TEMPOH_LANTIK = 104;
function pencenData() { return (S.pencen ??= {}); }
const bilPR = (jur) => S.bilPR?.[jur] || 0;
// Senarai jawatan kerajaan yang sedang dipegang
function jawatanPencenSemasa() {
  const G = GAJI_KERAJAAN, L = [], add = (key, nama, gaji, jur, tempoh = "pr") => gaji && L.push({ key, nama, gaji, jur, tempoh });
  const K2 = S.tanding?.kedua, nidNeg = S.kerusi.dkod ? S.kerusi.nid : typeof adunKedua === "function" && adunKedua() ? K2.k.nid : S.kerusi.nid;
  const nmNeg = S.kerusi.dkod || !(typeof adunKedua === "function" && adunKedua()) ? S.kerusi.nnama : K2.k.nnama || K2.k.nid;
  if (S.adun) { const p = !S.kerusi.dkod; add(p ? "mp" : "adun", p ? "Ahli Parlimen" : `ADUN (${S.kerusi.nnama})`, p ? G.mp : G.adun, p ? "pusat" : S.kerusi.nid); }
  if (typeof mpKedua === "function" && mpKedua()) add("mp", "Ahli Parlimen", G.mp, "pusat");
  else if (typeof adunKedua === "function" && adunKedua()) add("adun", `ADUN (${nmNeg})`, G.adun, K2.k.nid);
  if (S.exco?.length) {
    if (S.mb) add(`mb|${nidNeg}`, `${gelaranKetua()} ${nmNeg}`, G.mb, nidNeg);
    else add(`exco|${nidNeg}`, `Exco ${nmNeg}${Array.isArray(S.exco) ? ` (${S.exco.join(", ")})` : ""}`, G.exco, nidNeg);
  }
  const k = S.kabinet;
  if (kabinet()) {
    if (k.jaw === "pm" || k.jaw === "tpm") add(`kab|${k.jaw}`, k.jaw === "pm" ? "Perdana Menteri" : "Timbalan Perdana Menteri", G[k.jaw], "pusat");
    else add(`kab|${k.jaw}`, `${k.jaw === "menteri" ? "Menteri" : "Timbalan Menteri"}${k.kem?.length ? " " + k.kem.join(", ") : ""}`, G[k.jaw], "pusat");
  }
  if (senator()) add("senator", "Senator (Dewan Negara)", G.senator, "pusat", TEMPOH_LANTIK);
  if (ahliMajlis()) add("majlis", "Ahli Majlis PBT", G.majlis, null, TEMPOH_LANTIK);
  const GL = S.glc;
  Object.entries(GL?.jawatan || {}).forEach(([id, j]) => add(`glc|${id}|${j}`, `${JAWATAN_GLC[j]?.nama || j} ${GL.senarai?.[id]?.nama || id}`, JAWATAN_GLC[j]?.elaun || 0, null, TEMPOH_LANTIK));
  return L;
}
// Kadar pencen: 60% penggal pertama, +10% setiap penggal tambahan (tiada had)
const peratusPencen = (penggal) => (penggal > 0 ? 50 + 10 * penggal : 0);
const kadarPencen = (r) => Math.round((r.gaji * peratusPencen(r.penggal)) / 100);
// Simpanan lama: rekod Exco ikut portfolio (exco|nid|p) dan Menteri ikut kementerian (kab|jaw|m)
// digabung menjadi satu rekod bagi setiap jawatan supaya pencen tidak berganda.
function migrasiPencen() {
  const P = pencenData(), kumpulan = {};
  for (const key of Object.keys(P)) {
    const b = key.split("|");
    if ((b[0] === "exco" || (b[0] === "kab" && b[1] !== "pm" && b[1] !== "tpm")) && b.length > 2) (kumpulan[b.slice(0, 2).join("|")] ??= []).push(key);
  }
  for (const [baru, lama] of Object.entries(kumpulan)) {
    const R = lama.map((k) => P[k]).concat(P[baru] ? [P[baru]] : []), pegang = R.some((r) => r.pegang);
    const asas = baru.startsWith("exco") ? `Exco ${(R[0].nama.match(/\(([^)]*)\)\s*$/) || [, ""])[1]}`.trim() : baru === "kab|menteri" ? "Menteri" : "Timbalan Menteri";
    const lepas = R.map((r) => r.lepasW).filter((w) => w != null);
    P[baru] = {
      nama: asas, gaji: Math.max(...R.map((r) => r.gaji || 0)), jur: R[0].jur, tempoh: R[0].tempoh,
      penggal: Math.max(...R.map((r) => r.penggal || 1)), pegang,
      prN: Math.max(...R.map((r) => r.prN || 0)), mulaW: Math.min(...R.map((r) => r.mulaW ?? S.minggu)),
      lepasW: pegang ? null : lepas.length ? Math.max(...lepas) : null, bayar: !pegang && R.every((r) => r.bayar),
    };
    lama.forEach((k) => delete P[k]);
  }
}
function semakPencen() {
  migrasiPencen();
  const P = pencenData(), kini = jawatanPencenSemasa(), ada = new Set();
  for (const c of kini) {
    ada.add(c.key);
    let r = P[c.key];
    if (!r) {
      r = P[c.key] = { nama: c.nama, gaji: c.gaji, jur: c.jur, tempoh: c.tempoh, penggal: 1, pegang: true, prN: bilPR(c.jur), mulaW: S.minggu, lepasW: null, bayar: false };
      continue;
    }
    if (!r.pegang) {
      const sambung = r.lepasW != null && S.minggu - r.lepasW <= SAMBUNG_PENCEN;
      // Sambungan singkat (cth. pembentukan kerajaan selepas PR) dikira berterusan
      if (!sambung || (c.tempoh === "pr" && bilPR(c.jur) > r.prN)) r.penggal += 1;
      if (r.bayar) log(`🧓 Anda kembali sebagai ${c.nama}. Pencen jawatan ini (${RM(kadarPencen(r))}/bln) DITANGGUHKAN dan akan bertambah apabila tamat nanti.`, "penting");
      Object.assign(r, { pegang: true, bayar: false, prN: bilPR(c.jur), mulaW: S.minggu });
    } else if (c.tempoh === "pr") {
      if (bilPR(c.jur) > r.prN) { r.penggal += bilPR(c.jur) - r.prN; r.prN = bilPR(c.jur); log(`🧓 Kekal sebagai ${c.nama} selepas pilihan raya: ${r.penggal} penggal (kadar pencen ${peratusPencen(r.penggal)}%, kelak ${RM(Math.round((c.gaji * peratusPencen(r.penggal)) / 100))}/bln).`); }
    } else if (S.minggu - r.mulaW >= c.tempoh) { r.penggal += 1; r.mulaW += c.tempoh; }
    r.gaji = Math.max(r.gaji, c.gaji); r.nama = c.nama;
  }
  for (const [key, r] of Object.entries(P)) {
    if (r.pegang && !ada.has(key)) { r.pegang = false; r.lepasW = S.minggu; }
  }
}
// Pencen dibayar sebulan sekali, pada minggu pertama setiap bulan baru
const kunciBulanPencen = () => { const t = tarikh(); return t.tahun * 12 + t.bulan; };
function bayarPencen() {
  const P = pencenData(); let jum = 0;
  for (const r of Object.values(P)) {
    if (r.pegang || r.lepasW == null || S.minggu - r.lepasW < PROSES_PENCEN) continue;
    if (!r.bayar) { r.bayar = true; log(`🧓 Pencen ${r.nama} diluluskan: ${RM(kadarPencen(r))} sebulan (${r.penggal} penggal, kadar ${peratusPencen(r.penggal)}% × gaji pokok ${RM(r.gaji)}). Dibayar setiap awal bulan.`, "baik penting"); }
  }
  const kb = kunciBulanPencen();
  if (S._pencenBln == null) { S._pencenBln = kb; return 0; }
  if (S._pencenBln === kb) return 0;
  S._pencenBln = kb;
  const dibayar = Object.values(P).filter((r) => r.bayar);
  dibayar.forEach((r) => (jum += kadarPencen(r)));
  if (jum) pendapatanPeribadi(jum, `Pencen bulanan jawatan kerajaan (${dibayar.length} rekod)`);
  return jum;
}
const jumlahPencen = () => Object.values(pencenData()).filter((r) => r.bayar).reduce((a, r) => a + kadarPencen(r), 0);
// Mahkamah: pencen gugur hanya jika didapati bersalah
function keputusanMahkamah() {
  S.kesMahkamah = null;
  const peluang = clamp(55 - S.integ * 0.45 - 3 * (lvl("undang") - 1), 8, 60);
  if (Math.random() * 100 < peluang) {
    const P = pencenData(), n = Object.keys(P).length, nilai = Object.values(P).reduce((a, r) => a + kadarPencen(r), 0);
    S.pencen = {}; (S.pencenGugur ??= []).push({ w: S.minggu, n, nilai });
    tambahPengaruh(-5); _intP(-5);
    log(`⚖️ Mahkamah mendapati anda BERSALAH. ${n ? `Semua ${n} rekod pencen jawatan kerajaan (${RM(nilai)}/bln) digugurkan.` : "Anda belum mempunyai pencen untuk digugurkan."}`, "buruk penting");
    modal("⚖️ Keputusan Mahkamah", `<p>Mahkamah mendapati anda <b>bersalah</b> dalam kes yang dibawa selepas siasatan SPRM.</p>${n ? `<p>Semua <b>${n}</b> rekod pencen jawatan kerajaan anda (${RM(nilai)} sebulan) <b>digugurkan</b>. Jawatan yang dipegang selepas ini akan mengumpul pencen baharu dari awal.</p>` : ""}`);
  } else {
    tambahPengaruh(1);
    log("⚖️ Mahkamah membebaskan anda. Pencen dan nama baik anda kekal.", "baik penting");
  }
}
const _intP = (v) => { S.integ = clamp(S.integ + v, 0, 100); };
{
  const _jpr = jalankanPilihanRaya;
  jalankanPilihanRaya = function jalankanPilihanRaya__pencen(id) { S.bilPR ??= {}; S.bilPR[id] = (S.bilPR[id] || 0) + 1; return _jpr.apply(this, arguments); };
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__pencen() {
    const r = _tm.apply(this, arguments);
    try { semakPencen(); bayarPencen(); if (S.kesMahkamah && S.minggu >= S.kesMahkamah) keputusanMahkamah(); } catch (e) { console.error(e); }
    return r;
  };
  // Siasatan SPRM membawa kes ke mahkamah (keputusan 12 minggu kemudian)
  const _stg = semakTarikGelaran;
  semakTarikGelaran = function semakTarikGelaran__pencen() {
    const r = _stg.apply(this, arguments);
    if (!S.kesMahkamah) { S.kesMahkamah = S.minggu + 12; log("⚖️ Kes anda dibawa ke mahkamah. Keputusan dijangka dalam 12 minggu. Jika didapati bersalah, semua pencen digugurkan.", "buruk"); }
    return r;
  };
}
function vPencen() {
  const P = Object.entries(pencenData()), bayar = P.filter(([, r]) => r.bayar), tunggu = P.filter(([, r]) => !r.pegang && !r.bayar), pegang = P.filter(([, r]) => r.pegang);
  let h = `<section class="kad"><h2>🧓 Pencen Jawatan Kerajaan</h2><p class="kecil">Setiap jawatan kerajaan bergaji (ADUN, Ahli Parlimen, Senator, Ahli Majlis, Exco, ${esc(gelaranKetua())}, Menteri, Timbalan Menteri, TPM, PM dan jawatan GLC) mempunyai satu rekod pencen sendiri. Kadar pencen ialah <b>60% gaji pokok bagi penggal pertama, ditambah 10% bagi setiap penggal seterusnya</b> (tiada had), dibayar <b>sebulan sekali pada awal bulan</b> selepas jawatan itu tamat. Exco dengan beberapa portfolio atau Menteri dengan beberapa kementerian tetap dikira satu jawatan. Semua pencen dijumlahkan. Dilantik terus dikira 1 penggal; setiap kali kekal selepas pilihan raya +1 penggal (GLC, Senator & Ahli Majlis: +1 setiap 2 tahun). Jika kembali memegang jawatan yang sama, pencen ditangguhkan dan penggal baharu ditambah. Pencen hanya gugur jika anda <b>didapati bersalah</b> oleh mahkamah.</p>
    <div class="harta-ring"><div><span class="kecil">Pencen diterima</span><b class="hijau">${RM(jumlahPencen())}/bln</b></div><div><span class="kecil">Rekod pencen</span><b>${P.length}</b></div></div>
    ${S.kesMahkamah ? `<p class="merah kecil">⚖️ Kes mahkamah sedang berjalan: keputusan dalam ${S.kesMahkamah - S.minggu} minggu. Jika bersalah, semua pencen gugur.</p>` : ""}</section>`;
  const baris = (r, ket) => `<div class="baris-s"><span>${esc(r.nama)}<br><span class="kecil">${r.penggal} penggal · kadar ${peratusPencen(r.penggal)}% × ${RM(r.gaji)}${ket ? ` · ${ket}` : ""}</span></span><b>${RM(kadarPencen(r))}</b></div>`;
  if (bayar.length) h += `<section class="kad"><h3>✅ Sedang dibayar (${bayar.length})</h3>${bayar.map(([, r]) => baris(r, `tamat ${tarikh(r.lepasW).teks}`)).join("")}</section>`;
  if (tunggu.length) h += `<section class="kad"><h3>⏳ Dalam proses (${tunggu.length})</h3>${tunggu.map(([, r]) => baris(r, `mula dibayar dalam ${PROSES_PENCEN - (S.minggu - r.lepasW)} minggu`)).join("")}</section>`;
  if (pegang.length) h += `<section class="kad"><h3>🏛️ Sedang dipegang: pencen terkumpul (${pegang.length})</h3><p class="kecil">Pencen jawatan ini dibayar selepas anda tidak lagi memegangnya.${pegang.some(([, r]) => r.bayar === false && r.lepasW != null) ? " Pencen lama jawatan yang dipegang semula sedang ditangguhkan." : ""}</p>${pegang.map(([, r]) => baris(r, r.lepasW != null ? "pencen lama ditangguhkan" : "")).join("")}</section>`;
  if (!P.length) h += `<section class="kad"><p class="kecil">Anda belum pernah memegang jawatan kerajaan bergaji. Menang pilihan raya, dilantik ke kerajaan atau GLC untuk mula mengumpul pencen.</p></section>`;
  if (S.pencenGugur?.length) h += `<section class="kad"><p class="kecil merah">⚖️ Pencen pernah digugurkan oleh mahkamah: ${S.pencenGugur.map((g) => `${tarikh(g.w).teks} (${g.n} rekod, ${RM(g.nilai)}/bln)`).join(", ")}.</p></section>`;
  return h;
}
