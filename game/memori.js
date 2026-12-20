// ============================================================
// MEMORI POLITIK (P2.3)
// Pihak-pihak dalam dunia permainan mengingati tindakan pemain dan kepercayaan mereka berubah:
//   pimpinan  — pimpinan parti sendiri
//   pengundi  — pengundi di kawasan pemain
//   komp:X    — rakan komponen gabungan X
//   lawan:G   — gabungan lawan G (kepercayaan negatif = dendam)
// Setiap ingatan menambah atau menolak kepercayaan (-100 hingga 100). Kepercayaan susut perlahan
// ke arah neutral (0.5% seminggu), tetapi peristiwa besar ditanda "kekal" dan tidak dilupakan.
// Kesan kepercayaan:
//   - pimpinan: hanyutan pengaruh mingguan (hingga ±0.15)
//   - pengundi: hanyutan sokongan mingguan (hingga ±0.08 mata)
//   - komp:X:   hanyutan hubungan dengan komponen X (hingga ±0.5 seminggu)
//   - lawan:G:  dendam menjadikan serangan lawan lebih kerap (skor serangan hingga +30%)
// Sebulan sekali, pihak yang kepercayaannya kuat menyebut semula ingatan mereka dalam log.
// State: S.memori = { [kunci]: { percaya, mem: [{ w, nilai, teks, kekal, n }] } }, S._partiLepas
// ============================================================
const NAMA_MEMORI = (k) => k === "pimpinan" ? `Pimpinan ${parti().id}` : k === "pengundi" ? `Pengundi ${kerusiLabel()}` : k.startsWith("komp:") ? `Rakan komponen ${k.slice(5)}` : k.startsWith("lawan:") ? `Gabungan lawan ${k.slice(6)}` : k;
function dataMemori(k) { const M = (S.memori ??= {}); return (M[k] ??= { percaya: 0, mem: [] }); }
function ingatPolitik(k, nilai, teks, kekal = false) {
  if (!S || !k) return;
  const D = dataMemori(k), m0 = D.mem[0];
  D.percaya = clamp(D.percaya + nilai, -100, 100);
  if (m0 && m0.teks === teks && m0.w === S.minggu) { m0.nilai = +(m0.nilai + nilai).toFixed(2); m0.n = (m0.n || 1) + 1; m0.kekal ||= kekal; }
  else D.mem.unshift({ w: S.minggu, nilai: +nilai.toFixed(2), teks, kekal });
  // Simpan 12 ingatan: yang kekal diutamakan
  if (D.mem.length > 12) { const kk = D.mem.filter((x) => x.kekal), bb = D.mem.filter((x) => !x.kekal); D.mem = [...kk.slice(0, 6), ...bb].sort((a, b) => b.w - a.w).slice(0, 12); }
}
const percaya = (k) => S?.memori?.[k]?.percaya || 0;
function labelPercaya(v) { return v >= 50 ? "Sangat percaya" : v >= 20 ? "Percaya" : v > -20 ? "Berkecuali" : v > -50 ? "Curiga" : "Tidak percaya langsung"; }
function mingguanMemori(bulanBaru) {
  const M = S.memori || {};
  // Susut ke neutral; peristiwa kekal menahan kepercayaan daripada susut melepasi jumlahnya
  Object.values(M).forEach((D) => {
    const lantai = D.mem.filter((x) => x.kekal).reduce((a, x) => a + x.nilai, 0) * 0.5;
    const v = D.percaya * 0.995;
    D.percaya = lantai < 0 ? Math.min(v, Math.max(D.percaya, lantai)) : lantai > 0 ? Math.max(v, Math.min(D.percaya, lantai)) : v;
  });
  if (M.pimpinan && Math.abs(M.pimpinan.percaya) >= 5) denganPunca("Kepercayaan pimpinan parti terhadap anda (memori politik)", () => (S.pengaruh = clamp(S.pengaruh + clamp(M.pimpinan.percaya * 0.0015, -0.15, 0.15), 0, 100)));
  if (M.pengundi && Math.abs(M.pengundi.percaya) >= 5) denganPunca("Kepercayaan pengundi terhadap anda (memori politik)", () => kesanSemua(clamp(M.pengundi.percaya * 0.0008, -0.08, 0.08)));
  if (typeof ubahHub === "function" && typeof komponenLain === "function") komponenLain().forEach((c) => { const v = percaya("komp:" + c); if (Math.abs(v) >= 5) ubahHub(clamp(v * 0.01, -0.5, 0.5), c); });
  // Ingatan disebut semula sebulan sekali
  if (bulanBaru) {
    const calon = Object.entries(M).filter(([, D]) => Math.abs(D.percaya) >= 30 && D.mem.length);
    if (calon.length) {
      const [k, D] = calon[Math.floor(Math.random() * calon.length)], m = D.mem.find((x) => x.kekal) || D.mem[0];
      log(`🧠 ${NAMA_MEMORI(k)} masih ingat: ${m.teks} (${tarikh(m.w).teks}). Kepercayaan mereka kini ${labelPercaya(D.percaya).toLowerCase()}.`, D.percaya >= 0 ? "baik" : "buruk");
    }
  }
  // Tukar parti: pimpinan baharu curiga, pengundi ingat
  if (S._partiLepas && S._partiLepas !== S.parti) {
    const lama = S._partiLepas;
    if (S.memori?.pimpinan) S.memori["pimpinan:" + lama] = S.memori.pimpinan;
    delete S.memori?.pimpinan;
    ingatPolitik("pimpinan", -10, `Anda baru menyertai ${S.parti === "BEBAS" ? "barisan bebas" : S.parti} selepas meninggalkan ${lama}`, true);
    ingatPolitik("pengundi", -8, `Anda bertukar parti daripada ${lama}`, true);
  }
  S._partiLepas = S.parti;
}
function kadMemori() {
  if (!S?.memori) return "";
  const L = Object.entries(S.memori).filter(([k, D]) => !k.startsWith("pimpinan:") && D.mem.length).sort((a, b) => Math.abs(b[1].percaya) - Math.abs(a[1].percaya));
  if (!L.length) return "";
  return `<section class="kad"><h3>🧠 Memori politik</h3><p class="kecil">Pihak lain mengingati tindakan anda. Kepercayaan mereka mempengaruhi pengaruh, sokongan, hubungan gabungan dan kekerapan serangan lawan.</p>
    ${L.map(([k, D]) => `<h4>${esc(NAMA_MEMORI(k))}: <span class="${D.percaya >= 0 ? "hijau" : "merah"}">${labelPercaya(D.percaya)} (${D.percaya >= 0 ? "+" : "−"}${Math.abs(D.percaya).toFixed(0)})</span></h4>
      ${D.mem.slice(0, 3).map((m) => `<div class="baris-s"><span class="kecil">${m.kekal ? "📌 " : ""}${esc(m.teks)}${m.n > 1 ? ` (${m.n} kali)` : ""} · ${tarikh(m.w).teks}</span><b class="${m.nilai >= 0 ? "hijau" : "merah"}" style="white-space:nowrap">${m.nilai >= 0 ? "+" : "−"}${Math.abs(m.nilai).toFixed(1)}</b></div>`).join("")}`).join("")}</section>`;
}
{
  const _pm = penaltiMasalah;
  penaltiMasalah = function penaltiMasalah__memori(p) { const r = _pm.apply(this, arguments); try { ingatPolitik("pengundi", -p * 1.5, "Masalah rakyat dibiarkan tanpa maklum balas lebih 3 bulan"); } catch (e) { console.error(e); } return r; };
  const _sa = selesaiAduan;
  selesaiAduan = function selesaiAduan__memori(id) { const ada = S.aduan.some((x) => x.id === id), r = _sa.apply(this, arguments); try { if (ada && !S.aduan.some((x) => x.id === id)) ingatPolitik("pengundi", 1, "Anda menyelesaikan aduan dan permohonan penduduk"); } catch (e) { console.error(e); } return r; };
  const _ji = jawabIsu;
  jawabIsu = function jawabIsu__memori(n, idx = 0) {
    const L = typeof isuL === "function" ? isuL() : [], it = L[idx] || S.isu, p = it?.p?.[n], r = _ji.apply(this, arguments);
    try { const masih = (typeof isuL === "function" ? isuL() : []).includes(it) || S.isu === it; if (p && !masih) ingatPolitik("pengundi", p.kos > 0 ? 1.5 : 0.3, p.kos > 0 ? "Anda mengambil tindakan sebenar atas isu semasa" : "Anda memberi kenyataan tentang isu semasa"); } catch (e) { console.error(e); }
    return r;
  };
  const _bp = belanjaPengaruh;
  belanjaPengaruh = function belanjaPengaruh__memori(id) {
    const w0 = S.wang, r = _bp.apply(this, arguments);
    try { const nilai = { hormat: 2, taja: 3, jamuan: 3, derma: 5 }[id]; if (S.wang < w0 && nilai) ingatPolitik("pimpinan", nilai, { hormat: "Anda kerap berkunjung hormat kepada pimpinan", taja: "Anda menaja program sayap parti", jamuan: "Anda menjamu pemimpin parti", derma: "Anda menyumbang besar kepada tabung parti" }[id]); } catch (e) { console.error(e); }
    return r;
  };
  const _sm = simpanManifesto;
  simpanManifesto = function simpanManifesto__memori() {
    const p0 = S.pengaruh, r = _sm.apply(this, arguments);
    try { if (S.manifesto && p0 - S.pengaruh >= 11) ingatPolitik("pimpinan", -15, "Manifesto calon anda bercanggah dengan dasar parti", true); } catch (e) { console.error(e); }
    return r;
  };
  const _jk = jawabKomp;
  jawabKomp = function jawabKomp__memori(id, pil, auto) {
    const rk = (S.respKomp || []).find((x) => x.id === id), r = _jk.apply(this, arguments);
    try {
      if (rk && !(S.respKomp || []).includes(rk)) {
        const [v, t] = pil === "jumpa" ? [6, "Anda berjumpa untuk berbincang secara tertutup"] : pil === "balas" || pil === "amaran" ? [-6, pil === "balas" ? "Anda membalas kritikan mereka secara terbuka" : "Anda memberi amaran terbuka kepada mereka"] : [-2, auto ? "Anda tidak memberi sebarang respons" : "Anda mengabaikan mereka"];
        ingatPolitik("komp:" + rk.c, v, t);
      }
    } catch (e) { console.error(e); }
    return r;
  };
  if (typeof tangkisAI === "function") {
    const _tg = tangkisAI;
    tangkisAI = function tangkisAI__memori(g, i) { const r0 = S.ailawan?.[g]?.tindakan?.[i], ok0 = r0?.tangkis, r = _tg.apply(this, arguments); try { if (r0 && !ok0 && r0.tangkis) ingatPolitik("lawan:" + g, -5, `Serangan "${r0.nama}" mereka anda tangkis`); } catch (e) { console.error(e); } return r; };
  }
  if (typeof nilaiTindakanAI === "function") {
    const _nt = nilaiTindakanAI;
    nilaiTindakanAI = function nilaiTindakanAI__memori(g, o) {
      const L = _nt.apply(this, arguments), dendam = Math.max(0, -percaya("lawan:" + g));
      if (dendam >= 10) L.forEach((x) => { if (x.t.serang) x.skor = +(x.skor * (1 + Math.min(0.3, dendam / 100))).toFixed(2); });
      return L.sort((a, b) => b.skor - a.skor);
    };
  }
  const _sp = selesaiPRN;
  selesaiPRN = function selesaiPRN__memori(hasil, tk, tl, lawanNama, adaCalon) {
    const r = _sp.apply(this, arguments);
    try { if (S.calon || adaCalon) ingatPolitik("pengundi", tk > tl ? 5 : -3, tk > tl ? "Mereka memilih anda dalam pilihan raya" : "Mereka menolak anda dalam pilihan raya", true); } catch (e) { console.error(e); }
    return r;
  };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__memori() {
    const t0 = S ? tarikh() : null, w0 = S?.minggu, r = _ms.apply(this, arguments);
    try { if (S && S.minggu !== w0) mingguanMemori(tarikh().bulan !== t0.bulan); } catch (e) { console.error(e); }
    return r;
  };
  const _vp = vParti;
  vParti = function vParti__memori() { return _vp.apply(this, arguments) + kadMemori(); };
}
