// ============================================================
// REALITI POLITIK SEMASA (Disember 2026), PARTI SARAWAK & GABUNGAN BAHARU
// - Parti tempatan Sarawak & Sabah (dalam GRS, BN atau solo) dimasukkan ke dalam senarai parti.
// - Parti sebenar yang belum ada dalam game muncul secara rawak dari semasa ke semasa (tambahan.js).
// - Parti solo (pemain atau NPC) boleh membentuk GABUNGAN BAHARU bersama parti solo lain.
// State: S.realiti2026, S.gabBaru [{id, nama, warna, lahir, pengasas}]
// ============================================================

// ---------- Parti tempatan Sarawak (di luar GPS) ----------
const PARTI_TEMPATAN = [
  { id: "PSB", nama: "Parti Sarawak Bersatu", warna: "#b71c1c", kaum: "campur", negeri: "sarawak", kuat: 1.2 },
  { id: "PBK", nama: "Parti Bumi Kenyalang", warna: "#5d4037", kaum: "lain", negeri: "sarawak", kuat: 0.8 },
  { id: "PBDS", nama: "Parti Bansa Dayak Sarawak Baru", warna: "#00695c", kaum: "lain", negeri: "sarawak", kuat: 1.3 },
  // Sabah: komponen GRS (Jun 2026), BN, dan parti yang bergerak solo
  { id: "UPKO", nama: "Pertubuhan Pasok Momogun Kadazandusun Murut Bersatu", warna: "#ff8f00", kaum: "lain", negeri: "sabah", kuat: 1.5, gab: "GRS" },
  { id: "LDP", nama: "Parti Liberal Demokratik", warna: "#1976d2", kaum: "cina", negeri: "sabah", kuat: 0.6, gab: "GRS" },
  { id: "PHRS", nama: "Parti Harapan Rakyat Sabah", warna: "#43a047", kaum: "lain", negeri: "sabah", kuat: 0.8, gab: "GRS" },
  { id: "PCS", nama: "Parti Cinta Sabah", warna: "#e53935", kaum: "campur", negeri: "sabah", kuat: 0.5, gab: "GRS" },
  { id: "PBRS", nama: "Parti Bersatu Rakyat Sabah", warna: "#0d47a1", kaum: "lain", negeri: "sabah", kuat: 0.6, gab: "BN" },
  { id: "STAR", nama: "Parti Solidariti Tanah Airku", warna: "#fbc02d", kaum: "lain", negeri: "sabah", kuat: 1.3 },
  { id: "SAPP", nama: "Parti Maju Sabah", warna: "#8e24aa", kaum: "cina", negeri: "sabah", kuat: 0.6 },
  { id: "USNO", nama: "Pertubuhan Kebangsaan Sabah Bersatu Baru", warna: "#2e7d32", kaum: "campur", negeri: "sabah", kuat: 0.6 },
  { id: "KDM", nama: "Parti Kesejahteraan Demokratik Masyarakat", warna: "#6d4c41", kaum: "lain", negeri: "sabah", kuat: 1.0 },
];
PARTI_TEMPATAN.forEach((p) => {
  if (!PARTI.some((x) => x.id === p.id)) PARTI.push({ id: p.id, nama: p.nama, gab: p.gab || p.id, warna: p.warna, templat: "UMUM", tempatan: p.negeri });
  KEKUATAN_PARTI[p.id] ??= { kerusi: Math.round(p.kuat), kaum: p.kaum };
});

