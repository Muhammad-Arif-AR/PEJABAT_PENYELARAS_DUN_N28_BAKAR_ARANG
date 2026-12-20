// ============================================================
// BARISAN KESAN TERTUNDA (P2.2)
// Sebahagian akibat tindakan tidak berlaku serta-merta. Kesan dijadualkan dan dilaksanakan
// pada minggu yang ditetapkan, direkod dalam panel "Kenapa berubah?" dengan punca asal.
//   jadualKesan(mgg, { jenis, nilai, dm, punca, teks, syarat })
//   jenis: sok (semua DM), dm (satu DM), pengaruh, viral, integ, wang, naratif (serangan lawan
//          yang tidak ditangkis; batal jika ditangkis sebelum tarikh)
// Sumber kesan tertunda yang dibina:
//   - Respons isu: penilaian rakyat 4 minggu kemudian (tindakan sebenar dihargai; janji tanpa
//     integriti dipersoal).
//   - Aduan diselesaikan: penduduk DM merasai hasilnya 4 minggu kemudian.
//   - Rumah terbuka dan jamuan pemimpin: jemputan balas dan sokongan dalaman 6 minggu kemudian.
//   - Serangan lawan yang tidak ditangkis: naratif berlarutan 3 minggu kemudian.
// State: S.kesanT = [{ id, w, jenis, nilai, dm, punca, teks, gab, idx, dibuat }]
// ============================================================
function jadualKesan(mgg, k) {
  if (!S) return null;
  const e = { id: (S.nextId = (S.nextId || 1) + 1), w: S.minggu + Math.max(1, Math.round(mgg)), dibuat: S.minggu, ...k };
  (S.kesanT ??= []).push(e);
  if (S.kesanT.length > 60) S.kesanT = S.kesanT.slice(-60);
  return e;
}
const TERAP_KESAN_T = {
  sok: (k) => kesanSemua(k.nilai),
  dm: (k) => { if (S.bonus[k.dm] != null) S.bonus[k.dm] += k.nilai; },
  pengaruh: (k) => { S.pengaruh = clamp(S.pengaruh + k.nilai, 0, 100); },
  viral: (k) => { S.viral = clamp(S.viral + k.nilai, -50, 50); },
  integ: (k) => { S.integ = clamp(S.integ + k.nilai, 0, 100); },
  wang: (k) => ubahWang(k.nilai, k.punca),
  naratif: (k) => {
    const r = S.ailawan?.[k.gab]?.tindakan?.find((x) => x.w === k.wTindak && x.id === k.idTindak);
    if (r?.tangkis) return false; // ditangkis: naratif mati
    kesanSemua(k.nilai);
  },
};
function prosesKesanT() {
  const L = S.kesanT || [];
  if (!L.length) return;
  const sampai = L.filter((k) => k.w <= S.minggu), baki = L.filter((k) => k.w > S.minggu);
  S.kesanT = baki;
  sampai.forEach((k) => {
    const f = TERAP_KESAN_T[k.jenis]; if (!f) return;
    const ok = denganPunca(k.punca, () => f(k));
    if (ok !== false && k.teks) log(`⏳ ${k.teks}`, k.nilai >= 0 ? "baik" : "buruk");
  });
}
function htmlKesanT() {
  const L = (S.kesanT || []).slice().sort((a, b) => a.w - b.w);
  if (!L.length) return "";
  const lbl = { sok: "sokongan semua DM", dm: "sokongan DM", pengaruh: "pengaruh", viral: "tular", integ: "integriti", wang: "wang", naratif: "sokongan (jika tidak ditangkis)" };
  return `<h3>⏳ Kesan tertunda akan datang</h3>${L.slice(0, 8).map((k) => `<div class="baris-s"><span>${esc(k.punca)}<br><span class="kecil">Dalam ${k.w - S.minggu} minggu · ${lbl[k.jenis] || k.jenis}${k.dm != null && DM[k.dm] ? ` (${esc(DM[k.dm].nama)})` : ""}</span></span><b class="${k.nilai >= 0 ? "hijau" : "merah"}">${k.nilai >= 0 ? "+" : "−"}${k.jenis === "wang" ? RM(Math.abs(k.nilai)) : Math.abs(k.nilai).toFixed(2)}</b></div>`).join("")}${L.length > 8 ? `<p class="kecil">Dan ${L.length - 8} kesan lain.</p>` : ""}`;
}
{
  // Respons isu → penilaian rakyat
  const _ji = jawabIsu;
  jawabIsu = function jawabIsu__kesantertunda(n, idx = 0) {
    const L = typeof isuL === "function" ? isuL() : [], it = L[idx] || S.isu, p = it?.p?.[n];
    const r = _ji.apply(this, arguments);
    try {
      const masih = (typeof isuL === "function" ? isuL() : []).includes(it) || S.isu === it;
      if (p && !p.rujuk && !masih) {
        const nyata = p.kos > 0, baik = S.integ >= 50;
        const nilai = nyata ? (baik ? 0.35 : 0.15) : (baik ? 0.1 : -0.2);
        jadualKesan(4, { jenis: "sok", nilai, punca: `Penilaian rakyat terhadap respons isu "${it.t}"`, teks: nilai >= 0 ? `Rakyat menilai respons anda terhadap isu "${it.t}" sebagai tindakan yang ditunaikan.` : `Rakyat mempersoal respons anda terhadap isu "${it.t}" kerana tiada tindakan susulan yang jelas.` });
      }
    } catch (e) { console.error(e); }
    return r;
  };
  // Aduan selesai → hasil dirasai
  const _sa = selesaiAduan;
  selesaiAduan = function selesaiAduan__kesantertunda(id) {
    const a = S.aduan.find((x) => x.id === id);
    const r = _sa.apply(this, arguments);
    try { if (a && !S.aduan.some((x) => x.id === id) && DM[a.dm]) jadualKesan(4, { jenis: "dm", dm: a.dm, nilai: 0.5, punca: `Penduduk merasai hasil aduan "${a.t}"`, teks: `Penduduk DM ${DM[a.dm].nama} merasai hasil penyelesaian aduan "${a.t}" dan bercerita tentangnya.` }); } catch (e) { console.error(e); }
    return r;
  };
  // Rumah terbuka & jamuan → jemputan balas
  const _bp = belanjaPengaruh;
  belanjaPengaruh = function belanjaPengaruh__kesantertunda(id) {
    const w0 = S.wang, r = _bp.apply(this, arguments);
    try {
      if (S.wang < w0 && id === "rumah") jadualKesan(6, { jenis: "sok", nilai: 0.3, punca: "Jemputan balas selepas rumah terbuka", teks: "Penduduk yang hadir rumah terbuka anda menjemput anda ke majlis mereka; hubungan bertambah erat." });
      if (S.wang < w0 && id === "jamuan") jadualKesan(6, { jenis: "pengaruh", nilai: 1, punca: "Sokongan pemimpin selepas jamuan makan malam", teks: "Pemimpin yang hadir jamuan anda menyebut nama anda dalam mesyuarat parti." });
    } catch (e) { console.error(e); }
    return r;
  };
  // Serangan lawan → naratif berlarutan
  if (typeof laksanaAI === "function") {
    const _la = laksanaAI;
    laksanaAI = function laksanaAI__kesantertunda(g) {
      const rek = _la.apply(this, arguments);
      try { if (rek?.serang && rek.kesanSok < 0 && rek.id !== "aduan") jadualKesan(3, { jenis: "naratif", gab: g, wTindak: rek.w, idTindak: rek.id, nilai: +(rek.kesanSok * 0.3).toFixed(2), punca: `Naratif lawan berlarutan: ${rek.nama.toLowerCase()}`, teks: `Naratif "${rek.nama}" oleh lawan masih dibincangkan kerana tidak dijawab.` }); } catch (e) { console.error(e); }
      return rek;
    };
  }
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__kesantertunda() {
    const w0 = S?.minggu, r = _ms.apply(this, arguments);
    try { if (S && S.minggu !== w0) prosesKesanT(); } catch (e) { console.error(e); }
    return r;
  };
  const _bk = bukaKenapa;
  bukaKenapa = function bukaKenapa__kesantertunda() {
    const r = _bk.apply(this, arguments);
    const h = htmlKesanT(); if (h) { const m = [...document.querySelectorAll(".modal")].pop(), box = m?.querySelector(".modal-i"); box?.insertAdjacentHTML("beforeend", h); }
    return r;
  };
}
