// ============================================================
// JAWATAN LAIN: (1) Jawatankuasa gabungan selain Pengerusi,
// (2) jawatan portfolio parti: Lajnah/Biro, Jabatan, Cawangan,
// Dewan (sayap), Majlis Syura Ulamak / Majlis Penasihat dan
// jawatan khas. Semua penyandang lain ialah watak rekaan.
// ============================================================

const PERINGKAT_J = ["kawasan", "negeri", "pusat"];
const FAKTOR_LV = { cawangan: 0.5, kawasan: 1, negeri: 1.5, pusat: 2 };
const adaPAS = () => templat() === TEMPLAT.PAS;
const kataLajnah = () => (adaPAS() ? "Lajnah" : "Biro");
function namaPeringkat(lv) {
  const unit = templat()?.unit || "Bahagian";
  return lv === "pusat" ? "Pusat" : lv === "negeri" ? `Negeri ${S.kerusi.nnama}` : lv === "kawasan" ? `${unit} ${S.kerusi.pnama}` : `Cawangan ${namaCawangan()}`;
}
function namaCawangan() { S.jl ??= {}; if (S.jl.dm == null || !DM[S.jl.dm]) S.jl.dm = 0; return DM[S.jl.dm]?.nama || S.kerusi.dnama || "Kampung"; }

