// ============================================================
// FASA 13: ENJIN PERISTIWA PINTAR (perkara 58, 64, 65, 66, 74, 85, 108, 119, 120, 124, 125, 177)
// Peristiwa dijana daripada keadaan semasa (jawatan, DM lemah, seteru, kenalan, musim, bulan, integriti, tular).
// Setiap peristiwa ada pilihan; jika tidak dijawab dalam 2 minggu, pilihan lalai (biasanya terburuk) dikenakan.
// Tidak menyekat minggu seterusnya; dipaparkan dalam kad "🎭 Peristiwa" di Utama.
// Juga: 🔔 Amaran awal (74) dan 📅 Hari ini dalam karier (108).
// State: S.peristiwaAktif[], S.peristiwaRekod[], S.rahsia[] (sogokan diterima → boleh terbongkar)
// ============================================================
const _dmLemah = () => DM.map((d, i) => ({ d, i, v: sok(i) })).sort((a, b) => a.v - b.v)[0];
const _dmRawak = () => { const i = rint(0, DM.length - 1); return { d: DM[i], i }; };
const _seteru = () => (typeof seteru === "function" ? pick(seteru()).nama : "Seorang ahli politik lawan");
const _wakil = () => S.adun || S.exco?.length || S.mb || (typeof kabinet === "function" && kabinet());
const BULAN_PERAYAAN = { 3: ["Hari Raya Aidilfitri", "melayu"], 2: ["Tahun Baru Cina", "cina"], 11: ["Deepavali", "india"], 12: ["Krismas", "lain"], 8: ["Hari Kebangsaan", "semua"], 5: ["Hari Raya Aidiladha", "melayu"] };

