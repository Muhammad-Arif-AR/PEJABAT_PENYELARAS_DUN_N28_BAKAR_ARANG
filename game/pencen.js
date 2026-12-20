// ============================================================
// PENCEN JAWATAN KERAJAAN
// Setiap jawatan kerajaan bergaji (ADUN, Ahli Parlimen, Senator, Ahli Majlis, Exco ikut
// portfolio, MB/KM, Menteri/Timbalan Menteri ikut kementerian, TPM, PM, jawatan GLC)
// mempunyai rekod pencen sendiri:
//  - Dilantik terus dikira 1 penggal. Setiap kali kekal selepas pilihan raya juris jawatan
//    itu: +1 penggal. GLC, Senator & Ahli Majlis: +1 penggal setiap 2 tahun berterusan.
//  - Pencen = gaji pokok jawatan × bilangan penggal, dibayar SETIAP MINGGU selepas pemain
//    tidak lagi memegang jawatan itu (proses 4 minggu).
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
  if (S.exco) {
    if (S.mb) add(`mb|${nidNeg}`, `${gelaranKetua()} ${nmNeg}`, G.mb, nidNeg);
    else (Array.isArray(S.exco) ? S.exco : []).forEach((p) => add(`exco|${nidNeg}|${p}`, `Exco ${p} (${nmNeg})`, G.exco, nidNeg));
  }
  const k = S.kabinet;
  if (kabinet()) {
    if (k.jaw === "pm" || k.jaw === "tpm") add(`kab|${k.jaw}`, k.jaw === "pm" ? "Perdana Menteri" : "Timbalan Perdana Menteri", G[k.jaw], "pusat");
    else (k.kem?.length ? k.kem : ["(tanpa kementerian)"]).forEach((m) => add(`kab|${k.jaw}|${m}`, `${k.jaw === "menteri" ? "Menteri" : "Timbalan Menteri"} ${m}`, G[k.jaw], "pusat"));
  }
  if (senator()) add("senator", "Senator (Dewan Negara)", G.senator, "pusat", TEMPOH_LANTIK);
  if (ahliMajlis()) add("majlis", "Ahli Majlis PBT", G.majlis, null, TEMPOH_LANTIK);
  const GL = S.glc;
  Object.entries(GL?.jawatan || {}).forEach(([id, j]) => add(`glc|${id}|${j}`, `${JAWATAN_GLC[j]?.nama || j} ${GL.senarai?.[id]?.nama || id}`, JAWATAN_GLC[j]?.elaun || 0, null, TEMPOH_LANTIK));
  return L;
}
const kadarPencen = (r) => Math.round(r.gaji * r.penggal);
function semakPencen() {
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
      if (r.bayar) log(`🧓 Anda kembali sebagai ${c.nama}. Pencen jawatan ini (${RM(kadarPencen(r))}/mgg) DITANGGUHKAN dan akan bertambah apabila tamat nanti.`, "penting");
      Object.assign(r, { pegang: true, bayar: false, prN: bilPR(c.jur), mulaW: S.minggu });
    } else if (c.tempoh === "pr") {
      if (bilPR(c.jur) > r.prN) { r.penggal += bilPR(c.jur) - r.prN; r.prN = bilPR(c.jur); log(`🧓 Kekal sebagai ${c.nama} selepas pilihan raya: ${r.penggal} penggal (pencen kelak ${RM(c.gaji * r.penggal)}/mgg).`); }
    } else if (S.minggu - r.mulaW >= c.tempoh) { r.penggal += 1; r.mulaW += c.tempoh; }
    r.gaji = Math.max(r.gaji, c.gaji); r.nama = c.nama;
  }
  for (const [key, r] of Object.entries(P)) {
    if (r.pegang && !ada.has(key)) { r.pegang = false; r.lepasW = S.minggu; }
  }
}
function bayarPencen() {
  const P = pencenData(); let jum = 0;
  for (const r of Object.values(P)) {
    if (r.pegang || r.lepasW == null || S.minggu - r.lepasW < PROSES_PENCEN) continue;
    if (!r.bayar) { r.bayar = true; log(`🧓 Pencen ${r.nama} mula dibayar: ${RM(kadarPencen(r))} seminggu (${r.penggal} penggal × gaji pokok ${RM(r.gaji)}).`, "baik penting"); }
    jum += kadarPencen(r);
  }
  if (jum) pendapatanPeribadi(jum, `Pencen jawatan kerajaan (${Object.values(P).filter((r) => r.bayar).length})`);
  return jum;
}
const jumlahPencen = () => Object.values(pencenData()).filter((r) => r.bayar).reduce((a, r) => a + kadarPencen(r), 0);
// Mahkamah: pencen gugur hanya jika didapati bersalah
function keputusanMahkamah() {
  S.kesMahkamah = null;
  const peluang = clamp(55 - S.integ * 0.45 - 3 * (lvl("undang") - 1), 8, 60);
  if (Math.random() * 100 < peluang) {
    const P = pencenData(), n = Object.keys(P).length, nilai = Object.values(P).reduce((a, r) => a + r.gaji * r.penggal, 0);
    S.pencen = {}; (S.pencenGugur ??= []).push({ w: S.minggu, n, nilai });
    tambahPengaruh(-5); _intP(-5);
    log(`⚖️ Mahkamah mendapati anda BERSALAH. ${n ? `Semua ${n} rekod pencen jawatan kerajaan (${RM(nilai)}/mgg) digugurkan.` : "Anda belum mempunyai pencen untuk digugurkan."}`, "buruk penting");
    modal("⚖️ Keputusan Mahkamah", `<p>Mahkamah mendapati anda <b>bersalah</b> dalam kes yang dibawa selepas siasatan SPRM.</p>${n ? `<p>Semua <b>${n}</b> rekod pencen jawatan kerajaan anda (${RM(nilai)} seminggu) <b>digugurkan</b>. Jawatan yang dipegang selepas ini akan mengumpul pencen baharu dari awal.</p>` : ""}`);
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
  let h = `<section class="kad"><h2>🧓 Pencen Jawatan Kerajaan</h2><p class="kecil">Setiap jawatan kerajaan bergaji (ADUN, Ahli Parlimen, Senator, Ahli Majlis, Exco setiap portfolio, ${esc(gelaranKetua())}, Menteri/Timbalan Menteri setiap kementerian, TPM, PM dan jawatan GLC) mempunyai pencen sendiri: <b>gaji pokok × bilangan penggal</b>, dibayar setiap minggu selepas jawatan itu tamat. Dilantik terus dikira 1 penggal; setiap kali kekal selepas pilihan raya +1 penggal (GLC, Senator & Ahli Majlis: +1 setiap 2 tahun). Jika kembali memegang jawatan yang sama, pencen ditangguhkan dan penggal baharu ditambah. Pencen hanya gugur jika anda <b>didapati bersalah</b> oleh mahkamah.</p>
    <div class="harta-ring"><div><span class="kecil">Pencen diterima</span><b class="hijau">${RM(jumlahPencen())}/mgg</b></div><div><span class="kecil">Rekod pencen</span><b>${P.length}</b></div></div>
    ${S.kesMahkamah ? `<p class="merah kecil">⚖️ Kes mahkamah sedang berjalan: keputusan dalam ${S.kesMahkamah - S.minggu} minggu. Jika bersalah, semua pencen gugur.</p>` : ""}</section>`;
  const baris = (r, ket) => `<div class="baris-s"><span>${esc(r.nama)}<br><span class="kecil">${r.penggal} penggal × ${RM(r.gaji)}${ket ? ` · ${ket}` : ""}</span></span><b>${RM(kadarPencen(r))}</b></div>`;
  if (bayar.length) h += `<section class="kad"><h3>✅ Sedang dibayar (${bayar.length})</h3>${bayar.map(([, r]) => baris(r, `tamat ${tarikh(r.lepasW).teks}`)).join("")}</section>`;
  if (tunggu.length) h += `<section class="kad"><h3>⏳ Dalam proses (${tunggu.length})</h3>${tunggu.map(([, r]) => baris(r, `mula dibayar dalam ${PROSES_PENCEN - (S.minggu - r.lepasW)} minggu`)).join("")}</section>`;
  if (pegang.length) h += `<section class="kad"><h3>🏛️ Sedang dipegang: pencen terkumpul (${pegang.length})</h3><p class="kecil">Pencen jawatan ini dibayar selepas anda tidak lagi memegangnya.${pegang.some(([, r]) => r.bayar === false && r.lepasW != null) ? " Pencen lama jawatan yang dipegang semula sedang ditangguhkan." : ""}</p>${pegang.map(([, r]) => baris(r, r.lepasW != null ? "pencen lama ditangguhkan" : "")).join("")}</section>`;
  if (!P.length) h += `<section class="kad"><p class="kecil">Anda belum pernah memegang jawatan kerajaan bergaji. Menang pilihan raya, dilantik ke kerajaan atau GLC untuk mula mengumpul pencen.</p></section>`;
  if (S.pencenGugur?.length) h += `<section class="kad"><p class="kecil merah">⚖️ Pencen pernah digugurkan oleh mahkamah: ${S.pencenGugur.map((g) => `${tarikh(g.w).teks} (${g.n} rekod, ${RM(g.nilai)}/mgg)`).join(", ")}.</p></section>`;
  return h;
}
