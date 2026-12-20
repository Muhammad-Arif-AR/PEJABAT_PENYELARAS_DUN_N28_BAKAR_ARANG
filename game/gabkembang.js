// ============================================================
// (1) Jawatan tambahan & aktiviti Gabungan
// (2) Lebih banyak agenda mesyuarat (parti & gabungan)
// (3) Muktamar / Perhimpunan Agung peringkat Pusat (setiap tahun)
// Semua watak penyandang ialah rekaan.
// ============================================================

// ---------- 1. Jawatan tambahan gabungan ----------
JAWATAN_GAB.splice(JAWATAN_GAB.length - 1, 0,
  { id: "penolongSU", nama: "Penolong Setiausaha", f: 0.4, sukar: 14, teks: "Hubungan +0.1 & +3 XP Pentadbiran seminggu", k: () => { ubahHub(0.1); xp("pentadbiran", 3); } },
  { id: "pengarahStrategi", nama: "Pengarah Strategi", f: 0.5, sukar: 24, teks: "Sokongan DM paling lemah naik & +3 XP Strategi seminggu", k: (m) => { _lemah(0.15 * m); xp("strategi", 3); } },
  { id: "komunikasi", nama: "Pengarah Komunikasi", f: 0.45, sukar: 20, teks: "Tular +0.25 & +2 XP PR seminggu", k: (m) => { _vir(0.25 * m); xp("pr", 2); } },
  { id: "ketuaPemuda", nama: "Ketua Sayap Pemuda", f: 0.45, sukar: 18, teks: "Ahli baru (belia) & +3 XP Belia seminggu", k: (m) => { ahliBaru(Math.max(1, Math.round(2 * m))); xp("belia", 3); } },
  { id: "ketuaWanita", nama: "Ketua Sayap Wanita", f: 0.45, sukar: 18, teks: "Sokongan semua DM +0.015 & +3 XP Wanita seminggu", k: (m) => { kesanSemua(0.015 * m); xp("wanita", 3); } },
  { id: "biroEkonomi", nama: "Ketua Biro Ekonomi", f: 0.4, sukar: 16, teks: "Tabung parti +RM800 & +3 XP Ekonomi seminggu", k: (m) => { masukDana(Math.round(800 * m), "biro ekonomi gabungan", true); xp("ekonomi", 3); } },
  { id: "biroUndang", nama: "Ketua Biro Undang-undang", f: 0.4, sukar: 18, teks: "Integriti +0.05 & +3 XP Undang-undang seminggu", k: () => { _int(0.05); xp("undang", 3); } },
  { id: "biroPerpaduan", nama: "Ketua Biro Perpaduan & Hubungan Kaum", f: 0.4, sukar: 16, teks: "Sokongan Cina & India naik sedikit", k: (m) => _kaum({ cina: 0.04 * m, india: 0.04 * m }) },
  { id: "biroKebajikan", nama: "Ketua Biro Kebajikan", f: 0.35, sukar: 12, teks: "Sokongan semua DM +0.01 & +2 XP Kebajikan seminggu", k: (m) => { kesanSemua(0.01 * m); xp("kebajikan", 2); } },
  { id: "penyelarasKerusi", nama: "Penyelaras Kerusi", kerusi: 3, f: 0.35, sukar: 10, teks: "Jentera (peluang kecil) & +2 XP Pengundi seminggu", k: () => { if (Math.random() < 0.03) _jent(1); xp("pengundi", 2); } },
);

