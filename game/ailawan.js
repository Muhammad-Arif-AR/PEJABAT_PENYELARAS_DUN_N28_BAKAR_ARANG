// ============================================================
// AI PARTI LAWAN (P2.1)
// Setiap gabungan lawan di kerusi pemain (lawan utama dan lawan kedua) mempunyai:
//   dana, matlamat semasa, dan senarai tindakan. Setiap bulan (dua kali sebulan semasa musim
//   kempen) AI menilai semua tindakan yang mampu dibiayai dengan SKOR UTILITI yang dikira daripada
//   keadaan permainan, lalu memilih skor tertinggi. Setiap pilihan direkod dengan KOD SEBAB supaya
//   pemain faham kenapa lawan bertindak begitu.
// Pemain boleh menangkis serangan terkini (kos wang) untuk memulihkan sebahagian kesan.
// AI mengingati tangkisan dan kejayaan serangan (memori politik): lawan yang kerap ditangkis
// menukar taktik, lawan yang berjaya mengulanginya.
// State: S.ailawan = { [gab]: { dana, matlamat, mem: { [id]: { guna, tangkis } }, tindakan: [...] } }
// ============================================================
const TINDAKAN_LAWAN = [
  { id: "turun", nama: "Program turun padang di DM goyah", kos: 8000, sasar: "goyah",
    nilai: (o) => o.goyah.length ? 3 + o.goyah.length * 0.6 : 0, sebab: (o) => ["SASAR_DM_GOYAH", `Sokongan anda di ${o.goyahNama} hanya ${o.goyahSok}%, jadi lawan menumpukan program di sana.`],
    kesan: (o, d) => { S.bonus[d] -= 1.2; } },
  { id: "media", nama: "Serangan di media sosial", kos: 6000, serang: true,
    nilai: (o) => 2 + Math.max(0, S.viral) * 0.12 + (o.sokP > 50 ? 1.5 : 0), sebab: (o) => ["BALAS_POPULARITI", S.viral > 5 ? `Anda sedang tular (${Math.round(S.viral)}), jadi lawan cuba memadam momentum anda.` : `Sokongan purata anda ${o.sokP}%, cukup tinggi untuk dilihat sebagai ancaman.`],
    kesan: () => { kesanSemua(-0.35); S.viral = clamp(S.viral - 4, -50, 50); } },
  { id: "integriti", nama: "Dedah isu integriti anda", kos: 10000, serang: true,
    nilai: (o) => (S.integ < 55 ? (55 - S.integ) * 0.25 : 0) + (S.sprm > 20 ? S.sprm * 0.08 : 0), sebab: () => ["EKSPLOITASI_INTEGRITI", `Integriti anda ${Math.round(S.integ)} dan risiko SPRM ${Math.round(S.sprm)}: lawan melihat peluang untuk mendedahkannya.`],
    kesan: () => { kesanSemua(-0.7); S.viral = clamp(S.viral - 6, -50, 50); } },
  { id: "aduan", nama: "Tunggang aduan rakyat yang belum selesai", kos: 5000, serang: true,
    // Paling kerap sekali setiap 8 minggu merentas semua parti lawan (aduan yang sama sudah didenda apabila tular)
    nilai: (o) => (o.masalah >= 5 && !(S._tunggangAduanW > S.minggu - 8) ? 1.5 + o.masalah * 0.18 : 0), sebab: (o) => ["EKSPLOITASI_ADUAN", `Ada ${o.masalah} masalah rakyat yang belum anda selesaikan; lawan menjadikannya modal politik.`],
    kesan: (o) => { S._tunggangAduanW = S.minggu; kesanSemua(-0.25 - Math.min(0.5, o.masalah * 0.02)); } },
  { id: "ceramah", nama: "Ceramah umum besar-besaran", kos: 20000, kempen: true,
    nilai: (o) => (o.kePRN <= 13 ? 4 + (13 - o.kePRN) * 0.35 : 0), sebab: (o) => ["KEMPEN_PRA_PILIHAN_RAYA", `Hari mengundi tinggal ${o.kePRN} minggu; lawan menggerakkan jentera penuh.`],
    kesan: (o) => { kesanSemua(-0.5); o.goyah.slice(0, 2).forEach((d) => (S.bonus[d] -= 0.6)); } },
  { id: "kubu", nama: "Pertahan kubu sendiri", kos: 7000, sasar: "kubu",
    nilai: (o) => (o.kubu.length && o.sokP > 47 ? 1.5 + o.kubu.length * 0.25 : 0.5), sebab: (o) => ["PERTAHAN_KUBU", o.kubu.length ? `${o.kubu.length} DM masih kubu lawan; mereka tidak mahu kubu itu terhakis.` : "Lawan mengukuhkan penyokong tegar mereka."],
    kesan: (o, d) => { if (d != null) S.bonus[d] -= 0.5; } },
  { id: "dana", nama: "Kutip dana parti", kos: 0,
    nilai: (o, A) => (A.dana < 15000 ? 6 : A.dana < 30000 ? 2 : 0.2), sebab: (o, A) => ["DANA_RENDAH", `Dana kempen lawan tinggal ${RM(A.dana)}; mereka mengutip dana dahulu.`],
    kesan: (o, d, A) => { A.dana += 25000; } },
];
function gabLawanAI() {
  const g = gab(), u = lawanUtama(g), h = S.kerusi.hasil?.undi || {};
  const kedua = Object.entries(h).filter(([b]) => b !== g && b !== u && b !== "LAIN").sort((a, b) => b[1] - a[1])[0]?.[0];
  return [u, kedua].filter(Boolean);
}
function dataAI(g) {
  const A = ((S.ailawan ??= {})[g] ??= { dana: 40000, matlamat: "", mem: {}, tindakan: [] });
  A.mem ??= {}; A.tindakan ??= [];
  return A;
}
function pemimpinLawan(g) {
  const s = (S.seteru || []).find((x) => x.jenis === "lawan" && PARTI.find((p) => p.id === x.parti)?.gab === g);
  return s ? `${s.nama} (${s.parti})` : `Pimpinan ${g}`;
}
// Pemerhatian keadaan yang digunakan oleh semua tindakan
function pemerhatianAI() {
  const sk = DM.map((d, i) => sok(i));
  const goyah = sk.map((v, i) => [v, i]).filter(([v]) => v >= 40 && v < 55).sort((a, b) => DM[b[1]].pemilih - DM[a[1]].pemilih).map(([, i]) => i);
  const kubu = sk.map((v, i) => [v, i]).filter(([v]) => v < 40).map(([, i]) => i);
  return { sk, goyah, kubu, sokP: +sokPurata().toFixed(1), kePRN: Math.max(0, S.prn - S.minggu), masalah: typeof senaraiMasalah === "function" ? senaraiMasalah().length : (S.aduan?.length || 0),
    goyahNama: goyah.length ? DM[goyah[0]].nama : "", goyahSok: goyah.length ? Math.round(sk[goyah[0]]) : 0 };
}
// Nilai semua tindakan; kembalikan senarai bersusun dengan skor dan pecahan
function nilaiTindakanAI(g, o = pemerhatianAI()) {
  const A = dataAI(g);
  return TINDAKAN_LAWAN.map((t) => {
    if (t.kos > A.dana) return null;
    let skor = t.nilai(o, A);
    if (!skor) return null;
    const m = A.mem[t.id] || { guna: 0, tangkis: 0, jaya: 0 };
    // Memori: kerap ditangkis → kurang menarik; berjaya → lebih menarik; elak ulang terlalu kerap
    const ulang = A.tindakan.slice(0, 2).filter((x) => x.id === t.id).length;
    skor *= 1 - Math.min(0.6, m.tangkis * 0.15) + Math.min(0.3, m.jaya * 0.05) - ulang * 0.25;
    skor -= t.kos / 20000; // kos wang
    return { t, skor: +skor.toFixed(2), m };
  }).filter((x) => x && x.skor > 0).sort((a, b) => b.skor - a.skor);
}
function laksanaAI(g) {
  const A = dataAI(g), o = pemerhatianAI(), L = nilaiTindakanAI(g, o);
  if (!L.length) return null;
  const { t, skor } = L[0], [kod, teks] = t.sebab(o, A);
  const d = t.sasar === "goyah" ? o.goyah[0] : t.sasar === "kubu" ? o.kubu[0] : null;
  if (t.sasar === "goyah" && d == null) return null;
  A.dana -= t.kos;
  const s0 = sokPurata();
  denganPunca(`Gerak lawan ${g}: ${t.nama.toLowerCase()}`, () => t.kesan(o, d, A));
  const kesanSok = +(sokPurata() - s0).toFixed(2);
  const m = (A.mem[t.id] ??= { guna: 0, tangkis: 0, jaya: 0 }); m.guna++;
  const rek = { w: S.minggu, id: t.id, nama: t.nama, dm: d != null ? DM[d].nama : null, kos: t.kos, skor, kod, sebab: teks, kesanSok, serang: !!t.serang || !!t.sasar, tangkis: false,
    alt: L.slice(1, 3).map((x) => `${x.t.nama} (${x.skor})`) };
  A.tindakan.unshift(rek); A.tindakan = A.tindakan.slice(0, 12);
  A.matlamat = o.kePRN <= 13 ? "Menang pilihan raya akan datang" : o.sokP >= 50 ? "Menghakis sokongan anda yang tinggi" : o.goyah.length ? "Merampas DM goyah" : "Mengekalkan kubu dan mengumpul dana";
  if (t.id !== "dana") log(`🎯 ${pemimpinLawan(g)}: ${t.nama}${rek.dm ? ` di ${rek.dm}` : ""}. Sebab: ${teks}${kesanSok ? ` Sokongan anda ${kesanSok > 0 ? "+" : ""}${kesanSok}.` : ""}`, rek.serang ? "buruk" : "");
  return rek;
}
// Pemain menangkis serangan terkini: kos ikut kos serangan, pulih 60% kesan sokongan
function kosTangkis(r) { return Math.round(Math.max(3000, r.kos * 0.8) / 500) * 500; }
function tangkisAI(g, i) {
  const A = dataAI(g), r = A.tindakan[i];
  if (!r || r.tangkis || !r.serang || S.minggu - r.w > 4 || r.kesanSok >= 0) return toast("Serangan ini tidak boleh ditangkis lagi.");
  const kos = kosTangkis(r);
  if (!bayar(kos, "sendiri")) return render();
  r.tangkis = true; (A.mem[r.id] ??= { guna: 0, tangkis: 0, jaya: 0 }).tangkis++;
  denganPunca(`Tangkis gerak lawan ${g}`, () => kesanSemua(-r.kesanSok * 0.6));
  xp("media", 6);
  log(`🛡️ Anda menangkis "${r.nama}" oleh ${pemimpinLawan(g)} dengan kenyataan balas dan bukti (${RM(kos)}). Sebahagian kesan dipulihkan.`, "baik");
  simpan(); render();
}
function kadAILawan() {
  if (!S || gab() === "BEBAS" && !S.calon) return "";
  const G = gabLawanAI();
  if (!G.length) return "";
  let h = `<section class="kad"><h3>🎯 Gerak parti lawan</h3><p class="kecil">Parti lawan membuat keputusan setiap bulan berdasarkan kelemahan anda. Setiap gerak disertakan sebab yang dikesan oleh pasukan risikan anda.</p>`;
  G.forEach((g) => {
    const A = dataAI(g), L = A.tindakan.filter((x) => x.id !== "dana").slice(0, 3);
    h += `<h4>${esc(g)} · ${esc(pemimpinLawan(g))}</h4><p class="kecil">Matlamat: <b>${esc(A.matlamat || "Memerhati keadaan")}</b> · Anggaran dana kempen: ${RM(Math.max(0, A.dana))}</p>`;
    h += L.length ? L.map((r) => {
      const i = A.tindakan.indexOf(r), boleh = r.serang && !r.tangkis && S.minggu - r.w <= 4 && r.kesanSok < 0;
      return `<div class="baris-s"><span><b>${esc(r.nama)}</b>${r.dm ? ` di ${esc(r.dm)}` : ""} <span class="kecil">· ${tarikh(r.w).teks}</span><br><span class="kecil">${esc(r.sebab)} Kod: ${esc(r.kod)}. Skor ${r.skor}${r.alt?.length ? `; pilihan lain: ${esc(r.alt.join(", "))}` : ""}.</span></span>
        ${boleh ? `<button class="kedua kecil" style="white-space:nowrap;flex-shrink:0" onclick="tangkisAI('${g}',${i})">🛡️ Tangkis ${RM(kosTangkis(r))}</button>` : r.tangkis ? `<span class="kecil hijau" style="white-space:nowrap;flex-shrink:0">Ditangkis</span>` : `<b style="white-space:nowrap;flex-shrink:0" class="${r.kesanSok < 0 ? "merah" : ""}">${r.kesanSok ? r.kesanSok.toFixed(2) : ""}</b>`}</div>`;
    }).join("") : `<p class="kecil">Belum ada gerak yang dikesan.</p>`;
  });
  return h + `</section>`;
}
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__ailawan() {
    const t0 = S ? tarikh() : null, w0 = S?.minggu;
    const r = _ms.apply(this, arguments);
    try {
      if (S && !S.tamat && S.minggu !== w0 && (gab() !== "BEBAS" || S.calon)) {
        const t1 = tarikh(), bulanBaru = t1.bulan !== t0.bulan, kempen = S.prn - S.minggu <= 13 && S.prn > S.minggu;
        // Dana masuk setiap bulan; tindakan setiap bulan (dan pertengahan bulan semasa musim kempen)
        if (bulanBaru) gabLawanAI().forEach((g) => { dataAI(g).dana += 18000 + Math.round((100 - sokPurata()) * 300); });
        if (bulanBaru || (kempen && t1.d.getDate() >= 14 && t1.d.getDate() < 21)) gabLawanAI().forEach((g) => laksanaAI(g));
        // Memori kejayaan: serangan yang tidak ditangkis selepas 4 minggu dikira berjaya
        gabLawanAI().forEach((g) => { const A = dataAI(g); A.tindakan.forEach((x) => { if (x.serang && !x.tangkis && !x.jayaDikira && S.minggu - x.w > 4) { x.jayaDikira = true; (A.mem[x.id] ??= { guna: 0, tangkis: 0, jaya: 0 }).jaya++; } }); });
      }
    } catch (e) { console.error(e); }
    return r;
  };
  const _vp = vPRN;
  vPRN = function vPRN__ailawan() { return kadAILawan() + _vp.apply(this, arguments); };
}
