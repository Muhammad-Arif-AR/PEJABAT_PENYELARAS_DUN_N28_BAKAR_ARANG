// ============================================================
// TAMBAHAN: aktiviti GLC & Yayasan, parti baharu muncul secara
// automatik, carta organisasi parti, aktiviti masyarakat Ahli Majlis.
// Semua nama parti baharu dan watak ialah REKAAN.
// ============================================================

// ---------- Penjana nombor rawak bertitik mula (deterministik) ----------
function benih(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rawakB(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pilihR = (r, arr) => arr[Math.floor(r() * arr.length)];

// ============================================================
// 1. AKTIVITI GLC & YAYASAN
// ============================================================
const _prestasi = (g, v) => (g.prestasi = clamp(g.prestasi + v, 0.3, 2.2));
const AKTIVITI_GLC = [
  { id: "townhall", ikon: "🎙️", nama: "Sesi town hall bersama pekerja", kos: 30000, cd: 4, teks: "Prestasi +0.02 & integriti", k: (g, m) => { _prestasi(g, 0.02 * m); S.integ = clamp(S.integ + 0.3, 0, 100); } },
  { id: "jelajahCaw", ikon: "🏭", nama: "Lawatan kerja ke cawangan & kilang", kos: 50000, cd: 4, teks: "Prestasi +0.03", k: (g, m) => _prestasi(g, 0.03 * m) },
  { id: "ipo", ikon: "📈", nama: "Roadshow pelabur & pasaran modal", kos: 150000, cd: 12, teks: "Prestasi +0.06 (berisiko)", k: (g, m) => { if (Math.random() < 0.2) { _prestasi(g, -0.03); return " Sambutan pelabur hambar."; } _prestasi(g, 0.06 * m); } },
  { id: "graduan", ikon: "🎓", nama: "Program latihan graduan & perantis", kos: 120000, cd: 8, teks: "Sokongan semua DM & ahli muda", k: (g, m) => { kesanSemua(0.12 * m); if (adaParti()) ahliBaru(Math.round(4 * m)); } },
  { id: "vendor", ikon: "🧾", nama: "Program vendor & PKS tempatan", kos: 100000, cd: 6, teks: "Sokongan semua DM & prestasi", k: (g, m) => { kesanSemua(0.08 * m); _prestasi(g, 0.02 * m); } },
  { id: "esg", ikon: "🌱", nama: "Inisiatif ESG & tenaga hijau", kos: 200000, cd: 10, teks: "Prestasi jangka panjang & imej", k: (g, m) => { _prestasi(g, 0.04 * m); S.viral = clamp(S.viral + 1, -50, 50); } },
  { id: "auditPaksa", ikon: "🔍", nama: "Audit forensik & bersih rasuah", kos: 80000, cd: 12, teks: "Integriti naik, SPRM turun", k: (g, m) => { S.integ = clamp(S.integ + 2 * m, 0, 100); S.sprm = Math.max(0, S.sprm - 1 * m); } },
  { id: "rumahPekerja", ikon: "🏘️", nama: "Rumah mampu milik untuk pekerja", kos: 300000, cd: 12, teks: "Sokongan semua DM banyak", k: (g, m) => kesanSemua(0.25 * m) },
  { id: "pameran", ikon: "🎪", nama: "Pameran & karnival produk GLC", kos: 60000, cd: 4, teks: "Tular & sokongan", k: (g, m) => { S.viral = clamp(S.viral + 1.2 * m, -50, 50); kesanSemua(0.04 * m); } },
  { id: "mou", ikon: "🤝", nama: "Tandatangan MoU dengan universiti / rakan industri", kos: 40000, cd: 6, teks: "Prestasi & pengaruh", k: (g, m) => { _prestasi(g, 0.02 * m); tambahPengaruh(0.4 * m); } },
  { id: "dividen", ikon: "💵", nama: "Umum dividen khas kepada kerajaan", kos: 0, cd: 12, teks: "Pengaruh naik tetapi prestasi turun sedikit", k: (g, m) => { _prestasi(g, -0.03); tambahPengaruh(1 * m); } },
  { id: "digitalGLC", ikon: "💻", nama: "Hackathon & makmal inovasi digital", kos: 90000, cd: 8, teks: "Prestasi & XP Teknologi", k: (g, m) => { _prestasi(g, 0.03 * m); xp("teknologi", 10); } },
];
const AKTIVITI_YAYASAN = [
  { id: "biasiswa", ikon: "🎓", nama: "Majlis penyerahan biasiswa", kos: 150000, cd: 6, teks: "Sokongan semua DM banyak", k: (g, m) => kesanSemua(0.2 * m) },
  { id: "bantuanBencana", ikon: "🌊", nama: "Tabung & misi bantuan bencana", kos: 120000, cd: 4, teks: "Sokongan semua DM & tular", k: (g, m) => { kesanSemua(0.15 * m); S.viral = clamp(S.viral + 1, -50, 50); } },
  { id: "rumahAsnaf", ikon: "🏠", nama: "Bina & baik pulih rumah asnaf", kos: 200000, cd: 8, teks: "DM paling lemah naik banyak", k: (g, m) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += 1.5 * m; } },
  { id: "klinikY", ikon: "🩺", nama: "Klinik & dialisis percuma", kos: 180000, cd: 6, teks: "Sokongan semua DM", k: (g, m) => kesanSemua(0.18 * m) },
  { id: "tuisyenY", ikon: "📚", nama: "Kelas tuisyen percuma SPM", kos: 60000, cd: 4, teks: "Sokongan & ahli muda", k: (g, m) => { kesanSemua(0.08 * m); if (adaParti()) ahliBaru(Math.round(3 * m)); } },
  { id: "usahawanY", ikon: "💼", nama: "Geran usahawan mikro & B40", kos: 150000, cd: 6, teks: "Sokongan semua DM", k: (g, m) => kesanSemua(0.15 * m) },
  { id: "warisan", ikon: "🏮", nama: "Festival seni & warisan pelbagai kaum", kos: 80000, cd: 8, teks: "Sokongan bukan Melayu", k: (g, m) => kesanKaum(null, { melayu: 0, cina: 0.3 * m, india: 0.3 * m, lain: 0.3 * m }) },
  { id: "tahfizY", ikon: "📿", nama: "Sumbangan pusat tahfiz & sekolah agama", kos: 80000, cd: 6, teks: "Sokongan Melayu", k: (g, m) => kesanKaum(null, { melayu: 0.3 * m, cina: 0, india: 0, lain: 0 }) },
  { id: "wargaEmas", ikon: "👵", nama: "Program warga emas & OKU", kos: 70000, cd: 4, teks: "Sokongan semua DM & integriti", k: (g, m) => { kesanSemua(0.1 * m); S.integ = clamp(S.integ + 0.3, 0, 100); } },
  { id: "sukanY", ikon: "⚽", nama: "Akademi & liga sukan belia", kos: 100000, cd: 8, teks: "Ahli muda & tular", k: (g, m) => { if (adaParti()) ahliBaru(Math.round(6 * m)); S.viral = clamp(S.viral + 0.8, -50, 50); } },
  { id: "dermaKorp", ikon: "💰", nama: "Malam amal kutipan derma korporat", kos: 30000, cd: 8, teks: "Prestasi yayasan naik", k: (g, m) => _prestasi(g, 0.08 * m) },
  { id: "alamY", ikon: "🌳", nama: "Kempen tanam pokok & pemuliharaan sungai", kos: 50000, cd: 6, teks: "Sokongan & imej", k: (g, m) => { kesanSemua(0.06 * m); S.viral = clamp(S.viral + 0.6, -50, 50); } },
];
const adaYayasan = (g) => !!(g.yayasan || /^Yayasan/i.test(g.nama));
const teksNota = (x) => (typeof x === "string" ? x : "");
// Entiti yang boleh pemain gerakkan: jawatan GLC yang dipegang, atau PM/MB bagi entiti di bawahnya
function entitiSaya() {
  const G = glcData();
  return Object.values(G.senarai).filter((g) => G.jawatan?.[g.id] || sayaPelantik(g));
}
function faktorEntiti(g) {
  const G = glcData(), j = G.jawatan?.[g.id];
  return (j ? (JAWATAN_GLC[j].fak ?? (JAWATAN_GLC[j].atas ? 1.2 : 0.7)) : 1) * (g.peringkat === "pusat" ? 1.5 : 1) * naik("ekonomi", 0.05);
}
function jalanAktGLC(gid, aid) {
  const G = glcData(), g = G.senarai[gid]; if (!g) return;
  const L = adaYayasan(g) ? AKTIVITI_YAYASAN : AKTIVITI_GLC, a = L.find((x) => x.id === aid); if (!a) return;
  const cd = `ag_${gid}_${aid}`;
  if (sejukLagi(cd, a.cd)) return render();
  if (a.kos && !bayar(a.kos, $("#ag-src-" + gid)?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const nota = teksNota(a.k(g, faktorEntiti(g)));
  xp(adaYayasan(g) ? "kebajikan" : "ekonomi", 8); xp("pentadbiran", 4);
  log(`${a.ikon} ${a.nama} — ${g.nama}: ${a.teks}.${nota}`, "baik");
  simpan(); render();
}
function kadAktivitiGLC() {
  const E = entitiSaya(); if (!E.length) return "";
  const pilih = E.find((g) => g.id === SUBTAB._agEntiti) || E[0];
  const L = adaYayasan(pilih) ? AKTIVITI_YAYASAN : AKTIVITI_GLC;
  return `<section class="kad"><h3>🎪 Aktiviti & Program GLC / Yayasan</h3><p class="kecil">Program boleh dijalankan oleh Pengerusi, Pengarah Urusan, CEO atau Ahli Lembaga (kesan lebih kecil), serta PM/MB bagi entiti di bawahnya. GLC: ${AKTIVITI_GLC.length} program; Yayasan: ${AKTIVITI_YAYASAN.length} program.</p>
    <div class="baris">Entiti: <select onchange="SUBTAB._agEntiti=this.value;render()">${E.map((g) => `<option value="${g.id}" ${g.id === pilih.id ? "selected" : ""}>${adaYayasan(g) ? "🤲" : "🏢"} ${esc(g.nama)}</option>`).join("")}</select></div>
    <p class="kecil">Prestasi ${esc(pilih.nama)}: <b>${pilih.prestasi.toFixed(2)}</b></p>
    <div class="baris">Dana: ${pilihSumber("ag-src-" + pilih.id)}</div>
    <div class="dana-grid">${L.map((a) => `<button onclick="jalanAktGLC('${pilih.id}','${a.id}')">${a.ikon} ${esc(a.nama)}${labelCd(`ag_${pilih.id}_${a.id}`, a.cd)}<br><span class="kecil">${a.kos ? RM(a.kos) : "Tiada kos"} · ${esc(a.teks)}</span></button>`).join("")}</div></section>`;
}
if (typeof kadGLCTambahan === "function") { const _kgt = kadGLCTambahan; kadGLCTambahan = function (pr) { return kadAktivitiGLC(pr) + _kgt(pr); }; }

// ============================================================
// 2. PARTI BAHARU MUNCUL SECARA AUTOMATIK (rekaan)
// ============================================================
const NAMA_PB = {
  a: ["Parti", "Gerakan", "Angkatan", "Ikatan", "Kesatuan", "Perikatan", "Barisan", "Pergerakan"],
  b: ["Sinar", "Nadi", "Pelita", "Tunas", "Suara", "Teguh", "Cahaya", "Bayu", "Damai", "Wawasan", "Fajar", "Jati", "Mutiara", "Nur"],
  c: ["Nusantara", "Rakyat Baharu", "Bangsa", "Desa", "Generasi", "Sejahtera", "Muafakat", "Insan", "Madani Baru", "Anak Watan"],
};
const WARNA_PB = ["#8e44ad", "#16a085", "#d35400", "#2c3e50", "#c0392b", "#27ae60", "#f39c12", "#2980b9", "#7f8c8d", "#e84393", "#00b894", "#6c5ce7"];
const KAUM_PB = ["melayu", "melayu", "campur", "cina", "india", "lain", "campur"];
function daftarPartiNPC() {
  if (!S) return;
  S.partiNPC ??= [];
  const ada = new Set(S.partiNPC.map((p) => p.id));
  for (let i = PARTI.length - 1; i >= 0; i--) if (PARTI[i].npcBaru && !ada.has(PARTI[i].id)) PARTI.splice(i, 1);
  S.partiNPC.forEach((p) => {
    if (!PARTI.some((x) => x.id === p.id)) PARTI.push({ id: p.id, nama: p.nama, gab: p.id, warna: p.warna, templat: "UMUM", npcBaru: true });
    KEKUATAN_PARTI[p.id] = { kerusi: Math.round(p.kuat), kaum: p.kaum };
  });
}
// Parti sebenar yang belum ada dalam game: muncul (aktif bertanding) secara rawak
const PARTI_NYATA = [
  { id: "MUDA", nama: "Ikatan Demokratik Malaysia", kaum: "campur", kuat: 1.2, warna: "#111111" },
  { id: "PEJUANG", nama: "Parti Pejuang Tanah Air", kaum: "melayu", kuat: 0.9, warna: "#00796b" },
  { id: "PUTRA", nama: "Parti Bumiputera Perkasa Malaysia", kaum: "melayu", kuat: 0.6, warna: "#c62828" },
  { id: "BERJASA", nama: "Barisan Jemaah Islamiah Se-Malaysia", kaum: "melayu", kuat: 0.5, warna: "#1b5e20" },
  { id: "PSM", nama: "Parti Sosialis Malaysia", kaum: "campur", kuat: 0.7, warna: "#d50000" },
  { id: "PRM", nama: "Parti Rakyat Malaysia", kaum: "campur", kuat: 0.4, warna: "#f57f17" },
  { id: "MIPP", nama: "Parti Rakyat India Malaysia", kaum: "india", kuat: 0.6, warna: "#4a148c" },
  { id: "URIMAI", nama: "Parti Hak Rakyat Malaysia Urimai", kaum: "india", kuat: 0.6, warna: "#bf360c" },
  { id: "KIMMA", nama: "Kongres India Muslim Malaysia", kaum: "india", kuat: 0.4, warna: "#33691e" },
  { id: "PPP", nama: "Parti Progresif Penduduk Malaysia", kaum: "campur", kuat: 0.4, warna: "#b71c1c" },
  { id: "MAP", nama: "Parti Kemajuan Malaysia", kaum: "india", kuat: 0.4, warna: "#0277bd" },
  { id: "PBM", nama: "Parti Bangsa Malaysia", kaum: "campur", kuat: 0.6, warna: "#283593" },
];
function lahirPartiNyata() {
  const baki = PARTI_NYATA.filter((x) => !PARTI.some((p) => p.id === x.id) && !S.partiNPC.some((p) => p.id === x.id));
  if (!baki.length) return null;
  const x = baki[Math.floor(Math.random() * baki.length)];
  const p = { id: x.id, nama: x.nama, warna: x.warna, kaum: x.kaum, negeri: null, kuat: x.kuat, lahir: S.minggu, nyata: true, sebab: "parti sedia ada di dunia sebenar yang kini aktif bertanding" };
  S.partiNPC.push(p); daftarPartiNPC();
  log(`🆕 ${p.nama} (${p.id}) kini aktif dalam arena politik — ${p.sebab}.`, "penting");
  return p;
}
function lahirPartiNPC(paksa) {
  daftarPartiNPC();
  if (S.partiNPC.length >= 25) return null;
  if (Math.random() < 0.5) { const n = lahirPartiNyata(); if (n) return n; }
  const r = rawakB(benih(S.minggu + "|" + S.partiNPC.length + "|" + (S.nama || "")));
  let nama, id, cuba = 0;
  do {
    const nid = r() < 0.4 ? pilihR(r, MALAYSIA).id : null;
    const neg = nid ? MALAYSIA.find((n) => n.id === nid).nama : null;
    nama = `${pilihR(r, NAMA_PB.a)} ${pilihR(r, NAMA_PB.b)} ${neg || pilihR(r, NAMA_PB.c)}`;
    id = nama.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 4);
    if (PARTI.some((p) => p.id === id || p.nama === nama)) id += String(S.partiNPC.length + 1);
    var negeri = nid;
  } while (PARTI.some((p) => p.id === id || p.nama === nama) && ++cuba < 20);
  if (PARTI.some((p) => p.id === id)) return null;
  const p = { id, nama, warna: WARNA_PB[S.partiNPC.length % WARNA_PB.length], kaum: pilihR(r, KAUM_PB), negeri, kuat: 0.5 + r() * 1.5, lahir: S.minggu, sebab: pilihR(r, ["ditubuhkan oleh bekas pemimpin yang keluar parti", "ditubuhkan oleh aktivis muda & NGO", "hasil gabungan beberapa persatuan tempatan", "ditubuhkan oleh ahli perniagaan tempatan", "ditubuhkan selepas krisis dalaman sebuah parti besar"]) };
  S.partiNPC.push(p); daftarPartiNPC();
  log(`🆕 Parti baharu didaftarkan RoS: ${p.nama} (${p.id}) — ${p.sebab}${p.negeri ? `, berpangkalan di ${MALAYSIA.find((n) => n.id === p.negeri).nama}` : ""}.`, "penting");
  return p;
}
function partiNPCMingguan() {
  daftarPartiNPC();
  // Purata satu parti baharu setiap ~6 bulan; lebih kerap menjelang pilihan raya
  const hampirPRU = typeof S.prn === "number" && S.prn - S.minggu < 26;
  if (Math.random() < (hampirPRU ? 0.08 : 0.04)) lahirPartiNPC();
  S.partiNPC.forEach((p) => {
    p.kuat = clamp(p.kuat + (Math.random() - 0.45) * 0.15, 0.2, 12);
    KEKUATAN_PARTI[p.id] = { kerusi: Math.round(p.kuat), kaum: p.kaum };
    // Sesekali parti baharu menyertai gabungan besar
    if (!p.sertai && gabParti(p.id) === p.id && S.minggu - p.lahir > 26 && Math.random() < 0.01) {
      const ke = pilihR(Math.random, ["PN", "PH", "BN"].filter((g) => ahliBlok(g).length));
      if (ke) { p.sertai = true; pindahParti(p.id, ke, "diterima sebagai komponen baharu"); }
    }
  });
}
// Undi: parti baharu solo bertanding di sebahagian kerusi (negeri pangkalan atau seluruh negara)
function undiPartiNPC(u, k) {
  [...(S.partiNPC || []), ...(typeof PARTI_TEMPATAN !== "undefined" ? PARTI_TEMPATAN : [])].forEach((p) => {
    const g = gabParti(p.id);
    if (g !== p.id && BASE_SOKONGAN[g]) return; // dalam gabungan besar: undi ikut blok
    if (p.negeri && k.nid !== p.negeri) return;
    if (!p.negeri && benih(p.id + k.key) % 3) return; // parti nasional bertanding ~1/3 kerusi
    const kk = typeof k.kaum === "object" ? k.kaum : { [k.kaum]: 100 };
    const padan = p.kaum === "campur" ? 1 : 0.4 + ((kk[p.kaum] || 0) / 100) * 1.6;
    const v = (1 + p.kuat * 2.5) * padan * (p.negeri ? 1.5 : 1);
    if (g === p.id) u[g] = Math.max(u[g] || 0, v);
    else u[g] = (u[g] || 0) + v; // gabungan baharu: undi komponen dijumlahkan
  });
  return u;
}
if (typeof ramalUndi === "function") {
  const _ru = ramalUndi;
  ramalUndi = function ramalUndi__tambahan(k, tanpaLuar) {
    const u = _ru(k, tanpaLuar);
    const kongsi = {}; Object.entries(u).forEach(([g, v]) => (kongsi[g] = v));
    undiPartiNPC(kongsi, k);
    const tot = Object.values(kongsi).reduce((a, b) => a + b, 0) || 1;
    Object.keys(kongsi).forEach((x) => (kongsi[x] = (kongsi[x] / tot) * 100));
    return kongsi;
  };
}
function kadPartiNPC() {
  daftarPartiNPC();
  const L = S.partiNPC;
  return `<section class="kad"><h3>🆕 Parti Baharu &amp; Parti Sebenar Yang Muncul (${L.length})</h3><p class="kecil">Parti sebenar yang belum ada dalam game dan parti baharu (rekaan) muncul dari semasa ke semasa, lebih kerap menjelang pilihan raya. Parti ini bertanding solo di negeri pangkalannya atau di sebahagian kerusi seluruh negara, boleh menyertai gabungan, dan anda juga boleh menyertainya (lompat parti).</p>
    ${L.length ? L.map((p) => `<div class="baris-s"><span><span class="tag" style="background:${p.warna}">${esc(p.id)}</span> <b>${esc(p.nama)}</b><br><span class="kecil">${p.nyata ? "Parti sebenar · aktif" : "Rekaan · didaftar"} ${tarikh(p.lahir).teks} · ${p.negeri ? "berpangkalan di " + esc(MALAYSIA.find((n) => n.id === p.negeri)?.nama || "") : "peringkat nasional"} · ${esc(namaBlok(gabParti(p.id)))}</span></span><b>kekuatan ${p.kuat.toFixed(1)}</b></div>`).join("") : `<p class="kecil">Belum ada parti baharu.</p>`}</section>`;
}

// ============================================================
// 3. CARTA ORGANISASI PARTI (dijana setiap penggal pemilihan)
// ============================================================
const NAMA_DEPAN = {
  melayu: { L: ["Ahmad", "Mohd Faiz", "Zulkifli", "Kamarul", "Hafizuddin", "Azhar", "Syukri", "Rahim", "Nazri", "Fadzil", "Amirul", "Hisham", "Khairul", "Rizal", "Shahrul", "Ikhwan", "Zainal", "Firdaus"], P: ["Nurul Huda", "Siti Aminah", "Rohani", "Faridah", "Zuraidah", "Aisyah", "Nor Azlina", "Halimah", "Suhaila", "Rosnah", "Hasnah", "Mardhiah"], ayah: ["Ismail", "Abdullah", "Hassan", "Yusof", "Omar", "Ibrahim", "Salleh", "Mahmud", "Ali", "Daud", "Harun", "Kassim", "Musa", "Rashid"] },
  cina: { L: ["Lim Wei Ming", "Tan Kok Leong", "Wong Chee Keong", "Lee Boon Hock", "Chong Kah Seng", "Ng Teck Huat", "Goh Jun Wei"], P: ["Tan Mei Ling", "Lim Siew Lan", "Wong Pei Yi", "Chan Hui Min", "Lee Yoke Fong"] },
  india: { L: ["Ganesan a/l Muthu", "Ravindran a/l Subramaniam", "Kumaresan a/l Rajoo", "Saravanan a/l Krishnan", "Vijay a/l Selvam"], P: ["Kavitha a/p Ramasamy", "Devi a/p Nadarajah", "Malar a/p Suppiah", "Shanti a/p Govindasamy"] },
  lain: { L: ["Jaimin anak Lumpoh", "Robert Gindol", "Junaidi Gasing", "Peter Jiram", "Alexander Sulang"], P: ["Mary Jalin", "Rosalind Ugak", "Juliana Maran"] },
};
function namaWatak(seed, pp) {
  if (!pp && adaPAS()) pp = "L"; // jawatan induk & Ulama PAS: lelaki
  const r = rawakB(benih(seed));
  const kaumP = typeof kaumParti === "function" ? kaumParti() : KEKUATAN_PARTI[parti().id]?.kaum || "campur";
  const kaum = /dhpp/.test(seed) ? pilihR(r, ["cina", "india", "lain"]) : kaumP === "campur" ? pilihR(r, ["melayu", "melayu", "cina", "india", "lain"]) : kaumP;
  const L = r() < (pp === "P" ? 1 : pp === "L" ? 0 : 0.22) ? "P" : "L", N = NAMA_DEPAN[kaum] || NAMA_DEPAN.melayu;
  let nama = pilihR(r, N[L]);
  if (kaum === "melayu") nama += (L === "P" ? " binti " : " bin ") + pilihR(r, N.ayah);
  const islamik = adaPAS() && !/dhpp/.test(seed);
  const gelar = !islamik && adaPAS() ? pilihR(r, ["Dr.", "Encik", "Tuan", "", ""]) : adaPAS() ? pilihR(r, ["Ustaz", "Dr.", "Tuan Guru", "Haji", "", ""]) : pilihR(r, ["Dato'", "Dr.", "YB", "Tuan", "", ""]);
  const g = L === "P" ? (islamik ? pilihR(r, ["Ustazah", "Dr.", "Hajah", "Puan", ""]) : pilihR(r, ["Datin Paduka", "Dr.", "Puan", ""])) : gelar;
  return `${g ? g + " " : ""}${nama}`;
}
function orangJawatan(kunci, saya, barisan, pp) {
  if (saya) return { nama: `Anda (${namaPenuh()})`, saya: true };
  if (barisan) return { nama: barisan };
  return { nama: namaWatak(`${parti().id}|${S.pemilihan}|${S.kerusi.nid}|${S.kerusi.pkod}|${kunci}`, pp) };
}
function cartaOrganisasi() {
  const p = parti(), tp = templat(), induk = sayap("induk"), lain = (tp?.sayap || []).filter((s) => s.id !== "induk");
  const pp = (sid) => (/(muslimat|wanita|puteri|ameerah)/.test(sid) ? "P" : null);
  const nP = (id) => PUSAT_INDUK[id].nama;
  const C = [];
  // Pusat
  const pusat = [];
  if (adaPAS()) pusat.push(["Mursyidul Am", orangJawatan("mursyid", S.jl?.syura?.jaw === "mursyid")]);
  const pres = orangJawatan("presiden", S.presiden || (S.pjPusat?.sayap === "induk" && S.pjPusat.jaw === "ketua"));
  if (!pres.saya && adaPAS()) pres.nama = "Tuan Guru Dr. " + pres.nama.replace(/^(Ustaz|Dr\.|Tuan Guru|Haji) /, "") + " (PhD Pengajian Islam & Dakwah)";
  pusat.push([nP("ketua"), pres]);
  pusat.push([nP("timbalan"), orangJawatan("tpresiden", S.pjPusat?.sayap === "induk" && S.pjPusat.jaw === "timbalan")]);
  for (let i = 0; i < 3; i++) pusat.push([`${nP("naib")} ${i + 1}`, orangJawatan("naib" + i, i === 0 && S.pjPusat?.sayap === "induk" && S.pjPusat.jaw === "naib")]);
  LANTIKAN.pusat.filter((x) => x.id !== "ajk").forEach((x) => pusat.push([isiNama(x.nama), orangJawatan("lp_" + x.id, S.lantik.pusat === x.id, S.barisan?.pusat?.[x.id])]));
  lain.forEach((s) => pusat.push([`Ketua ${asasDewan(s)} Pusat`, orangJawatan("sp_" + s.id, S.pjPusat?.sayap === s.id && S.pjPusat.jaw === "ketua", null, pp(s.id))]));
  C.push({ tajuk: `${p.nama} (${p.id}) — Pusat`, j: pusat });
  // Negeri
  const negeri = [];
  LANTIKAN.negeri.filter((x) => x.id !== "ajk").forEach((x) => negeri.push([isiNama(x.nama), orangJawatan("ln_" + x.id, S.lantik.negeri === x.id, S.barisan?.negeri?.[x.id])]));
  lain.forEach((s) => negeri.push([`Ketua ${asasDewan(s)} Negeri ${S.kerusi.nnama}`, orangJawatan("sn_" + s.id, S.pjNegeri?.sayap === s.id && S.pjNegeri.jaw === "ketua", null, pp(s.id))]));
  C.push({ tajuk: `Negeri ${S.kerusi.nnama}`, j: negeri });
  // Kawasan
  const kaw = [];
  if (induk) {
    ["ketua", "timbalan", "naib"].forEach((jid) => kaw.push([JAWATAN_SAYAP.find((j) => j.id === jid).nama(induk) + ` ${S.kerusi.pnama}`, orangJawatan("ki_" + jid, S.pj?.sayap === "induk" && S.pj.jaw === jid)]));
    LANTIKAN.kawasan.filter((x) => x.id !== "ajk").forEach((x) => kaw.push([isiNama(x.nama) + ` ${S.kerusi.pnama}`, orangJawatan("lk_" + x.id, S.lantik.kawasan === x.id, S.barisan?.kawasan?.[x.id])]));
  }
  lain.forEach((s) => kaw.push([`${s.ketua} ${S.kerusi.pnama}`, orangJawatan("sk_" + s.id, S.pj?.sayap === s.id && S.pj.jaw === "ketua", null, pp(s.id))]));
  if (adaPAS()) kaw.push([`Ketua Urusan Ulamak ${tp?.unit || "Kawasan"} ${S.kerusi.pnama}`, orangJawatan("kuu", S.jl?.khas?.jaw === "kuUlamak")]);
  C.push({ tajuk: `${tp?.unit || "Bahagian"} ${S.kerusi.pnama}`, j: kaw });
  // Cawangan
  const caw = S.jl?.caw;
  C.push({ tajuk: `Cawangan ${typeof namaCawangan === "function" ? namaCawangan() : ""}`, j: [["Ketua Cawangan", orangJawatan("caw_ketua", caw?.jaw === "ketua")], ["Setiausaha Cawangan", orangJawatan("caw_su", caw?.jaw === "su")], ["Ketua Unit Pengundi", orangJawatan("caw_upu", caw?.jaw === "unitPengundi")]] });
  return C;
}
function kadCartaOrganisasi() {
  if (!adaParti()) return `<section class="kad"><p>Sertai parti untuk melihat carta organisasi.</p></section>`;
  const C = cartaOrganisasi(), lain = typeof elaunJawatanLain === "function" ? elaunJawatanLain() : [];
  let h = `<section class="kad"><h3>🗂️ Carta Organisasi ${esc(parti().id)}</h3><p class="kecil">Barisan pimpinan bagi penggal semasa (dikemas kini selepas setiap pemilihan parti, ${tarikh(S.pemilihan - 104 > 0 ? S.pemilihan - 104 : 0).teks} hingga pemilihan ${tarikh(S.pemilihan).teks}). Nama pemimpin lain ialah watak rekaan. Jawatan anda diserlahkan.</p>`;
  C.forEach((b, n) => {
    h += `<div class="carta-aras">${n ? `<div class="carta-garis"></div>` : ""}<div class="carta-tajuk">${esc(b.tajuk)}</div><div class="carta-grid">${b.j.map(([jaw, o]) => `<div class="carta-kotak${o.saya ? " saya" : ""}"><div class="kecil">${esc(jaw)}</div><b>${esc(o.nama)}</b></div>`).join("")}</div></div>`;
  });
  if (lain.length) h += `<h4>Jawatan lain anda</h4><ul class="kecil">${lain.map(([n]) => `<li>${esc(n)}</li>`).join("")}</ul>`;
  return h + `</section>`;
}
if (typeof jalankanPemilihanParti === "function") {
  const _jpp = jalankanPemilihanParti;
  jalankanPemilihanParti = function jalankanPemilihanParti__tambahan() {
    const r = _jpp.apply(this, arguments);
    log("🗂️ Carta organisasi parti dikemas kini selepas pemilihan (menu Politik → Jawatan, Lantikan & Carta).", "penting");
    const m = [...document.querySelectorAll(".modal")].pop();
    const box = m?.querySelector(".modal-i");
    if (box) box.insertAdjacentHTML("beforeend", `<p><button onclick="document.querySelectorAll('.modal').forEach(x=>x.remove());TAB='parti';SUBTAB.parti='carta';render()">🗂️ Lihat carta organisasi baharu</button></p>`);
    return r;
  };
}

// ============================================================
// 4. AKTIVITI MASYARAKAT AHLI MAJLIS
// ============================================================
const AKTIVITI_MAJLIS = [
  { id: "hariKomuniti", ikon: "🎉", nama: "Hari Komuniti", kos: 8000, cd: 4, teks: "DM pilihan +1.2 & semua DM +0.05", k: (i) => { S.bonus[i] += 1.2; kesanSemua(0.05); } },
  { id: "perayaan", ikon: "🏮", nama: "Majlis sambutan perayaan (Raya / CNY / Deepavali / Gawai)", kos: 10000, cd: 6, teks: "Sokongan semua kaum naik", k: () => kesanKaum(null, { melayu: 0.15, cina: 0.15, india: 0.15, lain: 0.15 }) },
  { id: "gotongPBT", ikon: "🧹", nama: "Gotong-royong perdana bersama PBT", kos: 4000, cd: 2, teks: "DM pilihan +0.8", k: (i) => (S.bonus[i] += 0.8) },
  { id: "denggi", ikon: "🦟", nama: "Kempen cegah denggi & semburan kabus", kos: 5000, cd: 3, teks: "DM pilihan +0.9", k: (i) => (S.bonus[i] += 0.9) },
  { id: "dialogJKP", ikon: "🗣️", nama: "Sesi dialog bersama Jawatankuasa Penduduk", kos: 2000, cd: 2, teks: "DM pilihan +0.6 & XP Mendengar", k: (i) => { S.bonus[i] += 0.6; xp("dengar", 8); } },
  { id: "penjaja", ikon: "🛒", nama: "Taklimat & karnival penjaja / peniaga kecil", kos: 6000, cd: 4, teks: "Semua DM +0.08", k: () => kesanSemua(0.08) },
  { id: "padang", ikon: "⚽", nama: "Perasmian padang / taman permainan baharu", kos: 15000, cd: 8, teks: "DM pilihan +1.5 & tular", k: (i) => { S.bonus[i] += 1.5; S.viral = clamp(S.viral + 1, -50, 50); } },
  { id: "bandarBersih", ikon: "♻️", nama: "Program bandar bersih & kitar semula", kos: 5000, cd: 4, teks: "Semua DM +0.06 & XP Alam Sekitar", k: () => { kesanSemua(0.06); xp("alam", 8); } },
  { id: "anugerah", ikon: "🏆", nama: "Majlis Anugerah Taman / Kampung Terbaik", kos: 8000, cd: 12, teks: "Semua DM +0.1 & pengaruh", k: () => { kesanSemua(0.1); tambahPengaruh(0.5); } },
  { id: "larianK", ikon: "🏃", nama: "Larian & senamrobik komuniti", kos: 4000, cd: 3, teks: "DM pilihan +0.6 & ahli baru", k: (i) => { S.bonus[i] += 0.6; if (adaParti()) ahliBaru(3); } },
  { id: "rumahMesra", ikon: "🔨", nama: "Program baik pulih rumah warga emas", kos: 12000, cd: 6, teks: "DM pilihan +1.3", k: (i) => (S.bonus[i] += 1.3) },
  { id: "bazarRamadan", ikon: "🌙", nama: "Pengurusan bazar Ramadan / pasar malam", kos: 3000, cd: 6, teks: "Semua DM +0.07", k: () => kesanSemua(0.07) },
  { id: "keselamatanK", ikon: "🚨", nama: "Program Rukun Tetangga & rondaan komuniti", kos: 3000, cd: 4, teks: "DM pilihan +0.7 & XP Keselamatan", k: (i) => { S.bonus[i] += 0.7; xp("keselamatan", 8); } },
  { id: "kenduriK", ikon: "🍛", nama: "Majlis makan bersama & kenduri rakyat", kos: 7000, cd: 4, teks: "DM pilihan +1.0", k: (i) => (S.bonus[i] += 1) },
];
function jalanAktMajlis(aid) {
  if (!ahliMajlis()) return;
  const a = AKTIVITI_MAJLIS.find((x) => x.id === aid); if (!a) return;
  const cd = "am_" + aid;
  if (sejukLagi(cd, a.cd)) return render();
  if (!bayar(a.kos, $("#am-src")?.value || "majlis")) { delete S.cd[cd]; return render(); }
  const i = clamp(+($("#am-dm")?.value ?? 0), 0, DM.length - 1);
  const s0 = sok(i);
  a.k(i); xp("komuniti", 6); xp("pentadbiran", 3); tambahPengaruh(0.2);
  log(`${a.ikon} ${a.nama} (Ahli Majlis, ${DM[i].nama}): ${a.teks}. Sokongan ${DM[i].nama} ${s0.toFixed(1)}% → ${sok(i).toFixed(1)}%.`, "baik");
  simpan(); render();
}
function kadAktivitiMajlis() {
  if (!ahliMajlis()) return "";
  return `<section class="kad"><h3>🎪 Aktiviti Masyarakat Ahli Majlis</h3><p class="kecil">Program komuniti di kawasan PBT anda. Pilih DM sasaran; dana daripada Peruntukan Ahli Majlis atau sumber lain.</p>
    <div class="baris">DM: <select id="am-dm">${DM.map((d, i) => `<option value="${i}">${esc(d.nama)} (${sok(i).toFixed(0)}%)</option>`).join("")}</select> Dana: ${pilihSumber("am-src")}</div>
    <div class="dana-grid">${AKTIVITI_MAJLIS.map((a) => `<button onclick="jalanAktMajlis('${a.id}')">${a.ikon} ${esc(a.nama)}${labelCd("am_" + a.id, a.cd)}<br><span class="kecil">${RM(a.kos)} · ${esc(a.teks)}</span></button>`).join("")}</div></section>`;
}
if (typeof kadMajlis === "function") { const _km = kadMajlis; kadMajlis = function () { return _km() + kadAktivitiMajlis(); }; }

// ---------- Cangkuk mingguan & render ----------
function tambahanMingguan() { partiNPCMingguan(); if (typeof lantikanMingguan === "function") lantikanMingguan(); }
if (typeof render === "function") { const _r = render; render = function () { if (S) daftarPartiNPC(); return _r.apply(this, arguments); }; }