// ---------- 1. Jawatankuasa Gabungan ----------
const JAWATAN_GAB = [
  { id: "timbalan", nama: "Timbalan Pengerusi", f: 0.7, sukar: 35, teks: "Hubungan gabungan +0.25 & pengaruh +0.08 seminggu", k: () => { ubahHub(0.25); tambahPengaruh(0.08); } },
  { id: "naib", nama: "Naib Pengerusi", f: 0.55, sukar: 25, teks: "Hubungan gabungan +0.2 seminggu", k: () => ubahHub(0.2) },
  { id: "su", nama: "Setiausaha", namaPusat: "Setiausaha Agung", f: 0.6, sukar: 30, teks: "Hubungan +0.15 & +3 XP Pentadbiran seminggu; boleh mengemukakan usul gabungan (Pusat)", k: () => { ubahHub(0.15); xp("pentadbiran", 3); } },
  { id: "bendahari", nama: "Bendahari", namaPusat: "Bendahari Agung", f: 0.5, sukar: 25, teks: "Tabung parti +RM1,500 seminggu (kongsi dana gabungan)", k: (m) => masukDana(Math.round(1500 * m), "agihan dana gabungan", true) },
  { id: "penerangan", nama: "Ketua Penerangan", f: 0.45, sukar: 20, teks: "Tular +0.2 & +3 XP Media seminggu", k: () => { S.viral = clamp(S.viral + 0.2, -50, 50); xp("media", 3); } },
  { id: "pengarahPR", nama: "Pengarah Pilihan Raya", f: 0.5, sukar: 25, teks: "Sokongan semua DM +0.02 & +3 XP Strategi seminggu", k: () => { kesanSemua(0.02); xp("strategi", 3); } },
  { id: "ajk", nama: "AJK", namaPusat: "Ahli Majlis Tertinggi", f: 0.3, sukar: 5, teks: "Hubungan gabungan +0.08 seminggu", k: () => ubahHub(0.08) },
];
const KOS_LOBI_GAB = { kawasan: 1500, negeri: 3000, pusat: 6000 };
const infoJG = (id) => JAWATAN_GAB.find((j) => j.id === id);
function namaJG(lv, id) {
  const J = infoJG(id), g = gab();
  const n = lv === "pusat" ? J.namaPusat || J.nama : J.nama;
  return `${n} ${g}${lv === "pusat" ? "" : lv === "negeri" ? ` Negeri ${S.kerusi.nnama}` : ` Kawasan ${S.kerusi.pnama}`}`;
}
function jwtGab() {
  S.jwtGab ??= {};
  Object.keys(S.jwtGab).forEach((lv) => {
    const r = S.jwtGab[lv];
    if (!r || r.gab !== gab() || r.penggal !== S.pemilihan || r.parti !== S.parti || komponenGab().length < 2 || S.gabKerusi?.[lv]?.pemain) {
      if (r) log(`🤝 Jawatan ${r.nama} tamat (${r.gab !== gab() || r.parti !== S.parti ? "bertukar gabungan/parti" : r.penggal !== S.pemilihan ? "penggal baharu" : "anda kini Pengerusi"}).`);
      delete S.jwtGab[lv];
    }
  });
  return S.jwtGab;
}
function elaunJG(lv, id) { return Math.round(ELAUN_GABUNGAN[lv] * infoJG(id).f); }
function bonusKanan() {
  return (S.presiden ? 30 : 0) + (S.pjPusat ? 15 : 0) + (S.pjNegeri || ketuaNegeri() ? 10 : 0) + (S.pj ? 8 : 0)
    + (S.lantik.pusat || S.lantik.negeri || S.lantik.kawasan ? 6 : 0) + (S.adun ? (mp() ? 10 : 8) : 0);
}
function peluangJG(lv, id) {
  const pen = { kawasan: 0, negeri: 10, pusat: 20 }[lv];
  return clamp(30 - infoJG(id).sukar - pen + S.pengaruh * 0.4 + lvl("rangkaian") * 2 + lvl("rundingan") * 2 + kuasaPct(S.parti) * 0.3 + (hubGab() - 50) * 0.3 + bonusKanan(), 5, 90);
}
// Siapa memegang jawatan (parti) - ikut kekuatan, ditetapkan sepenggal
function pemegangJG(lv, id) {
  const k = kekuatanGab(lv); if (!k.length) return "-";
  const n = JAWATAN_GAB.findIndex((j) => j.id === id);
  let h = 0; for (const c of `${lv}${id}${S.pemilihan}${gab()}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return k[(n + (h % 2)) % k.length].id;
}
function lobiJG(lv) {
  const id = $(`#jg-${lv}`)?.value; if (!id) return;
  if (jwtGab()[lv]) return toast("Anda sudah memegang satu jawatan gabungan di peringkat ini.");
  if (S.gabKerusi?.[lv]?.pemain) return toast("Anda Pengerusi di peringkat ini.");
  if (sejukLagi("jg_" + lv, 4)) return;
  if (!bayar(KOS_LOBI_GAB[lv], "sendiri")) { delete S.cd["jg_" + lv]; return render(); }
  xp("rundingan", 6); xp("rangkaian", 4);
  if (Math.random() * 100 < peluangJG(lv, id)) {
    S.jwtGab[lv] = { jaw: id, penggal: S.pemilihan, gab: gab(), parti: S.parti, nama: namaJG(lv, id) };
    tambahPengaruh(2); ubahHub(2);
    log(`🤝 Parti komponen ${gab()} bersetuju melantik anda sebagai ${namaJG(lv, id)}! Elaun ${RM(elaunJG(lv, id))} seminggu.`, "baik penting");
    modal("🤝 Jawatan Gabungan", `<p>Majlis ${esc(gab())} ${esc(namaPeringkat(lv))} bersetuju melantik anda sebagai <b>${esc(namaJG(lv, id))}</b>.</p><p>Elaun ${RM(elaunJG(lv, id))} seminggu. Kesan: ${esc(infoJG(id).teks)}.</p>`);
  } else {
    ubahHub(-1);
    log(`❌ Komponen ${gab()} memilih wakil ${pemegangJG(lv, id)} sebagai ${namaJG(lv, id)}.`, "buruk");
    toast("Lobi tidak berjaya. Cuba lagi dalam 4 minggu.");
  }
  simpan(); render();
}
function letakJG(lv) {
  const r = jwtGab()[lv]; if (!r) return;
  delete S.jwtGab[lv]; ubahHub(-1);
  log(`Anda meletak jawatan ${r.nama}.`); simpan(); render();
}
function jgSaya() { return Object.entries(jwtGab()).map(([lv, r]) => ({ lv, ...r })); }
function kadJawatanGab() {
  if (komponenGab().length < 2) return "";
  const J = jwtGab();
  let h = `<section class="kad"><h3>🏛️ Jawatankuasa ${esc(gab())}</h3><p class="kecil">Selain Pengerusi, gabungan ada Timbalan, Naib, Setiausaha (Setiausaha Agung di Pusat), Bendahari, Ketua Penerangan, Pengarah Pilihan Raya dan AJK. Jawatan diagih antara parti komponen ikut kekuatan; anda boleh melobi satu jawatan bagi setiap peringkat (sepenggal). Peluang naik dengan pengaruh, Rangkaian, Rundingan, kekuatan ${esc(parti().id)} dan hubungan gabungan.</p>`;
  PERINGKAT_GAB.forEach((lv) => {
    const r = J[lv];
    h += `<h4>${esc(namaPeringkat(lv))}</h4><table class="jadual"><tr><th>Jawatan</th><th>Penyandang</th><th>Elaun/mgg</th></tr>`;
    h += `<tr><td>Pengerusi</td><td>${S.gabKerusi?.[lv]?.pemain ? "<b>Anda</b>" : esc(S.gabKerusi?.[lv]?.parti || kekuatanGab(lv)[0]?.id || "-")}</td><td>${RM(ELAUN_GABUNGAN[lv])}</td></tr>`;
    JAWATAN_GAB.forEach((j) => {
      const saya = r?.jaw === j.id;
      h += `<tr><td>${esc(lv === "pusat" ? j.namaPusat || j.nama : j.nama)}</td><td>${saya ? "<b>Anda</b>" : `Wakil ${esc(pemegangJG(lv, j.id))}`}</td><td>${RM(elaunJG(lv, j.id))}</td></tr>`;
    });
    h += `</table>`;
    if (r) h += `<p class="hijau">✅ Anda ${esc(r.nama)} · ${esc(infoJG(r.jaw).teks)} <button class="kedua" onclick="letakJG('${lv}')">Letak jawatan</button></p>`;
    else if (!S.gabKerusi?.[lv]?.pemain) h += `<div class="baris"><select id="jg-${lv}">${JAWATAN_GAB.map((j) => `<option value="${j.id}">${esc(lv === "pusat" ? j.namaPusat || j.nama : j.nama)} (peluang ${peluangJG(lv, j.id).toFixed(0)}%)</option>`).join("")}</select><button onclick="lobiJG('${lv}')">🤝 Lobi jawatan (${RM(KOS_LOBI_GAB[lv])})${labelCd("jg_" + lv, 4)}</button></div>`;
  });
  return h + `</section>`;
}

// ---------- 2. Lajnah / Biro & Jabatan ----------
// kat menentukan kesan mingguan; skill = kemahiran yang mendapat XP
const KAT_LAJNAH = {
  politik: { nama: "Politik & Pilihan Raya", teks: "sokongan semua DM naik", k: (m) => kesanSemua(0.02 * m) },
  tarbiyah: { nama: "Tarbiyah & Latihan", teks: "ahli baru & jentera sekali-sekala", k: (m) => { ahliBaru(Math.round(1 * m)); if (S.jentera < 10 && Math.random() < 0.03 * m) S.jentera++; } },
  media: { nama: "Penerangan & Media", teks: "tular naik", k: (m) => (S.viral = clamp(S.viral + 0.15 * m, -50, 50)) },
  dakwah: { nama: "Dakwah & Kebajikan", teks: "sokongan Melayu & semua DM naik", k: (m) => { kesanKaum(null, { melayu: 0.015 * m, cina: 0, india: 0, lain: 0 }); kesanSemua(0.01 * m); } },
  ekonomi: { nama: "Ekonomi & Kewangan", teks: "tabung parti bertambah", k: (m) => masukDana(Math.round(800 * m), "hasil lajnah ekonomi", true) },
  undang: { nama: "Undang-undang & Integriti", teks: "risiko SPRM turun, integriti naik", k: (m) => { S.sprm = Math.max(0, S.sprm - 0.05 * m); S.integ = clamp(S.integ + 0.02 * m, 0, 100); } },
  hubungan: { nama: "Hubungan & Perpaduan", teks: "sokongan bukan Melayu & hubungan gabungan naik", k: (m) => { kesanKaum(null, { melayu: 0, cina: 0.015 * m, india: 0.015 * m, lain: 0.015 * m }); ubahHub(0.05 * m); } },
  kesihatan: { nama: "Kesihatan & Alam Sekitar", teks: "sokongan semua DM naik", k: (m) => kesanSemua(0.015 * m) },
  budaya: { nama: "Kebudayaan, Belia & Sukan", teks: "ahli baru setiap minggu", k: (m) => ahliBaru(Math.round(2 * m)) },
  jabatan: { nama: "Jabatan Pentadbiran & Teknologi", teks: "pengaruh naik", k: (m) => tambahPengaruh(0.05 * m) },
};
const LAJNAH = [
  { id: "pr", kat: "politik", nama: "Pilihan Raya", skill: ["strategi", "pengundi"] },
  { id: "politik", kat: "politik", nama: "Politik & Strategi", skill: ["strategi", "risikan"] },
  { id: "pemilih", kat: "politik", nama: "Daftar Pemilih", skill: ["pengundi", "data"] },
  { id: "risikan", kat: "politik", nama: "Keselamatan & Risikan", skill: ["risikan", "keselamatan"] },
  { id: "tarbiyah", kat: "tarbiyah", nama: "Tarbiyah & Latihan Kepimpinan", skill: ["kepimpinan", "dakwah"] },
  { id: "kader", kat: "tarbiyah", nama: "Pembangunan Kader", skill: ["organisasi", "kepimpinan"] },
  { id: "pendidikan", kat: "tarbiyah", nama: "Pendidikan", skill: ["pendidikan", "pidato"] },
  { id: "penerangan", kat: "media", nama: "Penerangan", skill: ["pidato", "penulisan"] },
  { id: "mediaBaru", kat: "media", nama: "Media Baharu & Digital", skill: ["media", "visual"] },
  { id: "penerbitan", kat: "media", nama: "Penerbitan & Penulisan", skill: ["penulisan", "pr"] },
  { id: "dakwah", kat: "dakwah", nama: "Dakwah", skill: ["dakwah", "agama"] },
  { id: "kebajikan", kat: "dakwah", nama: "Kebajikan & Bantuan Bencana", skill: ["kebajikan", "sukarelawan"] },
  { id: "keluarga", kat: "dakwah", nama: "Pembangunan Wanita & Keluarga", skill: ["wanita", "kebajikan"] },
  { id: "ekonomi", kat: "ekonomi", nama: "Ekonomi & Keusahawanan", skill: ["ekonomi", "perniagaan"] },
  { id: "kewangan", kat: "ekonomi", nama: "Kewangan & Pelaburan", skill: ["kewangan", "pelaburan"] },
  { id: "pertanian", kat: "ekonomi", nama: "Pertanian & Luar Bandar", skill: ["pertanian", "luarBandar"] },
  { id: "pekerja", kat: "ekonomi", nama: "Hal Ehwal Pekerja", skill: ["pekerja", "rundingan"] },
  { id: "undang", kat: "undang", nama: "Undang-undang & Hak Asasi", skill: ["undang", "debat"] },
  { id: "integriti", kat: "undang", nama: "Integriti & Tatatertib", skill: ["integriti", "undang"] },
  { id: "perpaduan", kat: "hubungan", nama: "Perpaduan & Hubungan Kaum", skill: ["bahasa", "budaya"] },
  { id: "antarabangsa", kat: "hubungan", nama: "Hubungan Antarabangsa", skill: ["antarabangsa", "rundingan"] },
  { id: "ngo", kat: "hubungan", nama: "Hubungan NGO & Masyarakat Sivil", skill: ["rangkaian", "pr"] },
  { id: "kesihatan", kat: "kesihatan", nama: "Kesihatan", skill: ["kesihatan", "kebajikan"] },
  { id: "alam", kat: "kesihatan", nama: "Alam Sekitar", skill: ["alam", "perancangan"] },
  { id: "kebudayaan", kat: "budaya", nama: "Kebudayaan & Kesenian", skill: ["budaya", "visual"] },
  { id: "belia", kat: "budaya", nama: "Belia & Sukan", skill: ["belia", "stamina"] },
  // Jabatan (pentadbiran & media/teknologi)
  { id: "jPentadbiran", kat: "jabatan", jabatan: true, nama: "Pentadbiran & Keahlian", skill: ["pentadbiran", "organisasi"] },
  { id: "jKewangan", kat: "jabatan", jabatan: true, nama: "Kewangan & Audit Dalaman", skill: ["kewangan", "integriti"] },
  { id: "jPenyelidikan", kat: "jabatan", jabatan: true, nama: "Penyelidikan & Data", skill: ["data", "risikan"] },
  { id: "jIT", kat: "jabatan", jabatan: true, nama: "Teknologi Maklumat", skill: ["teknologi", "data"] },
  { id: "jKomunikasi", kat: "jabatan", jabatan: true, nama: "Komunikasi Strategik", skill: ["pr", "media"] },
  { id: "jProtokol", kat: "jabatan", jabatan: true, nama: "Protokol & Majlis Rasmi", skill: ["protokol", "pentadbiran"] },
];
const JWT_LAJNAH = [
  { id: "pengerusi", nama: "Pengerusi", namaJ: "Pengarah", r: 1, sukar: 40 },
  { id: "timbalan", nama: "Timbalan Pengerusi", namaJ: "Timbalan Pengarah", r: 0.75, sukar: 25 },
  { id: "setiausaha", nama: "Setiausaha", r: 0.7, sukar: 25 },
  { id: "penolongSU", nama: "Penolong Setiausaha", r: 0.5, sukar: 5 },
  { id: "bendahari", nama: "Bendahari", r: 0.55, sukar: 20 },
  { id: "pengarahProgram", nama: "Pengarah Program", r: 0.6, sukar: 15 },
  { id: "ketuaUnit", nama: "Ketua Unit", r: 0.45, sukar: 5 },
  { id: "penyelaras", nama: "Penyelaras Projek", r: 0.45, sukar: 0 },
  { id: "ajk", nama: "AJK", r: 0.3, sukar: -20 },
  { id: "pelaksana", nama: "Ahli Pelaksana", r: 0.2, sukar: -35 },
];
const ELAUN_LAJNAH = { kawasan: 1500, negeri: 3000, pusat: 5000 };
const KOS_MOHON = { cawangan: 200, kawasan: 500, negeri: 1500, pusat: 3000 };
const KOS_PROGRAM_L = { cawangan: 1000, kawasan: 3000, negeri: 8000, pusat: 20000 };
const infoL = (id) => LAJNAH.find((l) => l.id === id);
const infoJL = (id) => JWT_LAJNAH.find((j) => j.id === id);
function namaLajnah(L) { return `${L.jabatan ? "Jabatan" : kataLajnah()} ${L.nama}`; }
function namaJL(lv, r) {
  const L = infoL(r.l), J = infoJL(r.jaw);
  return `${L.jabatan ? J.namaJ || J.nama : J.nama} ${namaLajnah(L)} ${parti().id} ${namaPeringkat(lv)}`;
}
function jl() {
  S.jl ??= {}; S.jl.lajnah ??= {}; S.jl.caw ??= null; S.jl.dewan ??= null; S.jl.syura ??= null; S.jl.khas ??= null;
  const sah = (r) => r && r.parti === S.parti && r.penggal === S.pemilihan;
  PERINGKAT_J.forEach((lv) => { const r = S.jl.lajnah[lv]; if (r && !sah(r)) { log(`📋 Jawatan ${r.nama} tamat (${r.parti !== S.parti ? "bertukar parti" : "penggal baharu"}).`); delete S.jl.lajnah[lv]; } });
  ["caw", "dewan", "syura", "khas"].forEach((k) => { const r = S.jl[k]; if (r && !sah(r)) { log(`📋 Jawatan ${r.nama} tamat (${r.parti !== S.parti ? "bertukar parti" : "penggal baharu"}).`); S.jl[k] = null; } });
  return S.jl;
}
function peluangMohon(lv, sukar, skill) {
  if (S.presiden) return 95;
  const pen = { cawangan: -20, kawasan: 0, negeri: 15, pusat: 30 }[lv];
  const sk = skill?.length ? skill.reduce((a, s) => a + lvl(s), 0) / skill.length : 3;
  return clamp(35 - sukar - pen + S.pengaruh * 0.5 + sk * 3 + bonusKanan(), 5, 95);
}
function mohonLajnah(lv) {
  if (!adaParti()) return toast("Anda perlu menjadi ahli parti.");
  const lid = $(`#jl-l-${lv}`)?.value, jid = $(`#jl-j-${lv}`)?.value; if (!lid || !jid) return;
  if (jl().lajnah[lv]) return toast("Anda sudah memegang jawatan Lajnah/Jabatan di peringkat ini.");
  if (sejukLagi("jl_" + lv, 2)) return;
  if (!bayar(KOS_MOHON[lv], "sendiri")) { delete S.cd["jl_" + lv]; return render(); }
  const L = infoL(lid), J = infoJL(jid);
  L.skill.forEach((s) => xp(s, 3));
  if (Math.random() * 100 < peluangMohon(lv, J.sukar, L.skill)) {
    const r = { l: lid, jaw: jid, penggal: S.pemilihan, parti: S.parti };
    r.nama = namaJL(lv, r); S.jl.lajnah[lv] = r; tambahPengaruh(1);
    log(`📋 Anda dilantik sebagai ${r.nama}. Elaun ${RM(elaunJL(lv, r))} seminggu.`, "baik penting");
    modal("📋 Lantikan Baru", `<p>Pimpinan ${esc(parti().id)} ${esc(namaPeringkat(lv))} melantik anda sebagai <b>${esc(r.nama)}</b>.</p><p>Elaun ${RM(elaunJL(lv, r))} seminggu. Kesan mingguan: ${esc(KAT_LAJNAH[L.kat].teks)} + XP ${L.skill.map((s) => KEMAHIRAN.find((k) => k.id === s)?.nama).join(", ")}.</p>`);
  } else {
    log(`❌ Permohonan jawatan ${J.nama} ${namaLajnah(L)} ${namaPeringkat(lv)} tidak berjaya; pimpinan memilih ahli lain.`, "buruk");
    toast("Tidak dipilih. Cuba lagi dalam 2 minggu.");
  }
  simpan(); render();
}
function elaunJL(lv, r) { return Math.round(ELAUN_LAJNAH[lv] * infoJL(r.jaw).r); }
function letakJL(lv) { const r = jl().lajnah[lv]; if (!r) return; delete S.jl.lajnah[lv]; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }
function programLajnah(lv) {
  const r = jl().lajnah[lv]; if (!r) return;
  const L = infoL(r.l), J = infoJL(r.jaw);
  if (sejukLagi("pl_" + lv, 4)) return;
  const kos = KOS_PROGRAM_L[lv], src = $("#pl-src-" + lv)?.value || "sendiri";
  if (!bayar(kos, src)) { delete S.cd["pl_" + lv]; return render(); }
  const m = FAKTOR_LV[lv] * (0.5 + J.r) * naik(L.skill[0], 0.06) * 6;
  KAT_LAJNAH[L.kat].k(m); L.skill.forEach((s) => xp(s, 15)); tambahPengaruh(0.5 * FAKTOR_LV[lv]);
  log(`🎪 Program ${namaLajnah(L)} ${namaPeringkat(lv)} berjaya: ${KAT_LAJNAH[L.kat].teks}.`, "baik");
  simpan(); render();
}

// ---------- 3. Cawangan ----------
const JWT_CAW = [
  { id: "ketua", nama: "Ketua Cawangan", e: 800, sukar: 30, skill: ["organisasi", "kepimpinan"], teks: "DM cawangan +0.08 & 2 ahli baru seminggu", k: (i) => { S.bonus[i] += 0.08; ahliBaru(2); } },
  { id: "naib", nama: "Naib Ketua Cawangan", e: 500, sukar: 15, skill: ["organisasi"], teks: "DM cawangan +0.05 seminggu", k: (i) => (S.bonus[i] += 0.05) },
  { id: "su", nama: "Setiausaha Cawangan", e: 500, sukar: 15, skill: ["pentadbiran"], teks: "DM cawangan +0.04 & +2 XP Pentadbiran", k: (i) => { S.bonus[i] += 0.04; xp("pentadbiran", 2); } },
  { id: "bendahari", nama: "Bendahari Cawangan", e: 450, sukar: 10, skill: ["kewangan"], teks: "Tabung parti +RM300 seminggu", k: () => masukDana(300, "yuran cawangan", true) },
  { id: "unitPengundi", nama: "Ketua Unit Pengundi (UPU)", e: 450, sukar: 10, skill: ["pengundi", "data"], teks: "DM cawangan +0.07 & +2 XP Daftar Pengundi", k: (i) => { S.bonus[i] += 0.07; xp("pengundi", 2); } },
  { id: "penerangan", nama: "Ketua Penerangan Cawangan", e: 400, sukar: 5, skill: ["pidato", "media"], teks: "DM cawangan +0.04 & tular +0.05", k: (i) => { S.bonus[i] += 0.04; S.viral = clamp(S.viral + 0.05, -50, 50); } },
  { id: "kebajikan", nama: "Ketua Kebajikan Cawangan", e: 400, sukar: 5, skill: ["kebajikan"], teks: "DM cawangan +0.06 seminggu", k: (i) => (S.bonus[i] += 0.06) },
  { id: "ajk", nama: "AJK Cawangan", e: 250, sukar: -25, skill: ["organisasi"], teks: "DM cawangan +0.02 seminggu", k: (i) => (S.bonus[i] += 0.02) },
];
const infoCaw = (id) => JWT_CAW.find((j) => j.id === id);
function mohonCaw() {
  if (!adaParti()) return toast("Anda perlu menjadi ahli parti.");
  const id = $("#jl-caw")?.value, dm = +($("#jl-cawdm")?.value ?? 0);
  if (jl().caw) return toast("Anda sudah memegang jawatan cawangan.");
  if (sejukLagi("jl_caw", 2)) return;
  if (!bayar(KOS_MOHON.cawangan, "sendiri")) { delete S.cd.jl_caw; return render(); }
  const J = infoCaw(id); S.jl.dm = dm;
  if (Math.random() * 100 < peluangMohon("cawangan", J.sukar, J.skill)) {
    S.jl.caw = { jaw: id, dm, penggal: S.pemilihan, parti: S.parti, nama: `${J.nama} ${parti().id} ${namaCawangan()}` };
    log(`🏘️ Mesyuarat agung cawangan memilih anda sebagai ${S.jl.caw.nama}.`, "baik penting");
  } else log(`❌ Ahli cawangan ${namaCawangan()} memilih orang lain sebagai ${J.nama}.`, "buruk");
  simpan(); render();
}
function letakCaw() { const r = jl().caw; if (!r) return; S.jl.caw = null; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }

// ---------- 4. Dewan (sayap) ----------
const JWT_DEWAN = [
  { id: "su", nama: "Setiausaha", r: 0.6, sukar: 25, skill: ["pentadbiran", "organisasi"] },
  { id: "penolongSU", nama: "Penolong Setiausaha", r: 0.4, sukar: 5, skill: ["pentadbiran"] },
  { id: "bendahari", nama: "Bendahari", r: 0.5, sukar: 15, skill: ["kewangan", "dana"] },
  { id: "penerangan", nama: "Ketua Penerangan", r: 0.45, sukar: 10, skill: ["pidato", "media"] },
  { id: "pengarahPR", nama: "Pengarah Pilihan Raya", r: 0.5, sukar: 20, skill: ["strategi", "pengundi"] },
  { id: "tarbiyah", nama: "Ketua Lajnah Tarbiyah", r: 0.4, sukar: 10, skill: ["dakwah", "kepimpinan"] },
  { id: "ekonomi", nama: "Ketua Lajnah Ekonomi", r: 0.4, sukar: 10, skill: ["ekonomi", "perniagaan"] },
  { id: "kebajikan", nama: "Ketua Lajnah Kebajikan", r: 0.4, sukar: 10, skill: ["kebajikan", "sukarelawan"] },
];
const infoDW = (id) => JWT_DEWAN.find((j) => j.id === id);
function sayapLayak() { return (templat()?.sayap || []).filter((s) => s.id !== "induk" && layakSayap(s)); }
function namaDewan(sid, lv) {
  const s = sayap(sid); if (!s) return sid;
  const asas = s.nama.replace(/\s+(Kawasan|Bahagian|Cabang|Daerah|Zon|Divisyen)$/i, "");
  return lv === "kawasan" ? `${s.nama} ${S.kerusi.pnama}` : `${asas} ${lv === "pusat" ? "Pusat" : `Negeri ${S.kerusi.nnama}`}`;
}
function mohonDewan() {
  const sid = $("#dw-sayap")?.value, lv = $("#dw-lv")?.value, id = $("#dw-jaw")?.value;
  if (!sid || !lv || !id) return;
  if (jl().dewan) return toast("Anda sudah memegang satu jawatan Dewan.");
  if (sejukLagi("jl_dewan", 2)) return;
  if (!bayar(KOS_MOHON[lv], "sendiri")) { delete S.cd.jl_dewan; return render(); }
  const J = infoDW(id);
  if (Math.random() * 100 < peluangMohon(lv, J.sukar, J.skill)) {
    S.jl.dewan = { s: sid, lv, jaw: id, penggal: S.pemilihan, parti: S.parti, nama: `${J.nama} ${namaDewan(sid, lv)}` };
    log(`📋 Anda dilantik sebagai ${S.jl.dewan.nama}.`, "baik penting");
  } else log(`❌ Permohonan ${J.nama} ${namaDewan(sid, lv)} tidak berjaya.`, "buruk");
  simpan(); render();
}
function elaunDewan(r) { return Math.round(ELAUN_LAJNAH[r.lv] * infoDW(r.jaw).r * 0.8); }
function letakDewan() { const r = jl().dewan; if (!r) return; S.jl.dewan = null; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }

// ---------- 5. Majlis Syura Ulamak (PAS) / Majlis Penasihat ----------
const JWT_SYURA = [
  { id: "mursyid", nama: "Mursyidul Am", namaN: "Pengerusi Majlis Penasihat", e: 7500, minAgama: 10, minP: 80, teks: "Pengaruh +0.3, integriti +0.1, sokongan Melayu +0.03 seminggu", k: () => { tambahPengaruh(0.3); S.integ = clamp(S.integ + 0.1, 0, 100); kesanKaum(null, { melayu: 0.03, cina: 0, india: 0, lain: 0 }); } },
  { id: "timbalan", nama: "Timbalan Mursyidul Am", namaN: "Timbalan Pengerusi Majlis Penasihat", e: 5000, minAgama: 8, minP: 65, teks: "Pengaruh +0.2 & sokongan Melayu +0.02 seminggu", k: () => { tambahPengaruh(0.2); kesanKaum(null, { melayu: 0.02, cina: 0, india: 0, lain: 0 }); } },
  { id: "su", nama: "Setiausaha Majlis Syura Ulamak", namaN: "Setiausaha Majlis Penasihat", e: 4000, minAgama: 7, minP: 55, teks: "Pengaruh +0.12 & +3 XP Agama/Pentadbiran seminggu", k: () => { tambahPengaruh(0.12); xp(adaPAS() ? "agama" : "pentadbiran", 3); } },
  { id: "ahli", nama: "Ahli Majlis Syura Ulamak", namaN: "Ahli Majlis Penasihat", e: 2500, minAgama: 6, minP: 45, teks: "Pengaruh +0.08 & integriti +0.04 seminggu", k: () => { tambahPengaruh(0.08); S.integ = clamp(S.integ + 0.04, 0, 100); } },
];
const infoSy = (id) => JWT_SYURA.find((j) => j.id === id);
const namaSy = (J) => `${adaPAS() ? J.nama : J.namaN} ${parti().id}`;
function sebabTakLayakSy(J) {
  if (adaPAS() && lvl("agama") < J.minAgama) return `perlu Agama tahap ${J.minAgama}`;
  if (S.pengaruh < J.minP) return `perlu pengaruh ${J.minP}`;
  return "";
}
function mohonSyura(id) {
  const J = infoSy(id), s = sebabTakLayakSy(J);
  if (s) return toast("Belum layak: " + s);
  if (jl().syura) return toast("Anda sudah dalam majlis ini.");
  if (sejukLagi("jl_syura", 8)) return;
  if (!bayar(3000, "sendiri")) { delete S.cd.jl_syura; return render(); }
  const p = clamp(20 + (S.pengaruh - J.minP) * 2 + (adaPAS() ? (lvl("agama") - J.minAgama) * 10 : lvl("kepimpinan") * 3) + lvl("integriti") * 2 + (S.integ - 50) * 0.3, 5, 90);
  if (Math.random() * 100 < p) {
    S.jl.syura = { jaw: id, penggal: S.pemilihan, parti: S.parti, nama: namaSy(J) };
    log(`🕌 Anda dilantik sebagai ${S.jl.syura.nama}.`, "baik penting");
    modal(adaPAS() ? "🕌 Majlis Syura Ulamak" : "🧭 Majlis Penasihat", `<p>Anda dilantik sebagai <b>${esc(S.jl.syura.nama)}</b>.</p><p>Elaun ${RM(J.e)} seminggu. ${esc(J.teks)}.</p>`);
  } else log(`❌ ${adaPAS() ? "Majlis Syura Ulamak" : "Majlis Penasihat"} belum menerima anda sebagai ${adaPAS() ? J.nama : J.namaN}.`, "buruk");
  simpan(); render();
}
function letakSyura() { const r = jl().syura; if (!r) return; S.jl.syura = null; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }

// ---------- 6. Jawatan khas ----------
const JWT_KHAS = [
  { id: "pOperasi", nama: "Pengarah Operasi", lv: "pusat", e: 4000, skill: ["pentadbiran", "organisasi"], sukar: 30, teks: "Jentera bertambah sekali-sekala & ahli baru", k: () => { if (S.jentera < 10 && Math.random() < 0.06) S.jentera++; ahliBaru(2); } },
  { id: "pStrategik", nama: "Pengarah Strategik", lv: "pusat", e: 4000, skill: ["strategi", "risikan"], sukar: 30, teks: "Sokongan DM paling lemah +0.15 seminggu", k: () => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += 0.15; } },
  { id: "pKomunikasi", nama: "Pengarah Komunikasi", lv: "pusat", e: 3500, skill: ["pr", "penulisan"], sukar: 25, teks: "Tular +0.3 seminggu", k: () => (S.viral = clamp(S.viral + 0.3, -50, 50)) },
  { id: "pMedia", nama: "Pengarah Media Digital", lv: "pusat", e: 3500, skill: ["media", "visual"], sukar: 25, teks: "Tular +0.25 & +3 XP Media", k: () => { S.viral = clamp(S.viral + 0.25, -50, 50); xp("media", 3); } },
  { id: "pPenyelidikan", nama: "Pengarah Penyelidikan", lv: "pusat", e: 3000, skill: ["data", "ekonomi"], sukar: 20, teks: "+3 XP Data, Ekonomi & Risikan seminggu", k: () => ["data", "ekonomi", "risikan"].forEach((s) => xp(s, 3)) },
  { id: "pData", nama: "Pengarah Data & Analitik", lv: "pusat", e: 3000, skill: ["data", "pengundi"], sukar: 20, teks: "Sokongan semua DM +0.03 seminggu", k: () => kesanSemua(0.03) },
  { id: "pLatihan", nama: "Pengarah Latihan", lv: "pusat", e: 3000, skill: ["kepimpinan", "pendidikan"], sukar: 20, teks: "+5 XP kepada kemahiran paling lemah seminggu", k: () => { const k = [...KEMAHIRAN].sort((a, b) => lvl(a.id) - lvl(b.id))[0]; xp(k.id, 5); } },
  { id: "penSUAgung", nama: "Penolong Setiausaha Agung", lv: "pusat", e: 3500, skill: ["pentadbiran", "organisasi"], sukar: 25, teks: "Pengaruh +0.1 & +3 XP Pentadbiran", k: () => { tambahPengaruh(0.1); xp("pentadbiran", 3); } },
  { id: "kpPR", nama: "Ketua Pengarah Pilihan Raya", lv: "pusat", e: 4500, skill: ["strategi", "pengundi"], sukar: 40, teks: "Sokongan semua DM +0.04 & jentera sekali-sekala", k: () => { kesanSemua(0.04); if (S.jentera < 10 && Math.random() < 0.05) S.jentera++; } },
  { id: "pkPresiden", nama: "Pegawai Khas Presiden", lv: "pusat", e: 3500, skill: ["rangkaian", "protokol"], sukar: 30, bukan: () => S.presiden, teks: "Pengaruh +0.15 seminggu (dekat dengan Presiden)", k: () => tambahPengaruh(0.15) },
  { id: "pkNegeri", nama: "Pegawai Khas {ketuaNegeri}", lv: "negeri", e: 2500, skill: ["rangkaian", "protokol"], sukar: 15, bukan: () => ketuaNegeri(), teks: "Pengaruh +0.1 seminggu", k: () => tambahPengaruh(0.1) },
  { id: "pkKawasan", nama: "Pegawai Khas {ketuaKawasan}", lv: "kawasan", e: 1500, skill: ["rangkaian", "organisasi"], sukar: 0, bukan: () => ketuaPeringkat("kawasan"), teks: "Pengaruh +0.06 & DM paling lemah +0.05", k: () => { tambahPengaruh(0.06); const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += 0.05; } },
  { id: "kuUlamak", nama: "Ketua Urusan Ulamak {unit}", lv: "kawasan", e: 1200, skill: ["agama", "dakwah"], sukar: 5, pas: true, teks: "Sokongan Melayu +0.02 & +3 XP Agama", k: () => { kesanKaum(null, { melayu: 0.02, cina: 0, india: 0, lain: 0 }); xp("agama", 3); } },
];
const infoKh = (id) => JWT_KHAS.find((j) => j.id === id);
function namaKh(J) {
  const tp = templat();
  return isiNama(J.nama.replace("{ketuaKawasan}", tp?.sayap?.[0]?.ketua || "Ketua Bahagian").replace("{unit}", `${tp?.unit || "Bahagian"} ${S.kerusi.pnama}`)) + ` (${parti().id})`;
}
function mohonKhas() {
  const id = $("#jl-khas")?.value, J = infoKh(id); if (!J) return;
  if (jl().khas) return toast("Anda sudah memegang satu jawatan khas.");
  if (J.bukan?.()) return toast("Anda sendiri pemimpin itu.");
  if (sejukLagi("jl_khas", 3)) return;
  if (!bayar(KOS_MOHON[J.lv], "sendiri")) { delete S.cd.jl_khas; return render(); }
  if (Math.random() * 100 < peluangMohon(J.lv, J.sukar, J.skill)) {
    S.jl.khas = { jaw: id, penggal: S.pemilihan, parti: S.parti, nama: namaKh(J) };
    log(`⭐ Anda dilantik sebagai ${S.jl.khas.nama}. Elaun ${RM(J.e)} seminggu.`, "baik penting");
  } else log(`❌ Pimpinan memilih orang lain sebagai ${namaKh(J)}.`, "buruk");
  simpan(); render();
}
function letakKhas() { const r = jl().khas; if (!r) return; S.jl.khas = null; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }

// ---------- Elaun, senarai & mingguan ----------
function elaunJawatanLain() {
  const e = [];
  jgSaya().forEach((r) => e.push([r.nama, elaunJG(r.lv, r.jaw)]));
  if (!adaParti()) return e;
  const J = jl();
  PERINGKAT_J.forEach((lv) => { const r = J.lajnah[lv]; if (r) e.push([r.nama, elaunJL(lv, r)]); });
  if (J.caw) e.push([J.caw.nama, infoCaw(J.caw.jaw).e]);
  if (J.dewan) e.push([J.dewan.nama, elaunDewan(J.dewan)]);
  if (J.syura) e.push([J.syura.nama, infoSy(J.syura.jaw).e]);
  if (J.khas) e.push([J.khas.nama, infoKh(J.khas.jaw).e]);
  return e;
}
function jawatanLainMingguan() {
  jgSaya().forEach((r) => infoJG(r.jaw).k(FAKTOR_LV[r.lv]));
  if (!adaParti()) return;
  const J = jl();
  PERINGKAT_J.forEach((lv) => {
    const r = J.lajnah[lv]; if (!r) return;
    const L = infoL(r.l), m = FAKTOR_LV[lv] * infoJL(r.jaw).r;
    KAT_LAJNAH[L.kat].k(m); L.skill.forEach((s) => xp(s, Math.max(1, Math.round(3 * infoJL(r.jaw).r))));
  });
  if (J.caw) { const C = infoCaw(J.caw.jaw); if (DM[J.caw.dm]) C.k(J.caw.dm); C.skill.forEach((s) => xp(s, 1)); }
  if (J.dewan) { const D = infoDW(J.dewan.jaw); D.skill.forEach((s) => xp(s, 2)); tambahPengaruh(0.03 * FAKTOR_LV[J.dewan.lv]); ahliBaru(1); }
  if (J.syura) infoSy(J.syura.jaw).k();
  if (J.khas) { const K = infoKh(J.khas.jaw); K.k(); K.skill.forEach((s) => xp(s, 2)); }
}

