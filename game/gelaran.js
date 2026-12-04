// Darjah kebesaran & gelaran Malaysia: Persekutuan (Yang di-Pertuan Agong), Wilayah Persekutuan dan setiap negeri.
// Dianugerahkan sempena hari keputeraan Agong / Raja / Yang di-Pertua Negeri. Pemain dinilai berdasarkan merit
// (jawatan, pengaruh, sumbangan, tempoh berkhidmat dan integriti). Gelaran tertinggi dipapar di hadapan nama.
//
// tahap: 1 = pingat (tiada gelaran), 2 = bintang (tiada gelaran), 3 = Dato'/Datuk, 3.5 = Dato' bertaraf tinggi
// (Paduka / Setia / Wira / Amar / Indera), 4 = Dato' Seri / Datuk Seri / Dato' Sri / Datuk Patinggi, 5 = Tan Sri, 6 = Tun.
// Nota: senarai darjah utama yang membawa gelaran (bukan senarai lengkap semua pingat); bulan istiadat ialah anggaran.

const PENGURNIA = {
  persekutuan: { nama: "Yang di-Pertuan Agong (Persekutuan)", bulan: 6 },
  wilayah: { nama: "Yang di-Pertuan Agong (Wilayah Persekutuan)", bulan: 2 },
  johor: { nama: "Sultan Johor", bulan: 3 },
  kedah: { nama: "Sultan Kedah", bulan: 1 },
  kelantan: { nama: "Sultan Kelantan", bulan: 11 },
  terengganu: { nama: "Sultan Terengganu", bulan: 4 },
  pahang: { nama: "Sultan Pahang", bulan: 7 },
  perak: { nama: "Sultan Perak", bulan: 11 },
  perlis: { nama: "Raja Perlis", bulan: 5 },
  selangor: { nama: "Sultan Selangor", bulan: 12 },
  "negeri-sembilan": { nama: "Yang di-Pertuan Besar Negeri Sembilan", bulan: 1 },
  melaka: { nama: "Yang di-Pertua Negeri Melaka", bulan: 10 },
  "pulau-pinang": { nama: "Yang di-Pertua Negeri Pulau Pinang", bulan: 7 },
  sabah: { nama: "Yang di-Pertua Negeri Sabah", bulan: 10 },
  sarawak: { nama: "Yang di-Pertua Negeri Sarawak", bulan: 10 },
};