// ---------- Parti berdaftar SPR (rekod simbol parti, kemas kini 28 November 2026) ----------
// Semua parti dalam rekod SPR dimasukkan ke dalam senarai parti. Yang belum ada bermula sebagai parti solo
// (tanpa gabungan). Kekuatan dan warna ialah ANGGARAN game; pemimpin dan peristiwa tetap rekaan.
// Singkatan bagi parti yang tiada singkatan rasmi dalam rekod: MMSP, PKAN, RUMPUN, WAWASAN, PPRKS.
// Parti Rakyat India Malaysia kekal dengan singkatan MIPP.
// PPRS Sabah diberi singkatan PPRSB supaya tidak bertembung dengan PPRS Sarawak.
const PARTI_SPR_NYATA = ["MUDA", "PEJUANG", "PUTRA", "BERJASA", "PSM", "PRM", "KIMMA", "MAP", "PBM", "MIPP"]; // data dari PARTI_NYATA
const PARTI_SPR = [
  // Nasional
  { id: "IKATAN", nama: "Parti Ikatan Bangsa Malaysia", warna: "#00838f", kaum: "campur", kuat: 0.3 },
  { id: "PCM", nama: "Parti Cinta Malaysia", warna: "#e91e63", kaum: "campur", kuat: 0.3 },
  { id: "PAP", nama: "Parti Alternatif Rakyat", warna: "#5e35b1", kaum: "campur", kuat: 0.3 },
  { id: "BERSAMA", nama: "Parti Bersama Malaysia", warna: "#ff7043", kaum: "campur", kuat: 0.3 },
  { id: "MMSP", nama: "Parti Makkal Sakti Malaysia", warna: "#ffb300", kaum: "india", kuat: 0.4 },
  { id: "AMIPF", nama: "Barisan Kemajuan India Se-Malaysia", warna: "#8d6e63", kaum: "india", kuat: 0.3 },
  { id: "PPM", nama: "Parti Punjabi Malaysia", warna: "#ff6f00", kaum: "india", kuat: 0.2 },
  { id: "MCC", nama: "Malaysian Ceylonese Congress", warna: "#3949ab", kaum: "india", kuat: 0.2 },
  { id: "IMAN", nama: "Parti Perikatan India Muslim Nasional", warna: "#2e7d32", kaum: "india", kuat: 0.3 },
  { id: "PUR", nama: "Parti Utama Rakyat", warna: "#00695c", kaum: "campur", kuat: 0.3 },
  { id: "PR", nama: "Parti Perjuangan Rakyat", warna: "#b71c1c", kaum: "melayu", kuat: 0.3 },
  { id: "ASLI", nama: "Parti Orang Asli Malaysia", warna: "#6d4c41", kaum: "lain", kuat: 0.2 },
  // Sarawak
  { id: "ASPIRASI", nama: "Parti Aspirasi Rakyat Sarawak", warna: "#1e88e5", kaum: "lain", negeri: "sarawak", kuat: 0.4 },
  { id: "TERAS", nama: "Parti Tenaga Rakyat Sarawak", warna: "#f4511e", kaum: "lain", negeri: "sarawak", kuat: 0.3 },
  { id: "SEDAR", nama: "Parti Sedar Rakyat Sarawak", warna: "#7cb342", kaum: "lain", negeri: "sarawak", kuat: 0.3 },
  { id: "PEACE", nama: "People's Alliance for Justice of Peace", warna: "#26a69a", kaum: "campur", negeri: "sarawak", kuat: 0.2 },
  { id: "PPRS", nama: "Parti Perikatan Rakyat Sarawak", warna: "#8e24aa", kaum: "lain", negeri: "sarawak", kuat: 0.3 },
  // Sabah
  { id: "PKS", nama: "Parti Kebangsaan Sabah", warna: "#3f51b5", kaum: "lain", negeri: "sabah", kuat: 0.3 },
  { id: "SPP", nama: "Parti Damai Sabah", warna: "#43a047", kaum: "lain", negeri: "sabah", kuat: 0.3 },
  { id: "PKAN", nama: "Parti Kerjasama Anak Negeri", warna: "#a1887f", kaum: "lain", negeri: "sabah", kuat: 0.3 },
  { id: "PIS", nama: "Parti Impian Sabah", warna: "#ec407a", kaum: "lain", negeri: "sabah", kuat: 0.3 },
  { id: "RUMPUN", nama: "Parti Rumpun Sabah", warna: "#795548", kaum: "lain", negeri: "sabah", kuat: 0.2 },
  { id: "PPRSB", nama: "Parti Perpaduan Rakyat Sabah", warna: "#5c6bc0", kaum: "lain", negeri: "sabah", kuat: 0.3 },
  { id: "SAPU", nama: "Parti Sejahtera Angkatan Perpaduan Sabah", warna: "#00acc1", kaum: "lain", negeri: "sabah", kuat: 0.3 },
  { id: "GAS", nama: "Pertubuhan Parti Gemilang Anak Sabah", warna: "#f9a825", kaum: "lain", negeri: "sabah", kuat: 0.2 },
  { id: "MUPP", nama: "Parti Bersatu Sasa Malaysia", warna: "#9e9d24", kaum: "campur", negeri: "sabah", kuat: 0.2 },
  { id: "WAWASAN", nama: "Parti Wawasan Negara", warna: "#6a1b9a", kaum: "campur", negeri: "sabah", kuat: 0.2 },
  { id: "PPRKS", nama: "Parti Perpaduan Rakyat Kebangsaan Sabah", warna: "#0277bd", kaum: "lain", negeri: "sabah", kuat: 0.2 },
];
// Nama rasmi mengikut rekod SPR
const NAMA_SPR = {
  PBB: "Parti Pesaka Bumiputera Bersatu Sarawak", PDP: "Parti Demokratik Progresif Sarawak", WARISAN: "Parti Warisan Sabah",
  UPKO: "Pertubuhan Kinabalu Progresif Bersatu", PBDS: "Parti Bansa Dayak Sarawak", USNO: "Pertubuhan Kebangsaan Sabah Bersatu",
  KIMMA: "Kongres Indian Muslim Malaysia", BERJASA: "Barisan Jamaah Islamiah Se-Malaysia",
};
{
  const tambah = (p) => {
    if (!PARTI.some((x) => x.id === p.id)) PARTI.push({ id: p.id, nama: NAMA_SPR[p.id] || p.nama, gab: p.id, warna: p.warna, templat: "UMUM", tempatan: p.negeri || null, spr: true });
    KEKUATAN_PARTI[p.id] ??= { kerusi: Math.round(p.kuat), kaum: p.kaum };
  };
  PARTI_SPR_NYATA.forEach((id) => { const x = PARTI_NYATA.find((y) => y.id === id); if (x) tambah(x); });
  PARTI_SPR.forEach(tambah);
  PARTI.forEach((p) => { if (NAMA_SPR[p.id]) p.nama = NAMA_SPR[p.id]; });
  PARTI_NYATA.forEach((x) => { if (NAMA_SPR[x.id]) x.nama = NAMA_SPR[x.id]; });
}