// ---------- Paparan ----------
const opt = (arr) => arr.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join("");
function kadJawatanLain() {
  if (!adaParti()) return `<section class="kad"><p>Sertai parti untuk memegang jawatan Lajnah, Jabatan, Cawangan dan lain-lain.</p></section>`;
  const J = jl(), Lj = kataLajnah();
  let h = `<section class="kad"><h3>🏛️ Jawatan Lain dalam ${esc(parti().id)}</h3><p class="kecil">Selain jawatan yang dipertandingkan dan lantikan utama, parti mempunyai ${Lj} dan Jabatan, jawatankuasa Cawangan, jawatan Dewan (sayap), ${adaPAS() ? "Majlis Syura Ulamak" : "Majlis Penasihat"} dan jawatan khas. Jawatan berkuat kuasa sepenggal (hingga pemilihan parti seterusnya). Peluang dilantik bergantung pada pengaruh, kemahiran berkaitan dan jawatan kanan anda.</p>`;
  const semua = elaunJawatanLain();
  h += semua.length ? `<p>Jawatan anda: ${semua.map(([n, v]) => `<b>${esc(n)}</b> (${RM(v)}/mgg)`).join(" · ")}</p>` : `<p class="kecil">Anda belum memegang jawatan lain.</p>`;
  h += `</section>`;

  // Lajnah & Jabatan
  h += `<section class="kad"><h3>📚 ${Lj} & Jabatan</h3><p class="kecil">Kategori: ${Object.values(KAT_LAJNAH).map((k) => `${k.nama} (${k.teks})`).join(" · ")}. Satu jawatan bagi setiap peringkat. Program ${Lj} boleh dijalankan setiap 4 minggu.</p>`;
  const kat = Object.entries(KAT_LAJNAH);
  const pilihL = (lv) => `<select id="jl-l-${lv}">${kat.map(([k, K]) => `<optgroup label="${esc(K.nama)}">${LAJNAH.filter((L) => L.kat === k).map((L) => `<option value="${L.id}">${esc(namaLajnah(L))}</option>`).join("")}</optgroup>`).join("")}</select>`;
  PERINGKAT_J.forEach((lv) => {
    const r = J.lajnah[lv];
    h += `<h4>${esc(namaPeringkat(lv))}</h4>`;
    if (r) {
      const L = infoL(r.l);
      h += `<p class="hijau">✅ ${esc(r.nama)} · ${RM(elaunJL(lv, r))}/mgg · kesan: ${esc(KAT_LAJNAH[L.kat].teks)}</p><div class="baris">Dana: ${pilihSumber("pl-src-" + lv)}<button onclick="programLajnah('${lv}')">🎪 Jalankan program (${RM(KOS_PROGRAM_L[lv])})${labelCd("pl_" + lv, 4)}</button><button class="kedua" onclick="letakJL('${lv}')">Letak jawatan</button></div>`;
    } else {
      h += `<div class="baris">${pilihL(lv)}<select id="jl-j-${lv}">${JWT_LAJNAH.map((j) => `<option value="${j.id}">${esc(j.nama)} (${RM(Math.round(ELAUN_LAJNAH[lv] * j.r))}/mgg, ~${peluangMohon(lv, j.sukar).toFixed(0)}%)</option>`).join("")}</select><button onclick="mohonLajnah('${lv}')">📝 Mohon (${RM(KOS_MOHON[lv])})${labelCd("jl_" + lv, 2)}</button></div>`;
    }
  });
  h += `</section>`;

  // Cawangan
  h += `<section class="kad"><h3>🏘️ Jawatankuasa Cawangan</h3>`;
  if (J.caw) h += `<p class="hijau">✅ ${esc(J.caw.nama)} · ${RM(infoCaw(J.caw.jaw).e)}/mgg · ${esc(infoCaw(J.caw.jaw).teks)} <button class="kedua" onclick="letakCaw()">Letak jawatan</button></p>`;
  else h += `<p class="kecil">Cawangan ialah unit paling bawah parti di setiap DM. Jawatan cawangan menguatkan sokongan DM itu sendiri.</p><div class="baris">DM: <select id="jl-cawdm">${DM.map((d, i) => `<option value="${i}" ${i === (S.jl.dm ?? 0) ? "selected" : ""}>${esc(d.nama)}</option>`).join("")}</select><select id="jl-caw">${opt(JWT_CAW.map((j) => [j.id, `${j.nama} (${RM(j.e)}/mgg, ~${peluangMohon("cawangan", j.sukar, j.skill).toFixed(0)}%)`]))}</select><button onclick="mohonCaw()">📝 Bertanding (${RM(KOS_MOHON.cawangan)})${labelCd("jl_caw", 2)}</button></div>`;
  h += `</section>`;

  // Dewan
  const sl = sayapLayak();
  h += `<section class="kad"><h3>👥 Jawatan Dewan / Sayap</h3>`;
  if (J.dewan) h += `<p class="hijau">✅ ${esc(J.dewan.nama)} · ${RM(elaunDewan(J.dewan))}/mgg · pengaruh, ahli baru & XP <button class="kedua" onclick="letakDewan()">Letak jawatan</button></p>`;
  else if (!sl.length) h += `<p class="kecil">Anda tidak layak menyertai mana-mana Dewan/sayap parti ini.</p>`;
  else h += `<p class="kecil">Setiausaha, Penolong SU, Bendahari, Ketua Penerangan, Pengarah Pilihan Raya dan Ketua ${Lj} bagi Dewan yang anda layak.</p><div class="baris"><select id="dw-sayap">${opt(sl.map((s) => [s.id, s.nama.replace(/\s+(Kawasan|Bahagian|Cabang|Daerah|Zon|Divisyen)$/i, "")]))}</select><select id="dw-lv">${opt(PERINGKAT_J.map((lv) => [lv, lv === "pusat" ? "Pusat" : lv === "negeri" ? "Negeri" : templat()?.unit || "Kawasan"]))}</select><select id="dw-jaw">${opt(JWT_DEWAN.map((j) => [j.id, j.nama.replace("Lajnah", Lj)]))}</select><button onclick="mohonDewan()">📝 Mohon${labelCd("jl_dewan", 2)}</button></div>`;
  h += `</section>`;

  // Majlis Syura / Penasihat
  h += `<section class="kad"><h3>${adaPAS() ? "🕌 Majlis Syura Ulamak" : "🧭 Majlis Penasihat"}</h3>`;
  if (J.syura) h += `<p class="hijau">✅ ${esc(J.syura.nama)} · ${RM(infoSy(J.syura.jaw).e)}/mgg · ${esc(infoSy(J.syura.jaw).teks)} <button class="kedua" onclick="letakSyura()">Letak jawatan</button></p>`;
  else h += `<p class="kecil">${adaPAS() ? "Badan tertinggi ulama parti. Syarat: tahap kemahiran Agama dan pengaruh." : "Badan penasihat kanan parti. Syarat: pengaruh."} Permohonan RM3,000, setiap 8 minggu.</p>${JWT_SYURA.map((j) => { const s = sebabTakLayakSy(j); return `<button class="pilihan" ${s ? "disabled" : ""} onclick="mohonSyura('${j.id}')">${esc(adaPAS() ? j.nama : j.namaN)} — ${RM(j.e)}/mgg${labelCd("jl_syura", 8)}<br><span class="kecil">${esc(j.teks)}${s ? ` · ⛔ ${esc(s)}` : ""}</span></button>`; }).join("")}`;
  h += `</section>`;

  // Jawatan khas
  h += `<section class="kad"><h3>⭐ Jawatan Khas</h3>`;
  if (J.khas) h += `<p class="hijau">✅ ${esc(J.khas.nama)} · ${RM(infoKh(J.khas.jaw).e)}/mgg · ${esc(infoKh(J.khas.jaw).teks)} <button class="kedua" onclick="letakKhas()">Letak jawatan</button></p>`;
  else h += `<div class="baris"><select id="jl-khas">${opt(JWT_KHAS.filter((j) => (!j.pas || adaPAS()) && !j.bukan?.()).map((j) => [j.id, `${namaKh(j)} — ${RM(j.e)}/mgg, ~${peluangMohon(j.lv, j.sukar, j.skill).toFixed(0)}%: ${j.teks}`]))}</select><button onclick="mohonKhas()">📝 Mohon${labelCd("jl_khas", 3)}</button></div>`;
  h += `</section>`;
  return h;
}