const GELARAN = [
  // ----- Persekutuan -----
  { id: "PPN", oleh: "persekutuan", nama: "Pingat Pangkuan Negara", gelaran: null, tahap: 1 },
  { id: "AMN", oleh: "persekutuan", nama: "Ahli Mangku Negara", gelaran: null, tahap: 1.5 },
  { id: "KMN", oleh: "persekutuan", nama: "Kesatria Mangku Negara", gelaran: null, tahap: 2 },
  { id: "JSM", oleh: "persekutuan", nama: "Johan Setia Mahkota", gelaran: null, tahap: 2.5 },
  { id: "PJN", oleh: "persekutuan", nama: "Panglima Jasa Negara", gelaran: "Datuk", tahap: 3 },
  { id: "PSD", oleh: "persekutuan", nama: "Panglima Setia Diraja", gelaran: "Datuk", tahap: 3 },
  { id: "PSM", oleh: "persekutuan", nama: "Panglima Setia Mahkota", gelaran: "Tan Sri", tahap: 5 },
  { id: "SSM", oleh: "persekutuan", nama: "Seri Setia Mahkota", gelaran: "Tun", tahap: 6 },
  { id: "SMN", oleh: "persekutuan", nama: "Seri Maharaja Mangku Negara", gelaran: "Tun", tahap: 6.2 },
  // ----- Wilayah Persekutuan -----
  { id: "KMW", oleh: "wilayah", nama: "Kesatria Mahkota Wilayah", gelaran: null, tahap: 2 },
  { id: "PMW", oleh: "wilayah", nama: "Panglima Mahkota Wilayah", gelaran: "Datuk", tahap: 3 },
  { id: "SMW", oleh: "wilayah", nama: "Seri Mahkota Wilayah", gelaran: "Datuk Seri", tahap: 4 },
  // ----- Johor -----
  { id: "PIS", oleh: "johor", nama: "Pingat Ibrahim Sultan", gelaran: null, tahap: 1 },
  { id: "DPMJ", oleh: "johor", nama: "Dato' Paduka Mahkota Johor", gelaran: "Dato'", tahap: 3 },
  { id: "SPMJ", oleh: "johor", nama: "Seri Paduka Mahkota Johor", gelaran: "Dato'", tahap: 3.5 },
  // ----- Kedah -----
  { id: "BCK", oleh: "kedah", nama: "Bintang Cemerlang Kedah", gelaran: null, tahap: 1 },
  { id: "DSDK", oleh: "kedah", nama: "Dato' Setia Diraja Kedah", gelaran: "Dato'", tahap: 3 },
  { id: "SSDK", oleh: "kedah", nama: "Seri Setia Diraja Kedah", gelaran: "Dato' Seri", tahap: 4 },
  // ----- Kelantan -----
  { id: "DPMK", oleh: "kelantan", nama: "Dato' Paduka Mahkota Kelantan", gelaran: "Dato'", tahap: 3 },
  { id: "SPMK", oleh: "kelantan", nama: "Seri Paduka Mahkota Kelantan", gelaran: "Dato'", tahap: 3.5 },
  // ----- Terengganu -----
  { id: "DPMT", oleh: "terengganu", nama: "Dato' Paduka Mahkota Terengganu", gelaran: "Dato'", tahap: 3 },
  { id: "SPMT", oleh: "terengganu", nama: "Seri Paduka Mahkota Terengganu", gelaran: "Dato' Seri", tahap: 4 },
  // ----- Pahang -----
  { id: "DIMP", oleh: "pahang", nama: "Dato' Indera Mahkota Pahang", gelaran: "Dato'", tahap: 3 },
  { id: "DSAP", oleh: "pahang", nama: "Dato' Sultan Ahmad Shah Pahang", gelaran: "Dato'", tahap: 3.2 },
  { id: "SIMP", oleh: "pahang", nama: "Sri Indera Mahkota Pahang", gelaran: "Dato' Sri", tahap: 4 },
  { id: "SSAP", oleh: "pahang", nama: "Sri Sultan Ahmad Shah Pahang", gelaran: "Dato' Sri", tahap: 4.2 },
  // ----- Perak -----
  { id: "DPMP", oleh: "perak", nama: "Dato' Paduka Mahkota Perak", gelaran: "Dato'", tahap: 3 },
  { id: "DPCM", oleh: "perak", nama: "Dato' Paduka Cura Si Manja Kini", gelaran: "Dato'", tahap: 3.2 },
  { id: "SPMP", oleh: "perak", nama: "Seri Paduka Mahkota Perak", gelaran: "Dato' Seri", tahap: 4 },
  // ----- Perlis -----
  { id: "DPMP-P", oleh: "perlis", nama: "Dato' Paduka Mahkota Perlis", gelaran: "Dato'", tahap: 3 },
  { id: "SPMP-P", oleh: "perlis", nama: "Seri Paduka Mahkota Perlis", gelaran: "Dato' Seri", tahap: 4 },
  // ----- Selangor -----
  { id: "DSIS", oleh: "selangor", nama: "Dato' Setia Sultan Sharafuddin Idris Shah", gelaran: "Dato'", tahap: 3 },
  { id: "DPMS", oleh: "selangor", nama: "Dato' Paduka Mahkota Selangor", gelaran: "Dato'", tahap: 3.2 },
  { id: "SSIS", oleh: "selangor", nama: "Seri Setia Sultan Sharafuddin Idris Shah", gelaran: "Dato' Setia", tahap: 3.6 },
  { id: "SPMS", oleh: "selangor", nama: "Seri Paduka Mahkota Selangor", gelaran: "Dato' Seri", tahap: 4 },
  // ----- Negeri Sembilan -----
  { id: "DSNS", oleh: "negeri-sembilan", nama: "Dato' Setia Negeri Sembilan", gelaran: "Dato'", tahap: 3 },
  { id: "DPNS", oleh: "negeri-sembilan", nama: "Dato' Paduka Negeri Sembilan", gelaran: "Dato'", tahap: 3.2 },
  { id: "SPNS", oleh: "negeri-sembilan", nama: "Seri Paduka Negeri Sembilan", gelaran: "Dato' Seri", tahap: 4 },
  // ----- Melaka -----
  { id: "PJK-M", oleh: "melaka", nama: "Pingat Jasa Kebaktian (Melaka)", gelaran: null, tahap: 1 },
  { id: "DMSM", oleh: "melaka", nama: "Darjah Mulia Seri Melaka", gelaran: "Datuk", tahap: 3 },
  { id: "DCSM", oleh: "melaka", nama: "Darjah Cemerlang Seri Melaka", gelaran: "Datuk Wira", tahap: 3.6 },
  { id: "DGSM", oleh: "melaka", nama: "Darjah Gemilang Seri Melaka", gelaran: "Datuk Seri", tahap: 4 },
  // ----- Pulau Pinang -----
  { id: "PJK-PP", oleh: "pulau-pinang", nama: "Pingat Jasa Kebaktian (Pulau Pinang)", gelaran: null, tahap: 1 },
  { id: "DSPN", oleh: "pulau-pinang", nama: "Darjah Setia Pangkuan Negeri", gelaran: "Dato'", tahap: 3 },
  { id: "DMPN", oleh: "pulau-pinang", nama: "Darjah Mulia Pangkuan Negeri", gelaran: "Dato'", tahap: 3.2 },
  { id: "DGPN", oleh: "pulau-pinang", nama: "Darjah Gemilang Pangkuan Negeri", gelaran: "Dato' Seri", tahap: 4 },
  // ----- Sabah -----
  { id: "PGDK", oleh: "sabah", nama: "Panglima Gemilang Darjah Kinabalu", gelaran: "Datuk", tahap: 3 },
  { id: "SPDK", oleh: "sabah", nama: "Seri Panglima Darjah Kinabalu", gelaran: "Datuk Seri Panglima", tahap: 4 },
  // ----- Sarawak -----
  { id: "PSBS", oleh: "sarawak", nama: "Panglima Setia Bintang Sarawak", gelaran: "Dato", tahap: 3 },
  { id: "PGBK", oleh: "sarawak", nama: "Panglima Gemilang Bintang Kenyalang", gelaran: "Datuk", tahap: 3.2 },
  { id: "PNBS", oleh: "sarawak", nama: "Panglima Negara Bintang Sarawak", gelaran: "Dato Sri", tahap: 4 },
  { id: "DA", oleh: "sarawak", nama: "Datuk Amar Bintang Kenyalang", gelaran: "Datuk Amar", tahap: 4.3 },
  { id: "DP", oleh: "sarawak", nama: "Datuk Patinggi Bintang Kenyalang", gelaran: "Datuk Patinggi", tahap: 4.6 },
];
// Merit minimum ikut tahap
const SYARAT_TAHAP = [[6, 120], [5, 95], [4, 75], [3.5, 62], [3, 50], [2, 32], [1, 18]];
const syaratMerit = (tahap) => SYARAT_TAHAP.find(([t]) => tahap >= t)[1];
const infoGelaran = (id) => GELARAN.find((g) => g.id === id);