const PERISTIWA = [
  // ---- 85: Sogokan ----
  { id: "sogok", w: () => (_wakil() ? 1.2 : 0.2), buat: () => { const n = rint(5, 50) * 10000; return {
    tajuk: "💼 Tawaran sogokan", teks: `Seorang kontraktor menawarkan ${RM(n)} secara tunai jika anda "membantu" syarikatnya mendapat projek di kawasan anda.`,
    pil: [
      { t: "Tolak dengan tegas", k: () => { _int(2); log("🛡️ Anda menolak tawaran sogokan kontraktor.", "baik"); } },
      { t: "Lapor kepada SPRM", k: () => { _int(4); tambahPengaruh(0.5); _vir(1.5); log("🛡️ Anda melaporkan cubaan sogokan kepada SPRM. Kontraktor ditahan.", "baik penting"); if (typeof beritaBaru === "function") beritaBaru({ sek: "skandal", jenis: "puji", pemain: true, tajuk: `${namaPenuh()} lapor cubaan rasuah kepada SPRM` }); } },
      { t: `Terima ${RM(n)}`, k: () => { ubahWang(n, "Wang daripada kontraktor (tidak diisytihar)", "lain"); _int(-4); (S.rahsia ||= []).push({ jenis: "sogok", n, w: S.minggu }); log(`💰 Anda menerima ${RM(n)} daripada kontraktor.`, "buruk"); } },
    ], lalai: 0 }; } },
  // ---- 125: Gaffe ----
  { id: "gaffe", w: () => 0.8 + Math.max(0, 5 - lvl("pidato")) * 0.1, buat: () => { const ayat = pick(["menyebut nama kampung yang salah semasa ceramah", "berjenaka tentang kos sara hidup yang dianggap tidak sensitif", "tersasul memuji dasar parti lawan", "terlupa nama Menteri Besar semasa ucapan"]); return {
    tajuk: "🎤 Tersalah cakap tular", teks: `Klip anda ${ayat} tersebar di media sosial.`,
    pil: [
      { t: "Mohon maaf secara terbuka", k: () => { _vir(-0.5); _int(1); log("🙏 Anda memohon maaf; netizen kebanyakannya menerima.", "baik"); } },
      { t: "Jelaskan konteks (kemahiran PR)", k: () => { if (Math.random() * 100 < 40 + lvl("pr") * 5 + lvl("krisis") * 3) { _vir(0.5); log("🗣️ Penjelasan anda meredakan keadaan.", "baik"); } else { _vir(-2); kesanSemua(-0.1); log("🗣️ Penjelasan anda dianggap berdalih; kritikan bertambah.", "buruk"); } } },
      { t: "Diam sahaja", k: () => { _vir(-1.5); kesanSemua(-0.08); log("🤐 Anda berdiam diri; isu berlarutan beberapa hari.", "buruk"); } },
    ], lalai: 2 }; } },
  // ---- 119: Deepfake ----
  { id: "deepfake", w: () => 0.4 + (S.calon ? 0.6 : 0) + Math.max(0, S.viral) * 0.01, buat: () => ({
    tajuk: "🤖 Video palsu (deepfake) tersebar", teks: `Video palsu menunjukkan anda membuat kenyataan perkauman tersebar di aplikasi pesanan. Penyokong ${_seteru()} dikatakan antara yang menyebarkannya.`,
    pil: [
      { t: "Buat laporan polis & MCMC", k: () => { _int(0.5); kesanSemua(-0.05); log("🚓 Laporan polis dibuat; video palsu disekat.", "baik"); } },
      { t: "Sidang media & analisis forensik (RM5,000)", k: () => { if (!bayar(5000, "sendiri")) return; _vir(1); kesanSemua(0.05); log("🔬 Analisis forensik membuktikan video itu palsu.", "baik"); } },
      { t: "Failkan saman (RM20,000)", k: () => { if (!bayar(20000, "sendiri")) return; (S.saman ||= []).push({ jenis: "plaintif", w: S.minggu, siap: S.minggu + rint(10, 20), lawan: "penyebar video palsu" }); log("⚖️ Saman difailkan terhadap penyebar video palsu."); } },
      { t: "Abaikan", k: () => { kesanSemua(-0.35); _vir(-2); log("📉 Video palsu terus tersebar dan menjejaskan sokongan.", "buruk"); } },
    ], lalai: 3 }) },
  // ---- 120: Kebocoran dokumen ----
  { id: "bocor", w: () => (S.adun || S.pjKawasan ? 0.6 : 0.2), buat: () => ({
    tajuk: "📄 Dokumen dalaman bocor", teks: "Minit mesyuarat strategi kempen anda bocor kepada portal berita.",
    pil: [
      { t: "Cari pembocor (kemahiran Risikan)", k: () => { if (Math.random() * 100 < 30 + lvl("risikan") * 6) { tambahPengaruh(0.5); log("🕵️ Pembocor dikenal pasti dan diberhentikan.", "baik"); } else { _vir(-0.5); log("🕵️ Pembocor tidak dapat dikesan.", "buruk"); } } },
      { t: "Urus kesan media", k: () => { _vir(-0.3); xp("krisis", 5); log("📰 Anda mengurus naratif media dengan baik."); } },
      { t: "Nafikan kesahihan", k: () => { if (Math.random() < 0.5) { _int(-1.5); _vir(-1.5); log("📰 Penafian anda terbukti tidak benar.", "buruk"); } else log("📰 Isu kebocoran reda."); } },
    ], lalai: 2 }) },
  // ---- 66: Saman fitnah (disaman) ----
  { id: "disaman", w: () => (S.viral > 5 || (S.seteru || []).some((s) => s.hub < -40) ? 0.5 : 0.1), buat: () => { const s = _seteru(); return {
    tajuk: "⚖️ Anda disaman fitnah", teks: `${s} memfailkan saman fitnah terhadap anda berhubung kenyataan di media sosial.`,
    pil: [
      { t: "Lawan di mahkamah (RM30,000 guaman)", k: () => { if (!bayar(30000, "sendiri")) return; (S.saman ||= []).push({ jenis: "defendan", w: S.minggu, siap: S.minggu + rint(12, 26), lawan: s }); log(`⚖️ Anda memilih untuk melawan saman ${s} di mahkamah.`); } },
      { t: "Selesai luar mahkamah (RM80,000)", k: () => { if (!bayar(80000, "sendiri")) return; _vir(-0.5); log(`🤝 Saman ${s} diselesaikan di luar mahkamah.`); } },
      { t: "Mohon maaf terbuka", k: () => { _vir(-1); tambahPengaruh(-0.5); log(`🙏 Anda memohon maaf kepada ${s}; saman ditarik balik.`); } },
    ], lalai: 0 }; } },
  // ---- 124: Jemputan majlis ----
  { id: "jemputan", w: () => 2.2, buat: () => { const { d, i } = Math.random() < 0.5 ? _dmLemah() : _dmRawak(); const j = pick(["kenduri kahwin", "majlis tahlil", "ziarah kematian", "hari sukan sekolah", "perasmian surau", "majlis ulang tahun warga emas"]); return {
    tajuk: "✉️ Jemputan majlis rakyat", teks: `Penduduk ${d.nama} menjemput anda ke ${j} hujung minggu ini.`,
    pil: [
      { t: "Hadir (RM500 sumbangan)", k: () => { if (!bayar(500, "sendiri")) return; S.bonus[i] += 0.5; S.tolakJemputan = Math.max(0, (S.tolakJemputan || 0) - 1); log(`🤝 Anda hadir ke ${j} di ${d.nama}.`, "baik"); } },
      { t: "Hantar wakil", k: () => { S.bonus[i] += 0.15; log(`📨 Wakil anda hadir ke ${j} di ${d.nama}.`); } },
      { t: "Tolak", k: () => { S.tolakJemputan = (S.tolakJemputan || 0) + 1; S.bonus[i] -= 0.2; if (S.tolakJemputan >= 3) { S.tolakJemputan = 0; kesanSemua(-0.2); log("😤 Penduduk mula menganggap anda sombong kerana kerap menolak jemputan.", "buruk penting"); } } },
    ], lalai: 2 }; } },
  // ---- 177: Dilema etika ----
  { id: "etika", w: () => (_wakil() ? 1 : 0.3), buat: () => { const v = pick([
      ["Kawan lama terlibat rasuah", "Kawan lama anda disiasat SPRM dan meminta anda menjadi saksi watak."],
      ["Penderma minta balasan", "Penderma utama kempen anda meminta bantuan mendapatkan lesen perniagaan."],
      ["Keluarga minta projek", "Saudara anda meminta anda memberi projek kecil kepada syarikatnya."],
    ]); return {
    tajuk: `⚖️ Dilema: ${v[0]}`, teks: v[1],
    pil: [
      { t: "Tolak demi integriti", k: () => { _int(2); tambahPengaruh(-0.3); log(`🛡️ Anda menolak permintaan: ${v[0].toLowerCase()}.`, "baik"); } },
      { t: "Bantu secara terhad", k: () => { _int(-1); tambahPengaruh(0.3); if (Math.random() < 0.15) { _vir(-1.5); log("📰 Media mempersoal bantuan anda.", "buruk"); } } },
      { t: "Bantu sepenuhnya", k: () => { _int(-3); ubahWang(20000, "Ganjaran membantu sepenuhnya permintaan kenalan", "lain"); (S.rahsia ||= []).push({ jenis: "etika", w: S.minggu }); log("🤫 Anda membantu sepenuhnya.", "buruk"); } },
    ], lalai: 0 }; } },
  // ---- 64: Bencana ----
  { id: "bencana", w: () => { const b = tarikh().bulan; return [11, 12, 1].includes(b) ? 2.2 : [6, 7, 8, 9].includes(b) ? 0.9 : 0.4; }, buat: () => { const b = tarikh().bulan;
    const jenis = [11, 12, 1].includes(b) ? "banjir" : [6, 7, 8, 9].includes(b) ? pick(["jerebu", "kemarau"]) : pick(["tanah runtuh", "ribut", "wabak denggi"]);
    const { d, i } = _dmRawak(); return {
    tajuk: `🆘 Bencana: ${jenis}`, teks: `${jenis[0].toUpperCase() + jenis.slice(1)} melanda ${d.nama} dan kawasan sekitar. Penduduk menunggu tindakan anda.`,
    pil: [
      { t: "Buka pusat pemindahan & bantuan (RM15,000)", k: () => { if (!bayar(15000, $("#src-sheet")?.value || "sendiri")) return; S.bonus[i] += 1.5; kesanSemua(0.2); xp("krisis", 8); log(`🆘 Anda membuka pusat pemindahan dan menyalurkan bantuan ${jenis} di ${d.nama}.`, "baik"); } },
      { t: "Turun padang & selaras agensi", k: () => { S.bonus[i] += 0.7; kesanSemua(0.08); xp("krisis", 5); log(`🥾 Anda turun padang semasa ${jenis} di ${d.nama}.`, "baik"); } },
      { t: "Kenyataan media sahaja", k: () => { S.bonus[i] -= 0.8; _vir(-1.5); log(`📉 Penduduk ${d.nama} mengkritik anda kerana lambat bertindak semasa ${jenis}.`, "buruk"); if (typeof beritaBaru === "function") beritaBaru({ sek: "kawasan", jenis: "kritik", pemain: true, tajuk: `Mangsa ${jenis} ${d.nama} kecewa wakil rakyat lambat` }); } },
    ], lalai: 2 }; } },
  // ---- 65: Perayaan ----
  { id: "perayaan", w: () => (BULAN_PERAYAAN[tarikh().bulan] && !S.cd["raya_" + tarikh().tahun + "_" + tarikh().bulan] ? 6 : 0), buat: () => { const [nama, kaum] = BULAN_PERAYAAN[tarikh().bulan] || BULAN_PERAYAAN[8]; S.cd["raya_" + tarikh().tahun + "_" + tarikh().bulan] = S.minggu;
    const k = (v) => (kaum === "semua" ? { melayu: v, cina: v, india: v } : kaum === "lain" ? { melayu: v * 0.3, cina: v, india: v } : { melayu: kaum === "melayu" ? v : v * 0.2, cina: kaum === "cina" ? v : v * 0.2, india: kaum === "india" ? v : v * 0.2 });
    return {
    tajuk: `🎉 ${nama}`, teks: nama === "Hari Kebangsaan" ? "Sambutan Hari Kebangsaan di kawasan anda." : `Musim ${nama}. Anjurkan rumah terbuka atau ziarah komuniti?`,
    pil: [
      { t: nama === "Hari Kebangsaan" ? "Anjur sambutan Merdeka (RM10,000)" : "Anjur rumah terbuka (RM12,000)", k: () => { if (!bayar(nama === "Hari Kebangsaan" ? 10000 : 12000, "sendiri")) return; kesanKaum(null, k(1.5)); kesanSemua(0.1); log(`🎉 ${nama === "Hari Kebangsaan" ? "Sambutan Merdeka" : "Rumah terbuka " + nama} anjuran anda dihadiri ramai.`, "baik"); } },
      { t: "Hadir majlis anjuran komuniti", k: () => { kesanKaum(null, k(0.6)); log(`🤝 Anda hadir ke majlis ${nama} anjuran komuniti.`); } },
      { t: "Hantar ucapan di media sosial", k: () => { _vir(0.3); log(`📱 Anda menghantar ucapan ${nama}.`); } },
    ], lalai: 2 }; } },
  // ---- 58: PRK kawasan lain ----
  { id: "prkLain", w: () => 0.25, buat: () => { const sebab = pick(["meninggal dunia", "meletak jawatan", "hilang kelayakan"]); const k = typeof kerusiLain === "function" ? kerusiLain() : null; const nama = k || `kerusi berhampiran di ${S.kerusi.nnama}`; const t = S.minggu + rint(5, 8); return {
    tajuk: "🗳️ PRK di kawasan lain", teks: `Wakil rakyat ${nama} ${sebab}. SPR mengumumkan Pilihan Raya Kecil pada ${tarikh(t).teks}. Parti meminta jentera membantu.`,
    pil: [
      { t: "Turun berkempen sepenuhnya (RM8,000)", k: () => { if (!bayar(8000, "parti")) return; const m = Math.random() < 0.45 + S.pengaruh * 0.004 + lvl("strategi") * 0.02; tambahPengaruh(m ? 3 : 1); log(m ? `🎉 Calon ${gab()} menang PRK ${nama}; sumbangan anda diiktiraf.` : `😞 Calon ${gab()} kalah PRK ${nama} walaupun anda berkempen.`, m ? "baik penting" : "buruk"); } },
      { t: "Bantu secara terhad", k: () => { tambahPengaruh(0.5); log(`🗳️ Anda membantu kempen PRK ${nama} secara terhad.`); } },
      { t: "Tumpu kawasan sendiri", k: () => { tambahPengaruh(-0.5); log("🗳️ Pimpinan kecewa anda tidak membantu kempen PRK.", "buruk"); } },
    ], lalai: 2 }; } },
];