// Aktiviti gabungan: untuk Pengerusi & semua pemegang jawatan gabungan
const SKALA_GAB = { kawasan: 1, negeri: 2, pusat: 3.5 };
const AKTIVITI_GAB = [
  { untuk: null, id: "ceramahGab", ikon: "🎤", nama: "Ceramah perdana bersama pemimpin komponen", kos: 3000, cd: 3, teks: "Sokongan semua DM & hubungan", k: (m) => { _sk(0.08 * m); ubahHub(0.5 * m); } },
  { untuk: null, id: "kenduriGab", ikon: "🍛", nama: "Majlis makan malam setiakawan komponen", kos: 2500, cd: 4, teks: "Hubungan gabungan naik banyak", k: (m) => ubahHub(1.5 * m) },
  { untuk: null, id: "turunPadang", ikon: "🚶", nama: "Turun padang bersama jentera semua parti", kos: 1500, cd: 2, teks: "Sokongan DM paling lemah & XP Pengundi", k: (m) => { _lemah(0.5 * m); xp("pengundi", 6); } },
  { untuk: null, id: "sidangMedia", ikon: "📰", nama: "Sidang media bersama gabungan", kos: 1000, cd: 2, teks: "Tular naik", k: (m) => _vir(1 * m) },
  { untuk: ["pengerusi", "timbalan", "naib"], id: "mesyKhas", ikon: "🤝", nama: "Mesyuarat damai komponen yang bertelagah", kos: 2000, cd: 6, teks: "Hubungan gabungan naik banyak & XP Rundingan", k: (m) => { ubahHub(2.5 * m); xp("rundingan", 10); } },
  { untuk: ["pengerusi", "timbalan"], id: "konvensyen", ikon: "🏟️", nama: "Konvensyen gabungan peringkat ini", kos: 12000, cd: 12, teks: "Pengaruh, sokongan & hubungan besar", k: (m) => { tambahPengaruh(1 * m); _sk(0.15 * m); ubahHub(2 * m); } },
  { untuk: ["pengerusi", "su", "penolongSU"], id: "auditGab", ikon: "🗂️", nama: "Kemas kini daftar petugas semua komponen", kos: 1500, cd: 6, teks: "Jentera (peluang) & XP Pentadbiran", k: (m) => { xp("pentadbiran", 10); return _jent(0.4); } },
  { untuk: ["su", "penolongSU"], id: "minitGab", ikon: "📝", nama: "Urus setia mesyuarat Majlis Presiden", kos: 500, cd: 2, teks: "Pengaruh & hubungan", k: (m) => { tambahPengaruh(0.25 * m); ubahHub(0.3 * m); } },
  { untuk: ["bendahari", "biroEkonomi"], id: "makanMalamDana", ikon: "🍽️", nama: "Majlis makan malam kutipan dana gabungan", kos: 4000, cd: 6, teks: "Tabung parti naik banyak", k: (m) => masukDana(Math.round(9000 * m), "makan malam dana gabungan", true) },
  { untuk: ["bendahari"], id: "auditKewangan", ikon: "🧮", nama: "Audit akaun gabungan", kos: 1000, cd: 8, teks: "Integriti & XP Kewangan", k: () => { _int(0.5); xp("kewangan", 10); } },
  { untuk: ["penerangan", "komunikasi"], id: "kempenDigital", ikon: "📱", nama: "Kempen digital bersama semua komponen", kos: 3500, cd: 4, teks: "Tular naik banyak", k: (m) => _vir(2.2 * m) },
  { untuk: ["penerangan", "komunikasi"], id: "risalah", ikon: "🗞️", nama: "Edar risalah & akhbar gabungan", kos: 2000, cd: 3, teks: "Sokongan semua DM", k: (m) => _sk(0.07 * m) },
  { untuk: ["pengarahPR", "penyelarasKerusi"], id: "bilikGerakanGab", ikon: "🏢", nama: "Buka bilik gerakan bersama gabungan", kos: 6000, cd: 8, teks: "Jentera +1 (peluang tinggi) & sokongan", k: (m) => { _sk(0.05 * m); return _jent(0.8); } },
  { untuk: ["pengarahPR", "pengarahStrategi"], id: "kajianKerusi", ikon: "📊", nama: "Kajian kerusi panas & pengundi atas pagar", kos: 4000, cd: 6, teks: "DM paling lemah naik banyak & XP Data", k: (m) => { _lemah(1 * m); xp("data", 10); } },
  { untuk: ["pengarahStrategi"], id: "bengkelManifesto", ikon: "📜", nama: "Bengkel manifesto bersama", kos: 3000, cd: 8, teks: "Sokongan semua kaum & XP Strategi", k: (m) => { _kaum({ melayu: 0.15 * m, cina: 0.15 * m, india: 0.15 * m, lain: 0.15 * m }); xp("strategi", 10); } },
  { untuk: ["ketuaPemuda"], id: "konvoiBelia", ikon: "🏍️", nama: "Konvoi motosikal & karnival belia gabungan", kos: 3000, cd: 4, teks: "Ahli baru & tular", k: (m) => { ahliBaru(Math.round(6 * m)); _vir(0.8 * m); } },
  { untuk: ["ketuaPemuda"], id: "futsal", ikon: "⚽", nama: "Kejohanan futsal piala gabungan", kos: 2000, cd: 4, teks: "Ahli baru belia & XP Belia", k: (m) => { ahliBaru(Math.round(4 * m)); xp("belia", 8); } },
  { untuk: ["ketuaWanita"], id: "bazarWanita", ikon: "🛍️", nama: "Bazar usahawan wanita gabungan", kos: 2500, cd: 4, teks: "Sokongan semua DM & XP Wanita", k: (m) => { _sk(0.08 * m); xp("wanita", 8); } },
  { untuk: ["ketuaWanita", "biroKebajikan"], id: "ziarahIbu", ikon: "💐", nama: "Ziarah ibu tunggal & warga emas", kos: 2000, cd: 3, teks: "Sokongan semua DM & XP Kebajikan", k: (m) => { _sk(0.07 * m); xp("kebajikan", 6); } },
  { untuk: ["biroUndang"], id: "klinikGuaman", ikon: "⚖️", nama: "Klinik guaman percuma rakyat", kos: 2000, cd: 4, teks: "Sokongan & integriti", k: (m) => { _sk(0.06 * m); _int(0.3); xp("undang", 8); } },
  { untuk: ["biroPerpaduan"], id: "rumahTerbukaGab", ikon: "🏮", nama: "Rumah terbuka perpaduan pelbagai kaum", kos: 3500, cd: 6, teks: "Sokongan Cina, India & lain-lain", k: (m) => _kaum({ cina: 0.25 * m, india: 0.25 * m, lain: 0.2 * m }) },
  { untuk: ["biroKebajikan"], id: "bantuanBanjir", ikon: "🛶", nama: "Misi bantuan bencana bersama", kos: 4000, cd: 6, teks: "Sokongan semua DM banyak", k: (m) => _sk(0.14 * m) },
  { untuk: ["penyelarasKerusi"], id: "selarasCalon", ikon: "🧭", nama: "Selaras jentera antara komponen di kerusi", kos: 1500, cd: 3, teks: "Hubungan & sokongan DM lemah", k: (m) => { ubahHub(0.6 * m); _lemah(0.4 * m); } },
  { untuk: ["ajk"], id: "programAJK", ikon: "🎪", nama: "Program santai bersama AJK komponen", kos: 800, cd: 2, teks: "Hubungan gabungan", k: (m) => ubahHub(0.5 * m) },
];
function jawGabSaya() {
  const L = [];
  PERINGKAT_GAB.forEach((lv) => {
    if (S.gabKerusi?.[lv]?.pemain) L.push({ lv, jaw: "pengerusi", nama: `Pengerusi ${gab()} ${namaPeringkat(lv)}` });
    const r = jwtGab()[lv]; if (r) L.push({ lv, jaw: r.jaw, nama: r.nama });
  });
  return L;
}
const aktGabUntuk = (jaw) => AKTIVITI_GAB.filter((a) => !a.untuk || a.untuk.includes(jaw));
function jalanAktivitiG(lv, aid) {
  const r = jawGabSaya().find((x) => x.lv === lv), a = AKTIVITI_GAB.find((x) => x.id === aid); if (!r || !a) return;
  const cd = `ag_${lv}_${aid}`;
  if (sejukLagi(cd, a.cd)) return render();
  if (!bayar(Math.round(a.kos * SKALA_GAB[lv]), $(`#ag-src-${lv}`)?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const m = FAKTOR_LV[lv] * naik("rundingan", 0.05);
  const nota = (typeof (_n = a.k(m)) === "string" ? _n : "");
  xp("rangkaian", 5); tambahPengaruh(0.1 * FAKTOR_LV[lv]);
  log(`${a.ikon} ${a.nama} (${r.nama}) berjaya: ${a.teks}.${nota}`, "baik");
  simpan(); render();
}
function kadAktivitiGab() {
  const L = jawGabSaya(); if (!L.length) return "";
  return `<section class="kad"><h3>🎪 Aktiviti & Program Gabungan ${esc(gab())}</h3><p class="kecil">Setiap jawatan gabungan ada program sendiri (${AKTIVITI_GAB.length} aktiviti keseluruhan). Kos & kesan lebih besar di peringkat lebih tinggi.</p>`
    + L.map((r) => `<h4>${esc(r.nama)}</h4><div class="baris">Dana: ${pilihSumber("ag-src-" + r.lv)}</div><div class="dana-grid">${aktGabUntuk(r.jaw).map((x) => `<button onclick="jalanAktivitiG('${r.lv}','${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd(`ag_${r.lv}_${x.id}`, x.cd)}<br><span class="kecil">${RM(Math.round(x.kos * SKALA_GAB[r.lv]))} · ${esc(x.teks)}</span></button>`).join("")}</div>`).join("")
    + `</section>`;
}
{ const _kjg = kadJawatanGab; kadJawatanGab = function () { return _kjg.apply(this, arguments) + kadAktivitiGab(); }; }

// ---------- 2. Agenda mesyuarat tambahan ----------
AGENDA_PARTI.push(
  { t: "Program Ramadan & bubur lambuk tahun ini", p: [
    { t: "Agih bubur lambuk di semua cawangan", kos: 2000, kesan: { kaum: { melayu: 1 }, pengaruh: 1 } },
    { t: "Iftar perdana bersama asnaf & warga emas", kos: 3000, kesan: { kaum: { melayu: 1.2, india: 0.3, cina: 0.3 }, pengaruh: 1.5 } },
    { t: "Biar setiap cawangan urus sendiri", kesan: { jentera: -1 } }] },
  { t: "Aduan ahli: AJK jarang turun ke cawangan", p: [
    { t: "Wajibkan jadual turun padang bulanan", kesan: { jentera: 1, pengaruh: 0.5 } },
    { t: "Tegur secara tertutup", kesan: { pengaruh: 0.5 } },
    { t: "Abaikan, semua orang sibuk", kesan: { ahli: -10, pengaruh: -1 } }] },
  { t: "Cadangan buka pusat khidmat masyarakat baharu", p: [
    { t: "Sewa premis di pekan utama", kos: 5000, kesan: { kaum: { melayu: 0.8, cina: 0.8, india: 0.8 }, pengaruh: 2 } },
    { t: "Gunakan rumah ahli sebagai pusat sementara", kesan: { pengaruh: 0.5, jentera: 1 } },
    { t: "Tangguh sehingga tabung kukuh", kesan: { tabung: 1000 } }] },
  { t: "Ahli muda mahu lebih ruang dalam kepimpinan", p: [
    { t: "Lantik lebih ramai belia dalam AJK", kesan: { ahli: 25, pengaruh: 1, jentera: 1 } },
    { t: "Tubuh jawatankuasa khas belia", kos: 1000, kesan: { ahli: 15, viral: 1 } },
    { t: "Kekalkan barisan berpengalaman", kesan: { ahli: -10, pengaruh: 0.5 } }] },
  { t: "Penyokong parti lawan mahu menyertai parti", p: [
    { t: "Sambut dengan majlis penyerahan borang", kos: 1500, kesan: { ahli: 40, viral: 2 } },
    { t: "Terima secara senyap", kesan: { ahli: 20 } },
    { t: "Tolak, bimbang jadi duri dalam daging", kesan: { pengaruh: 0.5 } }] },
  { t: "Rancangan menghadapi musim banjir", p: [
    { t: "Sediakan bot, pusat pengumpulan bantuan & sukarelawan", kos: 4000, kesan: { kaum: { melayu: 1, cina: 1, india: 1 }, jentera: 1 } },
    { t: "Bekerjasama dengan agensi kerajaan", kesan: { pengaruh: 1 } },
    { t: "Tunggu bila banjir berlaku", kesan: { pengaruh: -1 } }] },
  { t: "Fitnah terhadap pimpinan tersebar di media sosial", p: [
    { t: "Buat laporan polis & kenyataan rasmi", kos: 500, kesan: { viral: 2, integ: 1 } },
    { t: "Balas dengan video penjelasan", kos: 1000, kesan: { viral: 3 } },
    { t: "Diamkan, nanti reda sendiri", kesan: { viral: -2 } }] },
  { t: "Tuntutan elaun petugas jentera", p: [
    { t: "Beri elaun saguhati daripada tabung", kesan: { tabung: -3000, jentera: 1, pengaruh: 1 } },
    { t: "Beri sijil penghargaan sahaja", kesan: { jentera: -1 } },
    { t: "Sumbang duit sendiri", kos: 3000, kesan: { jentera: 1, pengaruh: 2.5 } }] },
  { t: "Kempen pendaftaran pemilih baharu (Undi18)", p: [
    { t: "Buka kaunter di sekolah, kolej & pasar malam", kos: 2000, kesan: { ahli: 20, kaum: { melayu: 0.5, cina: 0.5, india: 0.5 } } },
    { t: "Kempen dalam talian sahaja", kesan: { viral: 1.5 } },
    { t: "Bukan keutamaan sekarang", kesan: { pengaruh: -0.5 } }] },
  { t: "Konflik dua cawangan berebut kawasan operasi", p: [
    { t: "Pengerusi masuk campur dan damaikan", kesan: { pengaruh: 1.5, jentera: 1 } },
    { t: "Gabungkan kedua-dua cawangan", kesan: { ahli: -15, jentera: 1 } },
    { t: "Biarkan mereka selesai sendiri", kesan: { jentera: -1, ahli: -10 } }] },
  { t: "Program tarbiah / kursus kader parti", p: [
    { t: "Adakan kem kader 3 hari 2 malam", kos: 3000, kesan: { jentera: 1, pengaruh: 1.5, integ: 1 } },
    { t: "Usrah / sesi ringkas mingguan", kos: 500, kesan: { pengaruh: 0.5, integ: 0.5 } },
    { t: "Tangguh ke tahun depan", kesan: {} }] },
  { t: "Penaja korporat tawar sumbangan besar", p: [
    { t: "Terima dengan syarat telus & direkod", kesan: { tabung: 8000, integ: -1 } },
    { t: "Tolak, bimbang konflik kepentingan", kesan: { integ: 2, pengaruh: 0.5 } },
    { t: "Terima secara tunai tanpa resit", kesan: { tabung: 12000, integ: -5 } }] },
  { t: "Persediaan menghadapi pilihan raya", p: [
    { t: "Latih PACA & PAU untuk setiap DM", kos: 3000, kesan: { jentera: 1, pengaruh: 1 } },
    { t: "Semak daftar pemilih rumah ke rumah", kos: 1500, kesan: { kaum: { melayu: 0.5, cina: 0.5, india: 0.5 }, jentera: 1 } },
    { t: "Tumpu kepada ceramah besar", kos: 2000, kesan: { viral: 2 } }] },
  { t: "Ahli parti didakwa terlibat rasuah kecil", p: [
    { t: "Gantung keahlian sementara siasatan", kesan: { integ: 3, ahli: -5 } },
    { t: "Pertahan ahli, tuduhan bermotif politik", kesan: { integ: -3, pengaruh: 1 } },
    { t: "Serah kepada lembaga disiplin pusat", kesan: { integ: 1.5 } }] },
  { t: "Cadangan program sambutan Hari Kebangsaan", p: [
    { t: "Konvoi Merdeka & pertandingan hias kenderaan", kos: 2000, kesan: { kaum: { melayu: 0.6, cina: 0.6, india: 0.6 }, viral: 1 } },
    { t: "Majlis bacaan doa & pidato kemerdekaan", kos: 800, kesan: { pengaruh: 1 } },
    { t: "Tiada program khusus", kesan: {} }] },
);
AGENDA_GAB.push(
  { t: "Logo & simbol bertanding dalam pilihan raya", p: [
    { t: "Gunakan logo gabungan di semua kerusi", kesan: { pengaruh: 0.5 }, hub: 4 },
    { t: "Biar setiap parti guna logo sendiri", kesan: { pengaruh: 1 }, hub: -3 },
    { t: "Logo gabungan kecuali kerusi tradisi parti", kesan: { pengaruh: 0.8 }, hub: 1, skill: "rundingan" }] },
  { t: "Pertindihan kerusi dengan komponen lain", p: [
    { t: "Ugut bertanding juga jika tidak diberi", kesan: { pengaruh: 1.5 }, hub: -7 },
    { t: "Serah kepada Majlis Presiden putuskan", kesan: { pengaruh: 0.3 }, hub: 3 },
    { t: "Tukar dengan kerusi lain (swap)", kesan: { pengaruh: 0.8 }, hub: 2, skill: "rundingan" }] },
  { t: "Kenyataan pemimpin komponen menyinggung parti kita", p: [
    { t: "Tuntut permohonan maaf terbuka", kesan: { pengaruh: 1.5, viral: 1 }, hub: -5 },
    { t: "Selesai secara tertutup", kesan: { pengaruh: 0.3 }, hub: 3 },
    { t: "Balas di media sosial", kesan: { viral: 2 }, hub: -6 }] },
  { t: "Dana bersama gabungan untuk pilihan raya", p: [
    { t: "Sumbang ikut kekuatan kerusi", kesan: { tabung: -3000 }, hub: 4 },
    { t: "Minta parti terbesar tanggung lebih", kesan: { tabung: 1000 }, hub: -3 },
    { t: "Tubuh jawatankuasa kutipan dana bersama", kesan: { tabung: 1500, pengaruh: 0.5 }, hub: 2, skill: "kewangan" }] },
  { t: "Jentera bersama di kerusi komponen lain", p: [
    { t: "Hantar jentera penuh membantu rakan", kesan: { jentera: -1 }, hub: 6 },
    { t: "Hantar sebahagian sahaja", kesan: {}, hub: 2 },
    { t: "Tumpu kerusi parti sendiri", kesan: { jentera: 1 }, hub: -5 }] },
  { t: "Kerjasama dengan parti di luar gabungan", p: [
    { t: "Buka rundingan tidak rasmi", kesan: { pengaruh: 1 }, hub: -2, skill: "rundingan" },
    { t: "Tolak, setia kepada gabungan", kesan: { integ: 1 }, hub: 4 },
    { t: "Bincang dalam Majlis Presiden dahulu", kesan: { pengaruh: 0.5 }, hub: 2 }] },
  { t: "Disiplin ahli komponen yang melompat parti", p: [
    { t: "Sokong undang-undang anti lompat parti yang ketat", kesan: { integ: 1.5 }, hub: 3 },
    { t: "Terima mereka jika menyertai parti kita", kesan: { ahli: 20 }, hub: -6 },
    { t: "Biar setiap parti tentukan", kesan: {}, hub: 0 }] },
  { t: "Program jelajah gabungan seluruh negara", p: [
    { t: "Sertai dengan penuh tenaga", kos: 3000, kesan: { pengaruh: 1.5, viral: 1.5 }, hub: 4 },
    { t: "Hantar wakil sahaja", kesan: { pengaruh: 0.3 }, hub: 0 },
    { t: "Adakan jelajah parti sendiri", kesan: { viral: 1 }, hub: -4 }] },
  { t: "Isu kaum & agama yang sensitif dibangkitkan komponen", p: [
    { t: "Pertahankan pendirian parti dengan tegas", kesan: { pengaruh: 1.5, kaum: { melayu: 0.4 } }, hub: -5 },
    { t: "Cari titik tengah demi perpaduan", kesan: { kaum: { cina: 0.3, india: 0.3 } }, hub: 4, skill: "rundingan" },
    { t: "Tidak mengulas", kesan: {}, hub: 0 }] },
  { t: "Pembahagian jawatan dalam kerajaan jika menang", p: [
    { t: "Tuntut jawatan kanan untuk parti kita", kesan: { pengaruh: 2 }, hub: -6 },
    { t: "Ikut formula kerusi dimenangi", kesan: { pengaruh: 0.5 }, hub: 4 },
    { t: "Biar Pengerusi gabungan putuskan", kesan: {}, hub: 2 }] },
);

// ---------- 3. Muktamar / Perhimpunan Agung Pusat ----------
function namaMuktamar() {
  const p = parti()?.id || "Parti";
  return adaPAS() ? `Muktamar Tahunan ${p}` : templat() === TEMPLAT.UMNO ? `Perhimpunan Agung ${p}` : `Perhimpunan Agung Tahunan ${p}`;
}
function mukt() {
  S.mukt ??= { w: (S.agm || S.minggu + 8) + 8, ke: 1, pilih: null, lobi: 0, usul: null };
  return S.mukt;
}
function perwakilanMukt() {
  return !!(S.presiden || S.pjPusat || S.pjNegeri || ketuaNegeri() || S.lantik?.pusat || S.lantik?.negeri || S.pj || S.lantik?.kawasan || S.adun || S.jl?.syura);
}
const PERBAHASAN = [
  { id: "sokong", ikon: "👏", nama: "Sokong ucapan dasar Presiden", teks: "Pengaruh naik, selamat", kos: 0, pel: () => 95, ok: { pengaruh: 1.5 }, gagal: {} },
  { id: "bahas", ikon: "🎤", nama: "Berbahas mewakili negeri: isu rakyat di kawasan", teks: "Pengaruh & sokongan besar jika ucapan memukau (kemahiran Pidato)", kos: 0, pel: () => clamp(35 + lvl("pidato") * 6 + lvl("debat") * 2 + S.pengaruh * 0.2, 10, 95), ok: { pengaruh: 4, viral: 3, kaum: { melayu: 0.6, cina: 0.6, india: 0.6 } }, gagal: { pengaruh: -1 } },
  { id: "kritik", ikon: "⚡", nama: "Kritik pimpinan secara terbuka", teks: "Tular besar, tetapi berisiko dikenakan tindakan disiplin", kos: 0, pel: () => clamp(25 + lvl("pidato") * 4 + S.pengaruh * 0.3, 5, 80), ok: { pengaruh: 5, viral: 5 }, gagal: { pengaruh: -6, integ: -1 } },
  { id: "lobi", ikon: "🤝", nama: "Lobi perwakilan di luar dewan (makan malam)", teks: "Rangkaian & pengaruh, menyokong usul anda", kos: 5000, pel: () => 90, ok: { pengaruh: 2.5 }, gagal: {} },
  { id: "pameran", ikon: "🎪", nama: "Buka gerai pameran & jualan negeri", teks: "Tabung & ahli baru", kos: 3000, pel: () => 90, ok: { tabung: 6000, ahli: 20 }, gagal: {} },
];
const TEMA_DASAR = [
  { t: "Ekonomi rakyat & kos sara hidup", k: { kaum: { melayu: 1, cina: 1, india: 1 }, pengaruh: 2 } },
  { t: "Perjuangan agama, bangsa & tanah air", k: { kaum: { melayu: 2 }, pengaruh: 2 } },
  { t: "Perpaduan & Malaysia untuk semua", k: { kaum: { cina: 1.5, india: 1.5, lain: 1 }, pengaruh: 1.5 } },
  { t: "Integriti & reformasi institusi", k: { integ: 3, pengaruh: 1.5 } },
  { t: "Persediaan menang pilihan raya", k: { jentera: 1, pengaruh: 2 } },
];
function pilihMukt(id) {
  const M = mukt(); if (S.minggu < M.w - 4 || M.pilih) return;
  if (!perwakilanMukt() && id !== "sokong" && id !== "pameran") return toast("Hanya perwakilan boleh berbahas.");
  const P = PERBAHASAN.find((x) => x.id === id); if (P.kos && !bayar(P.kos, "sendiri")) return render();
  M.pilih = id; log(`🏛️ Persediaan ${namaMuktamar()}: anda memilih "${P.nama}".`); simpan(); render();
}
function temaMukt(i) { const M = mukt(); M.tema = i; log(`🏛️ Tema ucapan dasar Presiden di ${namaMuktamar()}: "${TEMA_DASAR[i].t}".`); simpan(); render(); }
function lobiMukt() {
  const M = mukt(); if (!M.usul) return;
  if (M.lobi >= 3) return toast("Lobi maksimum.");
  if (!bayar(3000, "sendiri")) return render();
  M.lobi++; xp("rangkaian", 6); log(`🤝 Melobi perwakilan negeri menyokong usul anda di ${namaMuktamar()} (${M.lobi}/3).`); simpan(); render();
}
function bawaUsulMukt(i) { const M = mukt(); M.usul = { i }; log(`📜 Usul dibawa ke ${namaMuktamar()}: ${isi(USUL[i].t)}.`); simpan(); render(); }
function jalankanMuktamar() {
  const M = mukt(), n = namaMuktamar();
  let html = `<p>🏛️ <b>${esc(n)} kali ke-${M.ke}</b> bersidang selama 3 hari di ibu negara dengan ribuan perwakilan.</p>`;
  const tema = TEMA_DASAR[M.tema ?? rint(0, TEMA_DASAR.length - 1)];
  html += `<p>🎙️ Ucapan dasar ${S.presiden ? "<b>anda</b> sebagai Presiden" : "Presiden"}: <i>"${esc(tema.t)}"</i></p>`;
  terapKesan(tema.k, S.presiden ? 1.5 : 0.5);
  const hadir = perwakilanMukt();
  if (hadir || M.pilih) {
    const P = PERBAHASAN.find((x) => x.id === (M.pilih || "sokong")), pel = P.pel();
    if (Math.random() * 100 < pel) { terapKesan(P.ok); html += `<p>✅ ${P.ikon} ${esc(P.nama)}: berjaya (${Math.round(pel)}%). <span class="kecil">${esc(teksKesan(P.ok))}</span></p>`; }
    else { terapKesan(P.gagal); html += `<p>❌ ${P.ikon} ${esc(P.nama)}: kurang berjaya (${Math.round(pel)}%). <span class="kecil">${esc(teksKesan(P.gagal))}</span></p>`; }
    xp("pidato", 8); xp("rangkaian", 8);
  } else html += `<p class="kecil">Anda hadir sebagai pemerhati.</p>`;
  if (M.usul) {
    const u = USUL[M.usul.i], pel = clamp(45 + S.pengaruh * 0.4 + lvl("pidato") * 3 + M.lobi * 8 + (M.pilih === "lobi" ? 10 : 0) - u.susah, 5, 95);
    if (Math.random() * 100 < pel) { terapKesan(u.kesan, 1.5); tambahPengaruh(2); html += `<p>✅ Usul anda <b>"${esc(isi(u.t))}"</b> diluluskan Muktamar dan menjadi dasar parti! (${Math.round(pel)}%)</p>`; log(`✅ ${n} meluluskan usul anda: ${isi(u.t)}.`, "baik penting"); }
    else { tambahPengaruh(-1); html += `<p>❌ Usul anda <b>"${esc(isi(u.t))}"</b> tidak diluluskan. (${Math.round(pel)}%)</p>`; }
  }
  const lain = [0, 1, 2].map(() => USUL[rint(0, USUL.length - 1)]);
  html += `<p class="kecil">Usul lain yang diluluskan: ${lain.map((u) => esc(isi(u.t))).join("; ")}.</p>`;
  lain.forEach((u) => terapKesan(u.kesan, 0.2));
  if (S.pemilihan && Math.abs(S.pemilihan - S.minggu) <= 1) html += `<p class="kecil">Pemilihan parti peringkat Pusat diadakan serentak.</p>`;
  log(`🏛️ ${n} kali ke-${M.ke} selesai. Tema: "${tema.t}".`, "penting");
  S.mukt = { w: M.w + 52, ke: M.ke + 1, pilih: null, lobi: 0, usul: null };
  modal("🏛️ " + n, html);
}
function muktMingguan() {
  if (!adaParti()) return;
  const M = mukt();
  if (S.minggu === M.w - 4) log(`🏛️ ${namaMuktamar()} dalam 4 minggu (${tarikh(M.w).teks}). Sediakan perbahasan & usul dalam menu Politik → Mesyuarat.`, "penting");
  if (S.minggu >= M.w) jalankanMuktamar();
}
function kadMuktamar() {
  if (!adaParti()) return "";
  const M = mukt(), buka = S.minggu >= M.w - 4, wakil = perwakilanMukt();
  let h = `<section class="kad"><h3>🏛️ ${esc(namaMuktamar())} · peringkat Pusat (setiap tahun)</h3><p class="kecil">Kali ke-${M.ke} · Tarikh: <b>${tarikh(M.w).teks}</b> (${M.w - S.minggu} minggu). Perhimpunan perwakilan seluruh negara: ucapan dasar Presiden, perbahasan usul, dan usul kawasan yang diluluskan dibawa ke sini. ${wakil ? "✅ Anda <b>perwakilan</b>." : "Anda bukan perwakilan (hadir sebagai pemerhati). Pegang jawatan kawasan/negeri/pusat atau jadi wakil rakyat untuk menjadi perwakilan."}</p>`;
  if (!buka) return h + `<p class="kecil">Persediaan dibuka 4 minggu sebelum Muktamar.</p></section>`;
  if (S.presiden) h += `<p><b>Tema ucapan dasar anda:</b></p><div class="baris">${TEMA_DASAR.map((t, i) => `<button class="${M.tema === i ? "" : "kedua"}" onclick="temaMukt(${i})">${esc(t.t)}</button>`).join("")}</div>`;
  if (!M.pilih) h += `<p><b>Peranan anda di Muktamar:</b></p><div class="dana-grid">${PERBAHASAN.filter((P) => wakil || P.id === "sokong" || P.id === "pameran").map((P) => `<button onclick="pilihMukt('${P.id}')">${P.ikon} ${esc(P.nama)}<br><span class="kecil">${P.kos ? RM(P.kos) + " · " : ""}peluang ~${Math.round(P.pel())}% · ${esc(P.teks)}</span></button>`).join("")}</div>`;
  else h += `<p class="hijau">✅ Peranan dipilih: ${esc(PERBAHASAN.find((x) => x.id === M.pilih).nama)}</p>`;
  if (wakil) {
    if (!M.usul) h += `<p><b>Bawa usul ke Muktamar</b> (pilihan):</p><select id="mukt-usul">${USUL.map((u, i) => `<option value="${i}">${esc(isi(u.t))}</option>`).join("")}</select> <button class="kedua" onclick="bawaUsulMukt(+$('#mukt-usul').value)">📜 Bawa usul</button>`;
    else h += `<p>📜 Usul anda: <b>${esc(isi(USUL[M.usul.i].t))}</b> <button class="kedua" onclick="lobiMukt()">🤝 Lobi perwakilan (RM3,000) · ${M.lobi}/3</button></p>`;
  }
  return h + `</section>`;
}
// ---------- Cangkuk ----------
{
  const _ka = kadAGM; kadAGM = function () { return _ka.apply(this, arguments) + kadMuktamar(); };
  const _tm = tambahanMingguan; tambahanMingguan = function () { _tm.apply(this, arguments); muktMingguan(); };
  const _pp = perkaraPenting;
  perkaraPenting = function perkaraPenting__gabkembang() {
    const L = _pp.apply(this, arguments);
    if (adaParti() && S.mukt && S.minggu >= S.mukt.w - 4 && !S.mukt.pilih && S.mukt.tiada !== S.mukt.w) L.push({ t: `🏛️ ${namaMuktamar()} (${tarikh(S.mukt.w).teks}): pilih peranan anda`, go: `TAB='parti';SUBTAB['parti']='mesyuarat';` });
    return L;
  };
}