function gelaranData() { S.gelaran ??= { ada: [], ditarik: [] }; return S.gelaran; }
// Pengurnia yang boleh menganugerahkan pemain: Persekutuan + negeri sendiri (atau Wilayah)
function pengurniaSaya() {
  const nid = S.kerusi.nid;
  return ["persekutuan", ["kuala-lumpur", "putrajaya", "labuan"].includes(nid) ? "wilayah" : nid];
}
function pernahPM() { return S.kabinet?.jaw === "pm" || gelaranData().pernahPM; }
// Merit pemain untuk anugerah
function meritGelaran() {
  let m = 0;
  if (S.adun) m += 18;
  if (S.exco) m += 18;
  if (S.mb) m += 30;
  const kb = kabinet();
  if (kb === "pm") m += 70; else if (kb === "tpm") m += 45; else if (kb) m += 30;
  if (pernahPM() && kb !== "pm") m += 55;
  if (S.presiden) m += 25; else if (ketuaNegeri()) m += 12;
  if (S.pjPusat) m += 8;
  if (senator()) m += 10;
  if (typeof jawatanGLCSenarai === "function") m += Math.min(15, jawatanGLCSenarai().length * 6);
  m += S.pengaruh * 0.25;
  m += Math.min(20, (S.minggu / 52) * 2.5); // tempoh berkhidmat
  m += (lvl("kebajikan") - 1) * 1.2 + (lvl("rangkaian") - 1) * 1.2;
  m += (S.integ - 60) * 0.3;
  return Math.round(m);
}
// Gelaran yang dipegang, diisih tahap tertinggi dahulu
function gelaranSaya() { return gelaranData().ada.map((x) => ({ ...infoGelaran(x.id), ...x })).filter((x) => x.nama).sort((a, b) => b.tahap - a.tahap); }
function gelaranUtama() { return gelaranSaya().find((g) => g.gelaran)?.gelaran || ""; }
function namaPenuh() { const g = gelaranUtama(), dr = typeof gelaranAkademik === "function" ? gelaranAkademik() : ""; return [g, dr, S.nama].filter(Boolean).join(" "); }
function singkatanSaya() { return gelaranSaya().map((g) => g.id.replace(/-.*/, "")).join(", "); }