// ---------- Enjin ----------
function peristiwaMingguan() {
  S.peristiwaAktif ||= [];
  // Tamat tempoh → pilihan lalai
  S.peristiwaAktif.filter((p) => S.minggu >= p.tamat).forEach((p) => { log(`⌛ Anda tidak memberi respons dalam 3 bulan: "${p.tajuk}" (pengaruh −1.5).`, "buruk"); penaltiMasalah(1.5); laksanaPilihan(p, p.lalai, true); });
  S.peristiwaAktif = S.peristiwaAktif.filter((p) => S.minggu < p.tamat);
  // Rahsia lama boleh terbongkar
  (S.rahsia || []).forEach((r) => { if (!r.bongkar && Math.random() < 0.004 + (S.sprm || 0) * 0.0002) { r.bongkar = true; _int(-6); kesanSemua(-0.8); S.sprm = (S.sprm || 0) + 10; log(`🚨 Rahsia lama terbongkar: ${r.jenis === "sogok" ? "anda pernah menerima wang kontraktor" : "anda membantu kroni secara tidak wajar"}! SPRM membuka siasatan.`, "buruk penting"); if (typeof beritaBaru === "function") beritaBaru({ sek: "skandal", jenis: "skandal", pemain: true, tajuk: `Pendedahan: ${namaPenuh()} didakwa terima wang kontraktor` }); } });
  // Keputusan saman
  (S.saman || []).filter((s) => S.minggu >= s.siap && !s.hasil).forEach((s) => {
    const menang = Math.random() * 100 < 45 + lvl("undang") * 4;
    s.hasil = menang ? "menang" : "kalah";
    if (s.jenis === "defendan") { if (menang) { _vir(1); log(`⚖️ Mahkamah menolak saman ${s.lawan} terhadap anda.`, "baik penting"); } else { bayar(100000, "sendiri"); document.querySelectorAll(".toast").forEach((t) => t.remove()); _vir(-1.5); log(`⚖️ Anda kalah saman ${s.lawan} dan diarah membayar ganti rugi.`, "buruk penting"); } }
    else { if (menang) { ubahWang(50000, `Ganti rugi saman terhadap ${s.lawan}`, "lain"); _vir(1); log(`⚖️ Anda menang saman terhadap ${s.lawan}; ganti rugi RM50,000.`, "baik penting"); } else log(`⚖️ Saman anda terhadap ${s.lawan} ditolak.`, "buruk"); }
  });
  // Jana peristiwa baharu (maks 6 aktif)
  if (S.peristiwaAktif.length >= 6 || Math.random() > 0.38) return;
  const calon = PERISTIWA.map((P) => ({ P, w: Math.max(0, P.w()) })).filter((x) => x.w > 0 && !S.peristiwaAktif.some((p) => p.id === x.P.id));
  const jum = calon.reduce((a, x) => a + x.w, 0); if (!jum) return;
  let r = Math.random() * jum; const pilih = calon.find((x) => (r -= x.w) <= 0) || calon[0];
  const isi = pilih.P.buat();
  const p = { uid: (S.peristiwaUid = (S.peristiwaUid || 0) + 1), id: pilih.P.id, w: S.minggu, tamat: S.minggu + TEMPOH_MASALAH, ...isi };
  _fnPeristiwa[p.uid] = isi.pil.map((x) => x.k);
  p.pil = isi.pil.map((x) => ({ t: x.t }));
  S.peristiwaAktif.push(p);
}
// Fungsi pilihan disimpan dalam memori sahaja (simpanan JSON tidak menyimpan fungsi).
const _fnPeristiwa = {};
function laksanaPilihan(p, i, lalai) {
  const fn = _fnPeristiwa[p.uid]?.[i];
  if (fn) fn();
  else { // dimuat semula daripada simpanan: guna kesan ringkas mengikut kedudukan pilihan
    if (i === 0) kesanSemua(0.05); else if (i === p.pil.length - 1) kesanSemua(-0.1);
    log(`🎭 ${p.tajuk}: anda memilih "${p.pil[i]?.t || "—"}".`);
  }
  (S.peristiwaRekod ||= []).unshift({ w: S.minggu, t: p.tajuk, pil: p.pil[i]?.t || "", lalai: !!lalai }); if (S.peristiwaRekod.length > 30) S.peristiwaRekod.pop();
  delete _fnPeristiwa[p.uid];
}
function pilihPeristiwa(uid, i) {
  const p = (S.peristiwaAktif || []).find((x) => x.uid === uid); if (!p) return;
  S.peristiwaAktif = S.peristiwaAktif.filter((x) => x !== p);
  laksanaPilihan(p, i, false); simpan(); render();
}
function kadPeristiwa() {
  const L = S.peristiwaAktif || [];
  if (!L.length) return "";
  return `<section class="kad peristiwa"><h3>🎭 Peristiwa (${L.length})</h3>${L.map((p) => `<div class="info-kerusi"><b>${esc(p.tajuk)}</b><p class="kecil">${esc(p.teks)}</p><p class="kecil">⌛ Jawab sebelum ${tarikh(p.tamat).teks}</p>${p.pil.map((x, i) => `<button class="pilihan" onclick="pilihPeristiwa(${p.uid},${i})">${esc(x.t)}</button>`).join("")}</div>`).join("")}</section>`;
}