// ---------- Gabungan baharu ----------
const NAMA_GB = { a: ["Gagasan", "Ikatan", "Barisan", "Pakatan", "Angkatan", "Kesatuan", "Muafakat"], b: ["Watan", "Bangsa", "Insan", "Nusantara", "Tanah Air", "Ummah Madani"], c: ["Maju", "Sejahtera", "Baharu", "Bersama", "Makmur", "Gemilang"] };
const WARNA_GB = ["#6a1b9a", "#ad1457", "#00838f", "#ef6c00", "#4e342e", "#283593", "#558b2f"];
const gabBaru = () => (S.gabBaru ??= []);
const adaGabBaru = (id) => !!S?.gabBaru?.some((x) => x.id === id);
function daftarGabBaru() { (S?.gabBaru || []).forEach((g) => (WARNA_GAB[g.id] = g.warna)); }
// Parti yang bergerak solo (bukan blok utama), tidak termasuk parti pemain
function soloNPC() { return PARTI.filter((p) => gabParti(p.id) === p.id && !GAB_UTAMA.includes(p.id) && p.id !== S.parti).map((p) => p.id); }
function namaGabRawak(r) {
  for (let i = 0; i < 30; i++) {
    const nama = `${pilihR(r, NAMA_GB.a)} ${pilihR(r, NAMA_GB.b)} ${pilihR(r, NAMA_GB.c)}`;
    const id = nama.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 4);
    if (!PARTI.some((p) => p.id === id) && !WARNA_GAB[id] && !gabBaru().some((g) => g.nama === nama || g.id === id)) return { nama, id };
  }
  return null;
}
function bentukGab(pengasas, rakan, nama, id) {
  const warna = WARNA_GB[gabBaru().length % WARNA_GB.length];
  gabBaru().push({ id, nama, warna, lahir: S.minggu, pengasas });
  WARNA_GAB[id] = warna;
  [pengasas, ...rakan].forEach((p) => {
    if (S.partiBaru?.lulus && p === S.partiBaru.id) { S.partiBaru.gab = id; log(`🤝 ${p} menyertai ${nama} (${id}).`); }
    else pindahParti(p, id, `pengasas gabungan baharu ${nama}`);
  });
  log(`🆕 Gabungan baharu ditubuhkan: ${nama} (${id}) — ${[pengasas, ...rakan].join(", ")}.`, "penting");
}
// NPC: parti solo membentuk / menyertai gabungan baharu secara rawak
function gabBaruMingguan() {
  daftarGabBaru();
  const solo = soloNPC();
  // Gabungan yang tinggal seorang ahli dibubarkan
  gabBaru().forEach((g) => {
    if (g.bubar) return;
    const a = ahliBlok(g.id);
    if (a.length < 2) { g.bubar = true; a.forEach((p) => { if (p === S.parti && S.partiBaru?.lulus) S.partiBaru.gab = "BEBAS"; else pindahParti(p, p, `${g.nama} dibubarkan`); }); log(`🏚️ Gabungan ${g.nama} dibubarkan kerana tinggal kurang daripada dua parti.`); }
  });
  const hidup = gabBaru().filter((g) => !g.bubar);
  // Sertai gabungan baharu sedia ada
  if (solo.length && hidup.length && Math.random() < 0.012) {
    const p = pilihR(Math.random, solo), g = pilihR(Math.random, hidup);
    pindahParti(p, g.id, "diterima sebagai komponen baharu");
    return;
  }
  // Bentuk gabungan baharu
  if (solo.length < 2 || hidup.length >= 4) return;
  if (Math.random() >= 0.012) return;
  const pengasas = solo.slice().sort((a, b) => (KEKUATAN_PARTI[b]?.kerusi || 0) - (KEKUATAN_PARTI[a]?.kerusi || 0))[0];
  const rakan = solo.filter((p) => p !== pengasas && Math.random() < 0.55).slice(0, 3);
  if (!rakan.length) return;
  const n = namaGabRawak(Math.random); if (!n) return;
  bentukGab(pengasas, rakan, n.nama, n.id);
}