// Calon anugerah seterusnya daripada satu pengurnia: tahap terendah yang belum dipegang dan lebih tinggi daripada yang dipegang
function calonGelaran(oleh) {
  const ada = gelaranData().ada.map((x) => infoGelaran(x.id)).filter((g) => g?.oleh === oleh);
  const tertinggi = Math.max(0, ...ada.map((g) => g.tahap));
  return GELARAN.filter((g) => g.oleh === oleh && g.tahap > tertinggi && (g.gelaran !== "Tun" || pernahPM()))
    .sort((a, b) => a.tahap - b.tahap)[0] || null;
}
// Jarak minimum 2 tahun antara anugerah daripada pengurnia yang sama
const JEDA_GELARAN = 104;
function jedaGelaran(oleh) {
  const akhir = Math.max(-1e9, ...gelaranData().ada.filter((x) => infoGelaran(x.id)?.oleh === oleh).map((x) => x.w));
  return Math.max(0, akhir + JEDA_GELARAN - S.minggu);
}
function peluangGelaran(g) {
  if (!g) return 0;
  const m = meritGelaran(), perlu = syaratMerit(g.tahap);
  if (m < perlu || S.integ < 35) return 0;
  return clamp(30 + (m - perlu) * 2 + (lvl("rangkaian") - 1) * 2, 5, 85);
}
// Dipanggil apabila bulan berganti
function istiadatGelaran(bulan) {
  if (S.kabinet?.jaw === "pm") gelaranData().pernahPM = true;
  pengurniaSaya().forEach((oleh) => {
    if (PENGURNIA[oleh].bulan !== bulan) return;
    const g = calonGelaran(oleh), p = peluangGelaran(g);
    const nama = PENGURNIA[oleh].nama;
    if (!g || jedaGelaran(oleh) > 0) return;
    if (p > 0 && Math.random() * 100 < p) {
      gelaranData().ada.push({ id: g.id, w: S.minggu, tahun: tarikh().tahun });
      const tambah = Math.round(g.tahap * 2);
      S.pengaruh = clamp(S.pengaruh + tambah, 0, 100);
      kesanSemua(0.15 * g.tahap);
      log(`🎖️ ${nama} mengurniakan ${g.nama} (${g.id.replace(/-.*/, "")}) kepada anda${g.gelaran ? ` yang membawa gelaran "${g.gelaran}"` : ""}.`, "baik penting");
      modal("🎖️ Istiadat Pengurniaan Darjah Kebesaran", `<p>Sempena Hari Keputeraan ${esc(nama)}, anda dikurniakan <b>${esc(g.nama)} (${esc(g.id.replace(/-.*/, ""))})</b>.</p>
        ${g.gelaran ? `<p>Anda kini bergelar <b>${esc(namaPenuh())}</b>.</p>` : `<p class="kecil">Darjah ini tidak membawa gelaran, tetapi menambah merit untuk anugerah lebih tinggi.</p>`}
        <p class="kecil">Pengaruh parti +${tambah}; sokongan rakyat naik sedikit.</p>`);
    } else if (p === 0 && g.tahap >= 3) {
      // tiada log: merit belum cukup
    } else log(`🎖️ Senarai penerima darjah kebesaran ${nama} diumumkan. Nama anda tiada kali ini.`);
  });
}
// Siasatan SPRM: gelaran tertinggi boleh ditarik balik jika integriti sangat rendah
function semakTarikGelaran() {
  const D = gelaranData();
  if (!D.ada.length || S.integ >= 30 || Math.random() > 0.5) return;
  const g = gelaranSaya().find((x) => x.tahap >= 3); if (!g) return;
  D.ada = D.ada.filter((x) => x.id !== g.id); D.ditarik.push({ id: g.id, w: S.minggu });
  S.pengaruh = clamp(S.pengaruh - 8, 0, 100); kesanSemua(-1);
  log(`⚠️ ${PENGURNIA[g.oleh].nama} menarik balik ${g.nama} (${g.id.replace(/-.*/, "")}) dan gelaran "${g.gelaran}" anda susulan siasatan SPRM.`, "buruk penting");
}