// ---------- 74: Amaran awal ----------
function amaranAwal() {
  const A = [];
  const lemah = DM.map((d, i) => ({ d, v: sok(i) })).filter((x) => x.v < 35);
  if (lemah.length) A.push(`📉 ${lemah.length} DM di bawah 35%: ${lemah.map((x) => x.d.nama).join(", ")}`);
  if (S.wang < 20000) A.push(`💸 Wang peribadi rendah (${RM(S.wang)}).`);
  if (S.integ < 35) A.push(`⚖️ Integriti rendah (${S.integ.toFixed(0)}): risiko siasatan & teguran istana.`);
  if ((S.sprm || 0) > 30) A.push("🔎 Perhatian SPRM tinggi.");
  if (S.hidup && S.hidup.stres > 75) A.push(`😫 Tekanan tinggi (${S.hidup.stres.toFixed(0)}): rehat sebelum kesihatan terjejas.`);
  if (S.hidup && S.hidup.sihat < 35) A.push(`🏥 Kesihatan rendah (${S.hidup.sihat.toFixed(0)}).`);
  const lagi = S.prn - S.minggu;
  if (lagi > 0 && lagi <= 12 && !S.calon) A.push(`🗳️ ${lagi} minggu ke pilihan raya: anda belum dipilih sebagai calon.`);
  if (S.medsos && S.medsos.serangan >= 5) A.push("🤖 Serangan cybertrooper hebat: balas atau lapor akaun palsu.");
  if ((S.projek || []).some((p) => p.st === "gendala")) A.push("⏸️ Ada projek tergendala kerana peruntukan tahunan tidak mencukupi.");
  return A;
}
// ---------- 108: Hari ini dalam karier ----------
function hariIniKarier() {
  const w = S.minggu - 52; if (w < 0) return "";
  const L = (S.log || []).filter((l) => l.w === w && /penting|baik/.test(l.jenis || "")).slice(0, 2);
  return L.length ? `<section class="kad"><h3>📅 Hari ini dalam karier (setahun lalu)</h3>${L.map((l) => `<div class="kecil">${esc(l.t)}</div>`).join("")}</section>` : "";
}

// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__peristiwa(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w) peristiwaMingguan();
    return r;
  };
  const _vu = vUtama;
  vUtama = function vUtama__peristiwa() {
    const A = amaranAwal();
    const amaran = A.length ? `<section class="kad"><h3>🔔 Amaran awal</h3>${A.map((t) => `<div class="kecil">${esc(t)}</div>`).join("")}</section>` : "";
    return kadPeristiwa() + _vu.apply(this, arguments) + amaran + hariIniKarier();
  };
}