// ---------- Pemain: bentuk gabungan baharu ----------
const soloPemain = () => adaParti() && (gab() === S.parti || gab() === "BEBAS" || (adaGabBaru(gab()) && ahliBlok(gab()).length < 2));
function kadGabBaru() {
  if (!S || !adaParti()) return "";
  const hidup = gabBaru().filter((g) => !g.bubar && ahliBlok(g.id).length >= 2);
  let h = `<section class="kad"><h3>🆕 Gabungan Baharu</h3>`;
  h += hidup.length ? hidup.map((g) => `<div class="baris-s"><span><span class="tag" style="background:${g.warna}">${esc(g.id)}</span> <b>${esc(g.nama)}</b><br><span class="kecil">Ditubuhkan ${tarikh(g.lahir).teks} · komponen: ${esc(ahliBlok(g.id).join(", "))}</span></span>${soloPemain() && gab() !== g.id ? `<button class="kedua" ${layakRundingGab() ? "" : "disabled"} onclick="mohonSertai('${g.id}')">${mandatGab("sertai", g.id) ? "🤝 Runding sertai" : "📋 Cadang sertai"}</button>` : ""}</div>`).join("") : `<p class="kecil">Belum ada gabungan baharu. Parti yang bergerak solo boleh bergabung membentuk gabungan baharu.</p>`;
  if (soloPemain()) {
    const calon = soloNPC();
    h += `<h4>Bentuk gabungan baharu (RM20,000)</h4><p class="kecil">${esc(parti().id)} kini bergerak solo. Presiden atau ahli jawatankuasa pusat boleh mencadangkan rundingan menubuhkan gabungan baharu; cadangan dibawa ke ${esc(namaMesyPimpinan())} dahulu (RM${KOS_CADANG_GAB.toLocaleString("en")}). Jika lulus, anda boleh mengajak parti solo lain; setiap parti memutuskan sendiri dan perlu sekurang-kurangnya satu rakan.</p>${kadCadGab()}`;
    if (!calon.length) h += `<p class="kecil">Tiada parti solo lain buat masa ini.</p>`;
    else h += `<div class="baris"><input id="gb-nama" placeholder="Nama gabungan (pilihan)"><input id="gb-id" placeholder="Singkatan (pilihan)" maxlength="5" style="width:110px"></div><div class="pilih-jaw">${calon.map((c) => `<label><input type="checkbox" class="gb-rakan" value="${c}"> ${esc(c)} <span class="kecil">(${esc(PARTI.find((p) => p.id === c)?.nama || c)} · peluang ~${Math.round(peluangRakan(c) * 100)}%)</span></label>`).join("")}</div><button ${layakRundingGab() ? "" : "disabled"} onclick="bentukGabPemain()">${mandatGab("tubuh") ? "🤝 Ajak & bentuk gabungan" : "📋 Cadang rundingan tubuh gabungan"}</button>${layakRundingGab() ? "" : `<p class="kecil merah">Anda perlu memegang jawatan dalam jawatankuasa pusat parti untuk mencadangkan rundingan.</p>`}`;
  }
  return h + `</section>`;
}
function peluangRakan(c) { return clamp(0.3 + serasi(asalBlok(S.parti), asalBlok(c)) * 0.4 + lvl("rundingan") * 0.02 + S.pengaruh * 0.002, 0.05, 0.9); }
function bentukGabPemain() {
  if (!soloPemain()) return;
  if (!mandatGab("tubuh")) return cadangRundingGab("tubuh");
  const dipilih = [...document.querySelectorAll(".gb-rakan:checked")].map((x) => x.value);
  if (!dipilih.length) return toast("Pilih sekurang-kurangnya satu parti.");
  let nama = $("#gb-nama")?.value.trim(), id = ($("#gb-id")?.value || "").trim().toUpperCase();
  if (!nama || !id) { const n = namaGabRawak(Math.random); if (!n) return toast("Isi nama gabungan."); nama ||= n.nama; id ||= n.id; }
  if (PARTI.some((p) => p.id === id) || WARNA_GAB[id] || gabBaru().some((g) => g.id === id)) return toast("Singkatan sudah digunakan.");
  if (!bayar(20000, "sendiri")) return render();
  const setuju = dipilih.filter((c) => Math.random() < peluangRakan(c)), tolak = dipilih.filter((c) => !setuju.includes(c));
  xp("rundingan", 12);
  if (!setuju.length) { log(`❌ Semua parti yang diajak (${dipilih.join(", ")}) menolak membentuk gabungan baharu.`, "buruk"); modal("❌ Gagal", `<p>Tiada parti bersetuju menyertai gabungan baharu anda.</p>`); simpan(); return render(); }
  S.cadGab = null;
  bentukGab(S.parti, setuju, nama, id);
  S.gabKerusi = {}; S.hubGab = 65; tambahPengaruh(4);
  const J = juris(idJurisSaya()); if (J) S.kerajaan = [...J.kerajaan];
  modal("🤝 Gabungan Baharu", `<p><b>${esc(nama)} (${esc(id)})</b> ditubuhkan oleh ${esc(parti().id)} bersama ${esc(setuju.join(", "))}.</p>${tolak.length ? `<p class="kecil">Menolak: ${esc(tolak.join(", "))}.</p>` : ""}<p>Anda boleh menjemput parti lain melalui mesyuarat gabungan.</p>`);
  simpan(); render();
}

// ---------- Cangkuk ----------
if (typeof tambahanMingguan === "function") { const _tm = tambahanMingguan; tambahanMingguan = function () { _tm.apply(this, arguments); gabBaruMingguan(); }; }
{ const _r = render; render = function () { if (S) daftarGabBaru(); return _r.apply(this, arguments); }; }