// ---------- Paparan ----------
function vGelaran() {
  const D = gelaranData(), m = meritGelaran(), saya = gelaranSaya(), t = tarikh();
  let h = `<section class="kad"><h3>🎖️ Darjah Kebesaran & Gelaran</h3>
    <p class="kecil">Darjah kebesaran dikurniakan sempena Hari Keputeraan Yang di-Pertuan Agong, Raja-Raja Melayu dan Yang di-Pertua Negeri. Anda layak dicalonkan oleh <b>Persekutuan</b> dan <b>${esc(PENGURNIA[pengurniaSaya()[1]].nama)}</b>. Penilaian berdasarkan jawatan, pengaruh, sumbangan kebajikan, rangkaian, tempoh berkhidmat dan integriti. Darjah dikurnia satu demi satu (jarak sekurang-kurangnya 2 tahun daripada pengurnia yang sama). Gelaran <b>Tun</b> lazimnya untuk Perdana Menteri / bekas Perdana Menteri. Darjah boleh <b>ditarik balik</b> jika disiasat SPRM ketika integriti sangat rendah.</p>
    <div class="info-kerusi"><div class="baris-s"><span>Nama & gelaran</span><b>${esc(namaPenuh())}${saya.length ? ` <span class="kecil">${esc(singkatanSaya())}</span>` : ""}</b></div>
    <div class="baris-s"><span>Merit semasa</span><b>${m}</b></div>
    <div class="baris-s"><span>Integriti</span><b class="${S.integ < 35 ? "merah" : ""}">${Math.round(S.integ)}${S.integ < 35 ? " (terlalu rendah untuk anugerah)" : ""}</b></div></div>`;
  h += saya.length ? `<h3>Darjah dipegang</h3>${saya.map((g) => `<div class="baris-s"><span>🏅 <b>${esc(g.id.replace(/-.*/, ""))}</b> · ${esc(g.nama)}<br><span class="kecil">${esc(PENGURNIA[g.oleh].nama)} · ${g.tahun}</span></span><b>${esc(g.gelaran || "—")}</b></div>`).join("")}` : `<p class="kecil">Belum ada darjah kebesaran.</p>`;
  if (D.ditarik.length) h += `<p class="kecil merah">Ditarik balik: ${D.ditarik.map((x) => esc(x.id.replace(/-.*/, ""))).join(", ")}</p>`;
  h += `<h3>Anugerah seterusnya</h3>${pengurniaSaya().map((oleh) => {
    const g = calonGelaran(oleh), P = PENGURNIA[oleh];
    const bln = P.bulan, thn = bln >= t.bulan ? t.tahun : t.tahun + 1;
    if (!g) return `<div class="baris-s"><span>${esc(P.nama)}</span><span class="kecil">Darjah tertinggi telah dicapai</span></div>`;
    const perlu = syaratMerit(g.tahap), p = peluangGelaran(g), jeda = jedaGelaran(oleh);
    if (jeda > 0) return `<div class="baris-s"><span><b>${esc(g.id.replace(/-.*/, ""))}</b> ${esc(g.nama)}${g.gelaran ? ` → <b>${esc(g.gelaran)}</b>` : ""}<br><span class="kecil">${esc(P.nama)} · anugerah terakhir terlalu baru: layak semula ${tarikh(S.minggu + jeda).teks}</span></span><b class="kecil">menunggu</b></div>`;
    return `<div class="baris-s"><span><b>${esc(g.id.replace(/-.*/, ""))}</b> ${esc(g.nama)}${g.gelaran ? ` → <b>${esc(g.gelaran)}</b>` : ""}<br><span class="kecil">${esc(P.nama)} · istiadat ${BULAN[bln - 1]} ${thn} · merit perlu ${perlu}</span></span><b class="${p ? "hijau" : "merah"}">${p ? "~" + Math.round(p) + "%" : "belum layak"}</b></div>`;
  }).join("")}</section>`;
  // Senarai semua gelaran
  h += `<section class="kad"><h3>📜 Senarai Darjah Kebesaran Malaysia</h3><p class="kecil">Susunan dari rendah ke tinggi. Gelaran: Dato'/Datuk → Dato' Paduka / Dato' Setia / Datuk Wira / Datuk Amar → Dato' Seri / Datuk Seri / Dato' Sri / Datuk Seri Panglima / Datuk Patinggi → Tan Sri → Tun.</p>`;
  Object.entries(PENGURNIA).forEach(([oleh, P]) => {
    const s = GELARAN.filter((g) => g.oleh === oleh).sort((a, b) => a.tahap - b.tahap);
    h += `<details${pengurniaSaya().includes(oleh) ? " open" : ""}><summary><b>${esc(P.nama)}</b> <span class="kecil">· istiadat ${BULAN[P.bulan - 1]}</span></summary>${s.map((g) => `<div class="baris-s kecil"><span>${D.ada.some((x) => x.id === g.id) ? "🏅" : "▫️"} <b>${esc(g.id.replace(/-.*/, ""))}</b> ${esc(g.nama)}</span><span>${esc(g.gelaran || "tiada gelaran")}</span></div>`).join("")}</details>`;
  });
  return h + `</section>`;
}
