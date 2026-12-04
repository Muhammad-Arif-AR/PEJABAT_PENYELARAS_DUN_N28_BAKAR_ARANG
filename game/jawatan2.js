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

let _n;
// Elaun minimum semua jawatan: RM5,000 seminggu
const ELAUN_MIN = 5000;
const eMin = (v) => Math.max(ELAUN_MIN, Math.round(v));

// ---------- 1. Jawatankuasa Gabungan ----------
const JAWATAN_GAB = [
  { id: "timbalan", nama: "Timbalan Pengerusi", kerusi: 4, f: 0.7, sukar: 28, teks: "Hubungan gabungan +0.25 & pengaruh +0.08 seminggu", k: () => { ubahHub(0.25); tambahPengaruh(0.08); } },
  { id: "naib", nama: "Naib Pengerusi", kerusi: 5, f: 0.55, sukar: 15, teks: "Hubungan gabungan +0.2 seminggu", k: () => ubahHub(0.2) },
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
// Elaun berperingkat: minimum RM5,000 + tambahan ikut kekananan jawatan & peringkat
const TAMBAH_JG = { kawasan: 2500, negeri: 6000, pusat: 12000 };
function elaunJG(lv, id) { return eMin(ELAUN_MIN + TAMBAH_JG[lv] * infoJG(id).f); }
function bonusKanan() {
  return (S.presiden ? 30 : 0) + (S.pjPusat ? 15 : 0) + (S.pjNegeri || ketuaNegeri() ? 10 : 0) + (S.pj ? 8 : 0)
    + (S.lantik.pusat || S.lantik.negeri || S.lantik.kawasan ? 6 : 0) + (S.adun ? (mp() ? 10 : 8) : 0);
}
function peluangJG(lv, id) {
  const pen = { kawasan: 0, negeri: 10, pusat: 20 }[lv];
  return clamp(30 - infoJG(id).sukar - pen + S.pengaruh * 0.4 + lvl("rangkaian") * 2 + lvl("rundingan") * 2 + kuasaPct(S.parti) * 0.3 + (hubGab() - 50) * 0.3 + bonusKanan(), 5, 90);
}
// Siapa memegang jawatan (parti) - ikut kekuatan, ditetapkan sepenggal
function pemegangJG(lv, id, n = 0) {
  const k = kekuatanGab(lv); if (!k.length) return "-";
  const b = JAWATAN_GAB.findIndex((j) => j.id === id);
  let h = 0; for (const c of `${lv}${id}${S.pemilihan}${gab()}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  // kerusi berbilang diagih bergilir ikut kekuatan parti komponen
  return k[(b + n + (h % 2)) % k.length].id;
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
  let h = `<section class="kad"><h3>🏛️ Jawatankuasa ${esc(gab())}</h3><p class="kecil">Selain Pengerusi, gabungan ada <b>4 Timbalan Pengerusi</b>, <b>5 Naib Pengerusi</b>, Setiausaha (Setiausaha Agung di Pusat), Bendahari, Ketua Penerangan, Pengarah Pilihan Raya dan AJK. Jawatan diagih antara parti komponen ikut kekuatan; anda boleh melobi satu jawatan bagi setiap peringkat (sepenggal). Peluang naik dengan pengaruh, Rangkaian, Rundingan, kekuatan ${esc(parti().id)} dan hubungan gabungan.</p>`;
  PERINGKAT_GAB.forEach((lv) => {
    const r = J[lv];
    h += `<h4>${esc(namaPeringkat(lv))}</h4><table class="jadual"><tr><th>Jawatan</th><th>Penyandang</th><th>Elaun/mgg</th></tr>`;
    h += `<tr><td>Pengerusi</td><td>${S.gabKerusi?.[lv]?.pemain ? "<b>Anda</b>" : esc(S.gabKerusi?.[lv]?.parti || kekuatanGab(lv)[0]?.id || "-")}</td><td>${RM(ELAUN_GABUNGAN[lv])}</td></tr>`;
    JAWATAN_GAB.forEach((j) => {
      const n = j.kerusi || 1;
      for (let x = 0; x < n; x++) {
        const saya = r?.jaw === j.id && x === 0;
        h += `<tr><td>${esc(lv === "pusat" ? j.namaPusat || j.nama : j.nama)}${n > 1 ? ` ${x + 1}` : ""}</td><td>${saya ? "<b>Anda</b>" : `Wakil ${esc(pemegangJG(lv, j.id, x))}`}</td><td>${RM(elaunJG(lv, j.id))}</td></tr>`;
      }
    });
    h += `</table>`;
    if (r) h += `<p class="hijau">✅ Anda ${esc(r.nama)} · ${esc(infoJG(r.jaw).teks)} <button class="kedua" onclick="letakJG('${lv}')">Letak jawatan</button></p>`;
    else if (!S.gabKerusi?.[lv]?.pemain) h += `<div class="baris"><select id="jg-${lv}">${JAWATAN_GAB.map((j) => `<option value="${j.id}">${esc(lv === "pusat" ? j.namaPusat || j.nama : j.nama)}${j.kerusi ? ` (${j.kerusi} kerusi)` : ""} (peluang ${peluangJG(lv, j.id).toFixed(0)}%)</option>`).join("")}</select><button onclick="lobiJG('${lv}')">🤝 Lobi jawatan (${RM(KOS_LOBI_GAB[lv])})${labelCd("jg_" + lv, 4)}</button></div>`;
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
const ELAUN_LAJNAH = { kawasan: 0, negeri: 1500, pusat: 3500 }; // tambahan peringkat di atas RM5,000
const KOS_MOHON = { cawangan: 200, kawasan: 500, negeri: 1500, pusat: 3000 };
const infoL = (id) => LAJNAH.find((l) => l.id === id);
const infoJL = (id) => JWT_LAJNAH.find((j) => j.id === id);
function namaLajnah(L) { return `${L.jabatan ? "Jabatan" : kataLajnah()} ${L.nama}`; }
function namaJL(lv, r) {
  const L = infoL(r.l), J = infoJL(r.jaw);
  return `${L.jabatan ? J.namaJ || J.nama : J.nama} ${namaLajnah(L)} ${parti().id} ${namaPeringkat(lv)}`;
}
function jl() {
  S.jl ??= {}; S.jl.lajnah ??= {}; S.jl.caw ??= null; S.jl.dewan ??= null; S.jl.dewanLv ??= {}; S.jl.syura ??= null; S.jl.khas ??= null;
  const sah = (r) => r && r.parti === S.parti && r.penggal === S.pemilihan;
  PERINGKAT_J.forEach((lv) => { const r = S.jl.lajnah[lv]; if (r && !sah(r)) { log(`📋 Jawatan ${r.nama} tamat (${r.parti !== S.parti ? "bertukar parti" : "penggal baharu"}).`); delete S.jl.lajnah[lv]; } });
  dewanSaya(); Object.keys(S.jl.dewanLv).forEach((lv) => { const r = S.jl.dewanLv[lv]; if (r && (!sah(r) || !sayap(r.s))) { log(`📋 Jawatan ${r.nama} tamat (${r.parti !== S.parti ? "bertukar parti" : "penggal baharu"}).`); delete S.jl.dewanLv[lv]; } });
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
function elaunJL(lv, r) { return eMin(ELAUN_MIN + ELAUN_LAJNAH[lv] + 4000 * infoJL(r.jaw).r); }
function letakJL(lv) { const r = jl().lajnah[lv]; if (!r) return; delete S.jl.lajnah[lv]; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }
// Aktiviti & program Lajnah: setiap kategori ada aktiviti sendiri + aktiviti umum.
// m = pengganda (peringkat × jawatan × kemahiran); kos didarab ikut peringkat.
const SKALA_KOS_L = { kawasan: 1, negeri: 2.5, pusat: 6 };
const _sk = (v) => kesanSemua(v), _vir = (v) => (S.viral = clamp(S.viral + v, -50, 50)), _int = (v) => (S.integ = clamp(S.integ + v, 0, 100));
const _kaum = (o) => kesanKaum(null, { melayu: 0, cina: 0, india: 0, lain: 0, ...o });
const _jent = (p) => { if (S.jentera < 10 && Math.random() < p) { S.jentera++; return " Jentera +1."; } return ""; };
const _lemah = (v) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += v; };
const AKTIVITI_LAJNAH = [
  // Umum (semua Lajnah/Jabatan)
  { kat: "umum", id: "mesy", ikon: "🗓️", nama: "Mesyuarat jawatankuasa", kos: 500, cd: 2, teks: "Pengaruh & XP kemahiran Lajnah", k: (m) => tambahPengaruh(0.15 * m) },
  { kat: "umum", id: "derma", ikon: "💰", nama: "Kutipan derma program", kos: 300, cd: 3, teks: "Tabung parti bertambah", k: (m) => masukDana(Math.round(1500 * m), "kutipan derma lajnah", true) },
  { kat: "umum", id: "laporan", ikon: "📑", nama: "Laporan & kertas cadangan kepada pimpinan", kos: 800, cd: 4, teks: "Pengaruh naik", k: (m) => tambahPengaruh(0.35 * m) },
  // Politik & Pilihan Raya
  { kat: "politik", id: "bengkelPR", ikon: "⚙️", nama: "Bengkel jentera pilihan raya", kos: 4000, cd: 4, teks: "Jentera (peluang) & sokongan semua DM", k: (m) => { _sk(0.1 * m); return _jent(0.5); } },
  { kat: "politik", id: "rumah", ikon: "🚪", nama: "Semakan pengundi rumah ke rumah", kos: 2500, cd: 3, teks: "Sokongan semua DM", k: (m) => { _sk(0.15 * m); xp("pengundi", 8); } },
  { kat: "politik", id: "tinjauan", ikon: "📊", nama: "Tinjauan pendapat pengundi", kos: 3500, cd: 4, teks: "DM paling lemah naik, XP Analisis Data", k: (m) => { _lemah(0.6 * m); xp("data", 10); } },
  { kat: "politik", id: "paca", ikon: "🗳️", nama: "Latihan PACA & ejen tempat mengundi", kos: 3000, cd: 6, teks: "Jentera & XP Strategi", k: (m) => { xp("strategi", 12); _sk(0.05 * m); return _jent(0.7); } },
  { kat: "politik", id: "daftar", ikon: "📝", nama: "Kempen daftar pemilih baru", kos: 2000, cd: 4, teks: "Sokongan semua DM & ahli baru", k: (m) => { _sk(0.08 * m); ahliBaru(Math.round(3 * m)); } },
  // Tarbiyah & Latihan
  { kat: "tarbiyah", id: "usrah", ikon: "📖", nama: "Usrah & tamrin ahli", kos: 1000, cd: 2, teks: "Ahli baru & integriti", k: (m) => { ahliBaru(Math.round(4 * m)); _int(0.2 * m); } },
  { kat: "tarbiyah", id: "kem", ikon: "⛺", nama: "Kem kepimpinan kader", kos: 5000, cd: 6, teks: "Jentera & XP Kepimpinan", k: (m) => { xp("kepimpinan", 15); tambahPengaruh(0.2 * m); return _jent(0.6); } },
  { kat: "tarbiyah", id: "induksi", ikon: "🎓", nama: "Kursus induksi ahli baru", kos: 2000, cd: 3, teks: "Ramai ahli baru", k: (m) => ahliBaru(Math.round(8 * m)) },
  { kat: "tarbiyah", id: "tuisyen", ikon: "✏️", nama: "Kelas tuisyen percuma", kos: 2500, cd: 4, teks: "Sokongan semua DM & ahli baru", k: (m) => { _sk(0.08 * m); ahliBaru(Math.round(3 * m)); } },
  { kat: "tarbiyah", id: "pidatoB", ikon: "🎤", nama: "Latihan pidato pelapis", kos: 1500, cd: 4, teks: "XP Pidato & pengaruh", k: (m) => { xp("pidato", 12); tambahPengaruh(0.15 * m); } },
  // Penerangan & Media
  { kat: "media", id: "ceramah", ikon: "📢", nama: "Ceramah umum perdana", kos: 4000, cd: 3, teks: "Sokongan semua DM & tular", k: (m) => { _sk(0.1 * m); _vir(1 * m); } },
  { kat: "media", id: "video", ikon: "🎬", nama: "Kempen video & media sosial", kos: 2500, cd: 2, teks: "Tular naik", k: (m) => _vir(2 * m) },
  { kat: "media", id: "risalah", ikon: "📰", nama: "Terbit risalah & buletin parti", kos: 2000, cd: 4, teks: "Tular & hasil jualan", k: (m) => { _vir(0.8 * m); masukDana(Math.round(1000 * m), "jualan buletin", true); } },
  { kat: "media", id: "sidang", ikon: "🎙️", nama: "Sidang media", kos: 1000, cd: 2, teks: "Tular & pengaruh", k: (m) => { _vir(1.2 * m); tambahPengaruh(0.2 * m); } },
  { kat: "media", id: "podcast", ikon: "🎧", nama: "Siri podcast & siaran langsung", kos: 1500, cd: 3, teks: "Tular & XP Media", k: (m) => { _vir(1.5 * m); xp("media", 8); } },
  // Dakwah & Kebajikan
  { kat: "dakwah", id: "kuliah", ikon: "🕌", nama: "Kuliah & tazkirah masjid/surau", kos: 1000, cd: 2, teks: "Sokongan Melayu naik", k: (m) => _kaum({ melayu: 0.15 * m }) },
  { kat: "dakwah", id: "qiam", ikon: "🌙", nama: "Program ihya Ramadan & qiamullail", kos: 2000, cd: 4, teks: "Sokongan Melayu & integriti", k: (m) => { _kaum({ melayu: 0.1 * m }); _int(0.2 * m); } },
  { kat: "dakwah", id: "bencana", ikon: "🌊", nama: "Misi bantuan banjir & bencana", kos: 5000, cd: 4, teks: "Sokongan semua DM naik", k: (m) => { _sk(0.15 * m); xp("sukarelawan", 8); } },
  { kat: "dakwah", id: "asnaf", ikon: "🤲", nama: "Ziarah asnaf & warga emas", kos: 2500, cd: 3, teks: "Sokongan semua DM", k: (m) => { _sk(0.12 * m); xp("kebajikan", 8); } },
  { kat: "dakwah", id: "keluarga", ikon: "👨‍👩‍👧", nama: "Program keluarga bahagia & kursus pra-perkahwinan", kos: 2000, cd: 4, teks: "Sokongan semua DM & ahli baru", k: (m) => { _sk(0.08 * m); ahliBaru(Math.round(2 * m)); } },
  { kat: "dakwah", id: "mualaf", ikon: "🤝", nama: "Kelas bimbingan saudara baru", kos: 1500, cd: 4, teks: "Sokongan kaum lain & Melayu", k: (m) => _kaum({ melayu: 0.05 * m, lain: 0.08 * m, cina: 0.03 * m, india: 0.03 * m }) },
  // Ekonomi & Kewangan
  { kat: "ekonomi", id: "bazar", ikon: "🛍️", nama: "Bazar usahawan rakyat", kos: 3000, cd: 3, teks: "Tabung parti & sokongan", k: (m) => { masukDana(Math.round(4000 * m), "bazar usahawan", true); _sk(0.04 * m); } },
  { kat: "ekonomi", id: "kursusU", ikon: "💼", nama: "Kursus keusahawanan & geran mikro", kos: 3500, cd: 4, teks: "Sokongan semua DM & XP Keusahawanan", k: (m) => { _sk(0.07 * m); xp("perniagaan", 10); } },
  { kat: "ekonomi", id: "koperasi", ikon: "🏪", nama: "Mesyuarat & dividen koperasi parti", kos: 2000, cd: 6, teks: "Tabung parti bertambah banyak", k: (m) => masukDana(Math.round(7000 * m), "koperasi parti", true) },
  { kat: "ekonomi", id: "tani", ikon: "🌾", nama: "Jualan hasil tani & nelayan", kos: 2000, cd: 3, teks: "Sokongan Melayu/Bumiputera & tabung", k: (m) => { _kaum({ melayu: 0.06 * m, lain: 0.06 * m }); masukDana(Math.round(1500 * m), "jualan tani", true); } },
  { kat: "ekonomi", id: "kerja", ikon: "🧑‍🏭", nama: "Karnival kerjaya & padanan pekerjaan", kos: 4000, cd: 5, teks: "Sokongan semua DM & ahli baru", k: (m) => { _sk(0.1 * m); ahliBaru(Math.round(3 * m)); } },
  // Undang-undang & Integriti
  { kat: "undang", id: "klinik", ikon: "⚖️", nama: "Klinik guaman percuma", kos: 2000, cd: 3, teks: "Sokongan semua DM & integriti", k: (m) => { _sk(0.08 * m); _int(0.2 * m); } },
  { kat: "undang", id: "integ", ikon: "🛡️", nama: "Kursus integriti & tatatertib ahli", kos: 1500, cd: 4, teks: "Risiko SPRM turun, integriti naik", k: (m) => { S.sprm = Math.max(0, S.sprm - 0.5 * m); _int(0.3 * m); } },
  { kat: "undang", id: "forum", ikon: "📜", nama: "Forum perlembagaan & hak rakyat", kos: 2500, cd: 4, teks: "Pengaruh & XP Undang-undang", k: (m) => { tambahPengaruh(0.3 * m); xp("undang", 10); } },
  { kat: "undang", id: "audit", ikon: "🔍", nama: "Audit dalaman akaun cawangan", kos: 1000, cd: 6, teks: "Risiko SPRM turun", k: (m) => { S.sprm = Math.max(0, S.sprm - 0.4 * m); xp("integriti", 8); } },
  // Hubungan & Perpaduan
  { kat: "hubungan", id: "terbuka", ikon: "🏮", nama: "Rumah terbuka pelbagai kaum", kos: 4000, cd: 4, teks: "Sokongan Cina, India & lain-lain", k: (m) => _kaum({ cina: 0.12 * m, india: 0.12 * m, lain: 0.12 * m }) },
  { kat: "hubungan", id: "dialog", ikon: "🕊️", nama: "Dialog perpaduan & antara agama", kos: 2000, cd: 4, teks: "Sokongan bukan Melayu & hubungan gabungan", k: (m) => { _kaum({ cina: 0.08 * m, india: 0.08 * m, lain: 0.05 * m }); ubahHub(0.5 * m); } },
  { kat: "hubungan", id: "ngo", ikon: "🤝", nama: "Lawatan NGO & persatuan", kos: 1500, cd: 3, teks: "Pengaruh & hubungan gabungan", k: (m) => { tambahPengaruh(0.2 * m); ubahHub(0.4 * m); } },
  { kat: "hubungan", id: "kemanusiaan", ikon: "🌍", nama: "Misi kemanusiaan antarabangsa", kos: 8000, cd: 8, teks: "Pengaruh besar & sokongan Melayu", k: (m) => { tambahPengaruh(0.5 * m); _kaum({ melayu: 0.06 * m }); xp("antarabangsa", 12); } },
  // Kesihatan & Alam Sekitar
  { kat: "kesihatan", id: "klinikB", ikon: "🩺", nama: "Klinik bergerak & saringan kesihatan", kos: 3500, cd: 3, teks: "Sokongan semua DM", k: (m) => { _sk(0.12 * m); xp("kesihatan", 8); } },
  { kat: "kesihatan", id: "darah", ikon: "🩸", nama: "Kempen derma darah", kos: 1500, cd: 4, teks: "Sokongan & integriti", k: (m) => { _sk(0.07 * m); _int(0.15 * m); } },
  { kat: "kesihatan", id: "gotong", ikon: "🧹", nama: "Gotong-royong perdana", kos: 1500, cd: 2, teks: "Sokongan semua DM & ahli baru", k: (m) => { _sk(0.09 * m); ahliBaru(Math.round(2 * m)); } },
  { kat: "kesihatan", id: "pokok", ikon: "🌳", nama: "Tanam pokok & kitar semula", kos: 1500, cd: 4, teks: "Sokongan & tular", k: (m) => { _sk(0.06 * m); _vir(0.6 * m); xp("alam", 8); } },
  { kat: "kesihatan", id: "senam", ikon: "🏃", nama: "Senamrobik & program gaya hidup sihat", kos: 1000, cd: 2, teks: "Sokongan semua DM", k: (m) => _sk(0.06 * m) },
  // Kebudayaan, Belia & Sukan
  { kat: "budaya", id: "futsal", ikon: "⚽", nama: "Kejohanan futsal & sukan rakyat", kos: 3000, cd: 3, teks: "Ramai ahli baru (belia)", k: (m) => { ahliBaru(Math.round(6 * m)); xp("belia", 8); } },
  { kat: "budaya", id: "pesta", ikon: "🎭", nama: "Pesta kebudayaan & kesenian", kos: 4000, cd: 5, teks: "Sokongan kaum lain & Cina", k: (m) => _kaum({ lain: 0.1 * m, cina: 0.05 * m, india: 0.05 * m }) },
  { kat: "budaya", id: "larian", ikon: "🏅", nama: "Larian amal", kos: 2500, cd: 4, teks: "Tabung parti & ahli baru", k: (m) => { masukDana(Math.round(3000 * m), "larian amal", true); ahliBaru(Math.round(3 * m)); } },
  { kat: "budaya", id: "nasyid", ikon: "🎶", nama: "Pertandingan nasyid & seni khat", kos: 2000, cd: 4, teks: "Sokongan Melayu & ahli baru", k: (m) => { _kaum({ melayu: 0.08 * m }); ahliBaru(Math.round(3 * m)); } },
  { kat: "budaya", id: "esukan", ikon: "🎮", nama: "Kejohanan e-sukan belia", kos: 2000, cd: 3, teks: "Ahli baru & tular", k: (m) => { ahliBaru(Math.round(4 * m)); _vir(0.5 * m); } },
  // Jabatan
  { kat: "jabatan", id: "dataAhli", ikon: "🗂️", nama: "Kemas kini pangkalan data ahli", kos: 1500, cd: 3, teks: "Ahli baru & XP Data", k: (m) => { ahliBaru(Math.round(3 * m)); xp("data", 10); } },
  { kat: "jabatan", id: "digital", ikon: "💻", nama: "Latihan digital & aplikasi parti", kos: 2500, cd: 4, teks: "Tular & XP Teknologi", k: (m) => { _vir(0.6 * m); xp("teknologi", 12); } },
  { kat: "jabatan", id: "selaras", ikon: "🧭", nama: "Mesyuarat penyelarasan antara Lajnah", kos: 1000, cd: 2, teks: "Pengaruh & hubungan gabungan", k: (m) => { tambahPengaruh(0.25 * m); ubahHub(0.3 * m); } },
  { kat: "jabatan", id: "kajian", ikon: "🔬", nama: "Kajian dasar & penerbitan kertas putih", kos: 4000, cd: 6, teks: "Pengaruh besar", k: (m) => { tambahPengaruh(0.5 * m); xp("ekonomi", 8); } },
];
function aktivitiUntuk(L) { return AKTIVITI_LAJNAH.filter((a) => a.kat === L.kat || a.kat === "umum"); }
const kosAktL = (a, lv) => Math.round(a.kos * SKALA_KOS_L[lv]);
function jalanAktivitiL(lv, aid) {
  const r = jl().lajnah[lv]; if (!r) return;
  const L = infoL(r.l), J = infoJL(r.jaw), a = AKTIVITI_LAJNAH.find((x) => x.id === aid); if (!a) return;
  const cd = `al_${lv}_${aid}`;
  if (sejukLagi(cd, a.cd)) return render();
  if (!bayar(kosAktL(a, lv), $("#pl-src-" + lv)?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const m = FAKTOR_LV[lv] * (0.5 + J.r) * naik(L.skill[0], 0.06);
  const nota = (typeof (_n = a.k(m)) === "string" ? _n : "");
  L.skill.forEach((s) => xp(s, 10)); tambahPengaruh(0.1 * FAKTOR_LV[lv]);
  log(`${a.ikon} ${a.nama} (${namaLajnah(L)} ${namaPeringkat(lv)}) berjaya: ${a.teks}.${nota}`, "baik");
  simpan(); render();
}

// ---------- 3. Cawangan ----------
const JWT_CAW = [
  { id: "ketua", nama: "Ketua Cawangan", e: 6500, sukar: 30, skill: ["organisasi", "kepimpinan"], teks: "DM cawangan +0.08 & 2 ahli baru seminggu", k: (i) => { S.bonus[i] += 0.08; ahliBaru(2); } },
  { id: "naib", nama: "Naib Ketua Cawangan", e: 5800, sukar: 15, skill: ["organisasi"], teks: "DM cawangan +0.05 seminggu", k: (i) => (S.bonus[i] += 0.05) },
  { id: "su", nama: "Setiausaha Cawangan", e: 5800, sukar: 15, skill: ["pentadbiran"], teks: "DM cawangan +0.04 & +2 XP Pentadbiran", k: (i) => { S.bonus[i] += 0.04; xp("pentadbiran", 2); } },
  { id: "bendahari", nama: "Bendahari Cawangan", e: 5600, sukar: 10, skill: ["kewangan"], teks: "Tabung parti +RM300 seminggu", k: () => masukDana(300, "yuran cawangan", true) },
  { id: "unitPengundi", nama: "Ketua Unit Pengundi (UPU)", e: 5600, sukar: 10, skill: ["pengundi", "data"], teks: "DM cawangan +0.07 & +2 XP Daftar Pengundi", k: (i) => { S.bonus[i] += 0.07; xp("pengundi", 2); } },
  { id: "penerangan", nama: "Ketua Penerangan Cawangan", e: 5400, sukar: 5, skill: ["pidato", "media"], teks: "DM cawangan +0.04 & tular +0.05", k: (i) => { S.bonus[i] += 0.04; S.viral = clamp(S.viral + 0.05, -50, 50); } },
  { id: "kebajikan", nama: "Ketua Kebajikan Cawangan", e: 5400, sukar: 5, skill: ["kebajikan"], teks: "DM cawangan +0.06 seminggu", k: (i) => (S.bonus[i] += 0.06) },
  { id: "ajk", nama: "AJK Cawangan", e: 5000, sukar: -25, skill: ["organisasi"], teks: "DM cawangan +0.02 seminggu", k: (i) => (S.bonus[i] += 0.02) },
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
// Aktiviti cawangan: kesan tertumpu pada DM cawangan sendiri
const _dmCaw = (v) => { const i = S.jl?.caw?.dm; if (DM[i]) S.bonus[i] += v; };
const AKTIVITI_CAW = [
  { id: "mesyAgungC", ikon: "🗓️", nama: "Mesyuarat agung tahunan cawangan", kos: 800, cd: 12, teks: "DM cawangan +0.6 & ahli baru", k: (m) => { _dmCaw(0.6 * m); ahliBaru(Math.round(4 * m)); } },
  { id: "mesyBulananC", ikon: "📋", nama: "Mesyuarat bulanan AJK cawangan", kos: 200, cd: 4, teks: "DM cawangan +0.2 & pengaruh", k: (m) => { _dmCaw(0.2 * m); tambahPengaruh(0.05 * m); } },
  { id: "gotongC", ikon: "🧹", nama: "Gotong-royong kampung / taman", kos: 600, cd: 2, teks: "DM cawangan +0.4", k: (m) => _dmCaw(0.4 * m) },
  { id: "rumahC", ikon: "🚪", nama: "Ziarah rumah ke rumah", kos: 300, cd: 2, teks: "DM cawangan +0.45 & XP Daftar Pengundi", k: (m) => { _dmCaw(0.45 * m); xp("pengundi", 4); } },
  { id: "kenduriC", ikon: "🍛", nama: "Jamuan rakyat & kenduri kesyukuran", kos: 1500, cd: 4, teks: "DM cawangan +0.7", k: (m) => _dmCaw(0.7 * m) },
  { id: "usrahC", ikon: "📖", nama: "Usrah & tazkirah cawangan", kos: 200, cd: 2, teks: "Ahli baru & integriti", k: (m) => { ahliBaru(Math.round(2 * m)); _int(0.05 * m); } },
  { id: "yasinC", ikon: "🕌", nama: "Majlis bacaan Yasin & tahlil", kos: 400, cd: 2, teks: "DM cawangan +0.3 & sokongan Melayu", k: (m) => { _dmCaw(0.3 * m); _kaum({ melayu: 0.03 * m }); } },
  { id: "ceramahKecil", ikon: "🎤", nama: "Ceramah kelompok (kecil) di DM", kos: 800, cd: 3, teks: "DM cawangan +0.5 & tular", k: (m) => { _dmCaw(0.5 * m); _vir(0.2 * m); } },
  { id: "semakDaftar", ikon: "📝", nama: "Semakan & kemas kini daftar pengundi DM", kos: 300, cd: 4, teks: "DM cawangan +0.4 & XP Data", k: (m) => { _dmCaw(0.4 * m); xp("data", 5); } },
  { id: "yuranC", ikon: "💰", nama: "Kutipan yuran & derma ahli", kos: 100, cd: 4, teks: "Tabung parti bertambah", k: (m) => masukDana(Math.round(800 * m), "kutipan yuran cawangan", true) },
  { id: "sukanekaC", ikon: "🏃", nama: "Sukaneka & hari keluarga kampung", kos: 1200, cd: 6, teks: "DM cawangan +0.5 & ahli baru", k: (m) => { _dmCaw(0.5 * m); ahliBaru(Math.round(3 * m)); } },
  { id: "asnafC", ikon: "🤲", nama: "Bantuan barangan dapur kepada asnaf DM", kos: 1500, cd: 3, teks: "DM cawangan +0.6", k: (m) => { _dmCaw(0.6 * m); xp("kebajikan", 4); } },
  { id: "kematianC", ikon: "⚱️", nama: "Khairat kematian & ziarah keluarga arwah", kos: 500, cd: 2, teks: "DM cawangan +0.35 & integriti", k: (m) => { _dmCaw(0.35 * m); _int(0.05 * m); } },
  { id: "pacaC", ikon: "🗳️", nama: "Latihan PACA & ejen saluran DM", kos: 700, cd: 6, teks: "DM cawangan +0.3 & jentera (peluang)", k: (m) => { _dmCaw(0.3 * m); return _jent(0.25); } },
  { id: "tuisyenC", ikon: "✏️", nama: "Kelas tuisyen & fardu ain anak-anak", kos: 800, cd: 4, teks: "DM cawangan +0.4 & ahli baru", k: (m) => { _dmCaw(0.4 * m); ahliBaru(Math.round(2 * m)); } },
];
function jalanAktivitiC(aid) {
  const r = jl().caw, a = AKTIVITI_CAW.find((x) => x.id === aid); if (!r || !a) return;
  const cd = "ac_" + aid;
  if (sejukLagi(cd, a.cd)) return render();
  if (!bayar(a.kos, $("#caw-src")?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const m = clamp(infoCaw(r.jaw).e / 800, 0.3, 1) * naik("organisasi", 0.06);
  const nota = (typeof (_n = a.k(m)) === "string" ? _n : "");
  xp("organisasi", 5); infoCaw(r.jaw).skill.forEach((s) => xp(s, 3));
  log(`${a.ikon} ${a.nama} (Cawangan ${namaCawangan()}) berjaya: ${a.teks}.${nota}`, "baik");
  simpan(); render();
}
function letakCaw() { const r = jl().caw; if (!r) return; S.jl.caw = null; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }

// ---------- 4. Dewan (sayap) ----------
// untuk = jenis Dewan (syarat sayap: pemuda / wanita / puteri / ulama); tiada = semua Dewan
const JWT_DEWAN = [
  { id: "su", nama: "Setiausaha", r: 0.6, sukar: 25, skill: ["pentadbiran", "organisasi"] },
  { id: "penolongSU", nama: "Penolong Setiausaha", r: 0.4, sukar: 5, skill: ["pentadbiran"] },
  { id: "bendahari", nama: "Bendahari", r: 0.5, sukar: 15, skill: ["kewangan", "dana"] },
  { id: "penolongBendahari", nama: "Penolong Bendahari", r: 0.35, sukar: 0, skill: ["kewangan"] },
  { id: "penerangan", nama: "Ketua Penerangan", r: 0.45, sukar: 10, skill: ["pidato", "media"] },
  { id: "pengarahPR", nama: "Pengarah Pilihan Raya", r: 0.5, sukar: 20, skill: ["strategi", "pengundi"] },
  { id: "pengarahProgram", nama: "Pengarah Program", r: 0.45, sukar: 10, skill: ["organisasi", "kepimpinan"] },
  { id: "media", nama: "Ketua Unit Media & Digital", r: 0.4, sukar: 5, skill: ["media", "visual"] },
  { id: "tarbiyah", nama: "Ketua Lajnah Tarbiyah", r: 0.4, sukar: 10, skill: ["dakwah", "kepimpinan"] },
  { id: "ekonomi", nama: "Ketua Lajnah Ekonomi", r: 0.4, sukar: 10, skill: ["ekonomi", "perniagaan"] },
  { id: "kebajikan", nama: "Ketua Lajnah Kebajikan", r: 0.4, sukar: 10, skill: ["kebajikan", "sukarelawan"] },
  { id: "pendidikan", nama: "Ketua Lajnah Pendidikan", r: 0.4, sukar: 10, skill: ["pendidikan", "pidato"] },
  { id: "perpaduan", nama: "Ketua Lajnah Perpaduan", r: 0.4, sukar: 10, skill: ["bahasa", "budaya"] },
  { id: "antarabangsa", nama: "Ketua Lajnah Antarabangsa", r: 0.4, sukar: 15, skill: ["antarabangsa", "rundingan"] },
  { id: "ajk", nama: "AJK", r: 0.3, sukar: -20, skill: ["organisasi"] },
  { id: "pelaksana", nama: "Ahli Pelaksana", r: 0.2, sukar: -35, skill: ["organisasi"] },
  // Pemuda
  { id: "amal", nama: "Ketua Unit Amal", untuk: ["pemuda"], r: 0.5, sukar: 15, skill: ["sukarelawan", "keselamatan"] },
  { id: "keselamatan", nama: "Ketua Unit Keselamatan & Kawalan Majlis", untuk: ["pemuda"], r: 0.4, sukar: 10, skill: ["keselamatan", "stamina"] },
  { id: "mahasiswa", nama: "Ketua Biro Mahasiswa & Kampus", untuk: ["pemuda", "puteri"], r: 0.4, sukar: 10, skill: ["belia", "debat"] },
  { id: "sukan", nama: "Ketua Biro Sukan & Rekreasi", untuk: ["pemuda", "puteri"], r: 0.4, sukar: 5, skill: ["stamina", "belia"] },
  { id: "usahawanMuda", nama: "Ketua Biro Usahawan Muda", untuk: ["pemuda", "puteri"], r: 0.4, sukar: 10, skill: ["perniagaan", "teknologi"] },
  { id: "kreatif", nama: "Ketua Biro Seni & Industri Kreatif", untuk: ["pemuda", "puteri"], r: 0.35, sukar: 5, skill: ["visual", "budaya"] },
  // Wanita / Muslimat / Puteri
  { id: "keluarga", nama: "Ketua Biro Pembangunan Keluarga", untuk: ["wanita"], r: 0.45, sukar: 10, skill: ["wanita", "kebajikan"] },
  { id: "kesihatanW", nama: "Ketua Biro Kesihatan Wanita & Kanak-kanak", untuk: ["wanita", "puteri"], r: 0.4, sukar: 10, skill: ["kesihatan", "wanita"] },
  { id: "remaja", nama: "Ketua Biro Remaja Puteri", untuk: ["wanita"], r: 0.35, sukar: 5, skill: ["belia", "wanita"] },
  { id: "usahawanita", nama: "Ketua Biro Usahawanita", untuk: ["wanita", "puteri"], r: 0.4, sukar: 10, skill: ["perniagaan", "wanita"] },
  { id: "tadika", nama: "Pengarah Tadika & Pendidikan Awal", untuk: ["wanita"], r: 0.4, sukar: 10, skill: ["pendidikan", "agama"] },
  // Muslimat Muda (Ameerah) / Puteri
  { id: "ameerahKampus", nama: "Ketua Biro Ameerah Kampus & Siswi", untuk: ["puteri"], r: 0.4, sukar: 10, skill: ["belia", "wanita"] },
  { id: "ameerahDakwah", nama: "Ketua Biro Dakwah Remaja", untuk: ["puteri"], r: 0.4, sukar: 10, skill: ["dakwah", "media"] },
  // Ulama
  { id: "syariah", nama: "Ketua Biro Penyelidikan Syariah & Fatwa", untuk: ["ulama"], r: 0.5, sukar: 25, skill: ["agama", "undang"] },
  { id: "pondok", nama: "Ketua Biro Pondok & Tahfiz", untuk: ["ulama"], r: 0.45, sukar: 15, skill: ["agama", "pendidikan"] },
  { id: "masjid", nama: "Ketua Biro Dakwah Masjid & Surau", untuk: ["ulama"], r: 0.45, sukar: 15, skill: ["dakwah", "pidato"] },
  { id: "zakat", nama: "Ketua Biro Zakat, Wakaf & Baitulmal", untuk: ["ulama"], r: 0.45, sukar: 15, skill: ["kewangan", "agama"] },
  { id: "muzakarah", nama: "Setiausaha Muzakarah Ulama", untuk: ["ulama"], r: 0.5, sukar: 20, skill: ["agama", "debat"] },
  { id: "mufti", nama: "Ketua Biro Istinbat & Pandangan Hukum", untuk: ["ulama"], r: 0.55, sukar: 30, skill: ["agama", "penyelidikan"] },
  { id: "tarbiyahU", nama: "Ketua Biro Tarbiyah & Usrah Ulama", untuk: ["ulama"], r: 0.45, sukar: 15, skill: ["dakwah", "pendidikan"] },
  { id: "imam", nama: "Ketua Biro Imam, Bilal & Pegawai Masjid", untuk: ["ulama"], r: 0.4, sukar: 10, skill: ["agama", "kebajikan"] },
  { id: "halal", nama: "Ketua Biro Halal & Ekonomi Islam", untuk: ["ulama"], r: 0.45, sukar: 15, skill: ["ekonomi", "agama"] },
  { id: "dakwahNM", nama: "Ketua Biro Dakwah Non-Muslim & Saudara Baru", untuk: ["ulama"], r: 0.45, sukar: 15, skill: ["dakwah", "bahasa"] },
  { id: "kitab", nama: "Ketua Biro Penerbitan Kitab & Risalah", untuk: ["ulama"], r: 0.4, sukar: 10, skill: ["penulisan", "agama"] },
  { id: "pengajianTinggi", nama: "Ketua Biro Ulama Muda & Pengajian Tinggi", untuk: ["ulama"], r: 0.4, sukar: 10, skill: ["pendidikan", "belia"] },
  { id: "jenazah", nama: "Ketua Biro Pengurusan Jenazah & Khairat", untuk: ["ulama"], r: 0.35, sukar: 5, skill: ["kebajikan", "agama"] },
  { id: "ruqyah", nama: "Ketua Biro Rawatan Islam & Ruqyah Syar'iyyah", untuk: ["ulama"], r: 0.35, sukar: 10, skill: ["agama", "kesihatan"] },
  { id: "falak", nama: "Ketua Biro Falak & Kalendar Islam", untuk: ["ulama"], r: 0.35, sukar: 15, skill: ["agama", "penyelidikan"] },
  { id: "antarabangsaU", nama: "Ketua Biro Hubungan Ulama Antarabangsa", untuk: ["ulama"], r: 0.45, sukar: 20, skill: ["antarabangsa", "agama"] },
  // DHPP (ahli bersekutu bukan Islam)
  { id: "hubKaum", nama: "Ketua Biro Hubungan Masyarakat Cina", untuk: ["pendukung"], r: 0.45, sukar: 10, skill: ["bahasa", "budaya"] },
  { id: "hubIndia", nama: "Ketua Biro Hubungan Masyarakat India", untuk: ["pendukung"], r: 0.45, sukar: 10, skill: ["bahasa", "budaya"] },
  { id: "hubPribumi", nama: "Ketua Biro Orang Asli & Bumiputera Sabah-Sarawak", untuk: ["pendukung"], r: 0.4, sukar: 10, skill: ["luarBandar", "budaya"] },
  { id: "dialogAgama", nama: "Ketua Biro Dialog Antara Agama", untuk: ["pendukung"], r: 0.45, sukar: 15, skill: ["rundingan", "bahasa"] },
  { id: "niaga", nama: "Ketua Biro Peniaga & Dewan Perniagaan", untuk: ["pendukung"], r: 0.45, sukar: 15, skill: ["perniagaan", "rangkaian"] },
  { id: "estet", nama: "Ketua Biro Pekerja Estet & Kilang", untuk: ["pendukung"], r: 0.4, sukar: 10, skill: ["pekerja", "kebajikan"] },
  { id: "sekolahV", nama: "Ketua Biro Sekolah Vernakular & Pendidikan", untuk: ["pendukung"], r: 0.4, sukar: 10, skill: ["pendidikan", "bahasa"] },
  { id: "mediaV", nama: "Ketua Unit Media Bahasa Cina & Tamil", untuk: ["pendukung"], r: 0.4, sukar: 10, skill: ["media", "bahasa"] },
];
const infoDW = (id) => JWT_DEWAN.find((j) => j.id === id);
const jenisDewan = (sid) => sayap(sid)?.syarat || "lain";
const jawDewanUntuk = (sid) => JWT_DEWAN.filter((j) => !j.untuk || j.untuk.includes(jenisDewan(sid)));
function sayapLayak() { return (templat()?.sayap || []).filter((s) => s.id !== "induk" && layakSayap(s)); }
const asasDewan = (s) => s.nama.replace(/\s+(Kawasan|Bahagian|Cabang|Daerah|Zon|Divisyen)$/i, "");
function namaDewan(sid, lv) {
  const s = sayap(sid); if (!s) return sid;
  return lv === "kawasan" ? `${s.nama} ${S.kerusi.pnama}` : `${asasDewan(s)} ${lv === "pusat" ? "Pusat" : `Negeri ${S.kerusi.nnama}`}`;
}
// Satu jawatan Dewan bagi setiap peringkat (migrasi daripada S.jl.dewan lama)
function dewanSaya() {
  S.jl.dewanLv ??= {};
  if (S.jl.dewan) { S.jl.dewanLv[S.jl.dewan.lv] ??= S.jl.dewan; S.jl.dewan = null; }
  return S.jl.dewanLv;
}
function mohonDewan() {
  const sid = $("#dw-sayap")?.value, lv = $("#dw-lv")?.value, id = $("#dw-jaw")?.value;
  if (!sid || !lv || !id) return;
  if (jl().dewanLv[lv]) return toast("Anda sudah memegang jawatan Dewan di peringkat ini.");
  const J = infoDW(id); if (J.untuk && !J.untuk.includes(jenisDewan(sid))) return toast("Jawatan ini tiada dalam Dewan tersebut.");
  if (sejukLagi("jl_dewan_" + lv, 2)) return;
  if (!bayar(KOS_MOHON[lv], "sendiri")) { delete S.cd["jl_dewan_" + lv]; return render(); }
  if (Math.random() * 100 < peluangMohon(lv, J.sukar, J.skill)) {
    S.jl.dewanLv[lv] = { s: sid, lv, jaw: id, penggal: S.pemilihan, parti: S.parti, nama: `${J.nama.replace("Lajnah", kataLajnah())} ${namaDewan(sid, lv)}` };
    log(`📋 Anda dilantik sebagai ${S.jl.dewanLv[lv].nama}. Elaun ${RM(elaunDewan(S.jl.dewanLv[lv]))} seminggu.`, "baik penting");
  } else log(`❌ Permohonan ${J.nama} ${namaDewan(sid, lv)} tidak berjaya.`, "buruk");
  simpan(); render();
}
const TAMBAH_DEWAN = { kawasan: 0, negeri: 1000, pusat: 2500 };
function elaunDewan(r) { return eMin(ELAUN_MIN + TAMBAH_DEWAN[r.lv] + 3000 * infoDW(r.jaw).r); }
function letakDewan(lv) { const r = jl().dewanLv[lv]; if (!r) return; delete S.jl.dewanLv[lv]; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }

// Aktiviti Dewan: umum (semua Dewan) + khusus ikut jenis Dewan
const AKTIVITI_DEWAN = [
  { untuk: null, id: "mesyD", ikon: "🗓️", nama: "Mesyuarat jawatankuasa Dewan", kos: 500, cd: 2, teks: "Pengaruh & XP", k: (m) => tambahPengaruh(0.15 * m) },
  { untuk: null, id: "rekrut", ikon: "🙋", nama: "Kempen rekrut ahli Dewan", kos: 1500, cd: 3, teks: "Ramai ahli baru", k: (m) => ahliBaru(Math.round(6 * m)) },
  { untuk: null, id: "ceramahD", ikon: "📢", nama: "Ceramah & forum Dewan", kos: 2500, cd: 3, teks: "Sokongan semua DM & tular", k: (m) => { _sk(0.08 * m); _vir(0.8 * m); } },
  { untuk: null, id: "konvensyen", ikon: "🏟️", nama: "Konvensyen / perhimpunan tahunan Dewan", kos: 8000, cd: 12, teks: "Pengaruh besar, ahli baru & tular", k: (m) => { tambahPengaruh(0.8 * m); ahliBaru(Math.round(10 * m)); _vir(2 * m); } },
  { untuk: null, id: "dermaD", ikon: "💰", nama: "Kutipan dana Dewan", kos: 300, cd: 3, teks: "Tabung parti bertambah", k: (m) => masukDana(Math.round(1500 * m), "kutipan dana Dewan", true) },
  { untuk: null, id: "lawatanD", ikon: "🚌", nama: "Lawatan kerja & ziarah Dewan negeri lain", kos: 3000, cd: 6, teks: "Pengaruh & hubungan gabungan", k: (m) => { tambahPengaruh(0.3 * m); ubahHub(0.3 * m); } },
  // Pemuda
  { untuk: ["pemuda"], id: "amalBencana", ikon: "🦺", nama: "Unit Amal: misi bantuan banjir", kos: 4000, cd: 4, teks: "Sokongan semua DM naik", k: (m) => { _sk(0.15 * m); xp("sukarelawan", 10); } },
  { untuk: ["pemuda"], id: "kawalan", ikon: "🛡️", nama: "Unit Amal: kawalan keselamatan ceramah besar", kos: 2000, cd: 3, teks: "Jentera & pengaruh", k: (m) => { tambahPengaruh(0.2 * m); return _jent(0.4); } },
  { untuk: ["pemuda", "puteri"], id: "futsalP", ikon: "⚽", nama: "Liga futsal & bola sepak belia", kos: 3000, cd: 3, teks: "Ramai ahli baru (belia)", k: (m) => { ahliBaru(Math.round(7 * m)); xp("belia", 8); } },
  { untuk: ["pemuda", "puteri"], id: "motor", ikon: "🏍️", nama: "Konvoi motosikal & program rempit insaf", kos: 2000, cd: 4, teks: "Ahli baru & tular", k: (m) => { ahliBaru(Math.round(4 * m)); _vir(1 * m); } },
  { untuk: ["pemuda", "puteri"], id: "kampus", ikon: "🎓", nama: "Program mahasiswa & debat kampus", kos: 2500, cd: 4, teks: "Ahli baru & XP Debat", k: (m) => { ahliBaru(Math.round(4 * m)); xp("debat", 10); } },
  { untuk: ["pemuda", "puteri"], id: "kerjaya", ikon: "💼", nama: "Karnival kerjaya & usahawan muda", kos: 4000, cd: 5, teks: "Sokongan semua DM & tabung", k: (m) => { _sk(0.08 * m); masukDana(Math.round(2000 * m), "karnival usahawan muda", true); } },
  { untuk: ["pemuda", "puteri"], id: "esukanP", ikon: "🎮", nama: "Kejohanan e-sukan", kos: 2000, cd: 3, teks: "Ahli baru & tular", k: (m) => { ahliBaru(Math.round(4 * m)); _vir(0.8 * m); } },
  { untuk: ["pemuda"], id: "himpunan", ikon: "✊", nama: "Himpunan aman / demonstrasi isu rakyat", kos: 3000, cd: 6, teks: "Tular besar tetapi berisiko", k: (m) => { _vir(3 * m); if (Math.random() < 0.25) { _int(-1); return " Ada laporan polis dibuat (integriti -1)."; } tambahPengaruh(0.3 * m); } },
  { untuk: ["pemuda", "puteri"], id: "jamming", ikon: "🎸", nama: "Konsert amal & jamming belia", kos: 3500, cd: 5, teks: "Tabung parti & ahli baru", k: (m) => { masukDana(Math.round(2500 * m), "konsert amal", true); ahliBaru(Math.round(3 * m)); } },
  // Wanita / Muslimat / Puteri
  { untuk: ["wanita"], id: "kelasMasak", ikon: "🍳", nama: "Kelas masakan & kraftangan ibu tunggal", kos: 1500, cd: 3, teks: "Sokongan semua DM", k: (m) => { _sk(0.08 * m); xp("wanita", 8); } },
  { untuk: ["wanita", "puteri"], id: "saringan", ikon: "🩺", nama: "Saringan kanser payudara & kesihatan wanita", kos: 3000, cd: 4, teks: "Sokongan semua DM & integriti", k: (m) => { _sk(0.1 * m); _int(0.1 * m); } },
  { untuk: ["wanita"], id: "ibuTunggal", ikon: "🤱", nama: "Bantuan ibu tunggal & anak yatim", kos: 3000, cd: 3, teks: "Sokongan semua DM", k: (m) => { _sk(0.12 * m); xp("kebajikan", 8); } },
  { untuk: ["wanita", "puteri"], id: "bazarW", ikon: "🛍️", nama: "Bazar usahawanita", kos: 2500, cd: 3, teks: "Tabung parti & sokongan", k: (m) => { masukDana(Math.round(3000 * m), "bazar usahawanita", true); _sk(0.03 * m); } },
  { untuk: ["wanita"], id: "tadikaP", ikon: "🧒", nama: "Program tadika & pendidikan awal kanak-kanak", kos: 3000, cd: 5, teks: "Sokongan semua DM & ahli baru", k: (m) => { _sk(0.08 * m); ahliBaru(Math.round(3 * m)); } },
  { untuk: ["wanita"], id: "tazkirahW", ikon: "📖", nama: "Kuliah muslimat & majlis ilmu wanita", kos: 1000, cd: 2, teks: "Sokongan Melayu", k: (m) => _kaum({ melayu: 0.1 * m }) },
  { untuk: ["wanita", "puteri"], id: "rumahKe", ikon: "🏠", nama: "Ziarah rumah ke rumah suri rumah", kos: 1500, cd: 2, teks: "Sokongan semua DM", k: (m) => _sk(0.1 * m) },
  { untuk: ["puteri"], id: "kecantikan", ikon: "💄", nama: "Bengkel keyakinan diri & kerjaya wanita muda", kos: 2000, cd: 4, teks: "Ahli baru & tular", k: (m) => { ahliBaru(Math.round(4 * m)); _vir(0.6 * m); } },
  { untuk: ["puteri"], id: "usrahAmeerah", ikon: "🌸", nama: "Usrah & halaqah remaja puteri", kos: 800, cd: 2, teks: "Ahli baru & sokongan Melayu", k: (m) => { ahliBaru(Math.round(3 * m)); _kaum({ melayu: 0.05 * m }); } },
  { untuk: ["puteri"], id: "siswi", ikon: "🎓", nama: "Program siswi & pelajar IPT", kos: 2000, cd: 4, teks: "Ahli baru & tular", k: (m) => { ahliBaru(Math.round(5 * m)); _vir(0.5 * m); } },
  { untuk: ["puteri"], id: "kemRemaja", ikon: "⛺", nama: "Kem jati diri remaja puteri", kos: 3000, cd: 6, teks: "Ramai ahli baru & integriti", k: (m) => { ahliBaru(Math.round(6 * m)); _int(0.1 * m); } },
  // Ulama
  { untuk: ["ulama"], id: "muzakarahU", ikon: "🕌", nama: "Muzakarah & seminar ulama", kos: 3000, cd: 4, teks: "Pengaruh & XP Agama", k: (m) => { tambahPengaruh(0.3 * m); xp("agama", 12); } },
  { untuk: ["ulama"], id: "tahfiz", ikon: "📿", nama: "Majlis khatam & graduasi tahfiz", kos: 2500, cd: 4, teks: "Sokongan Melayu & integriti", k: (m) => { _kaum({ melayu: 0.12 * m }); _int(0.15 * m); } },
  { untuk: ["ulama"], id: "kuliahU", ikon: "🎙️", nama: "Siri kuliah ulama di masjid & surau", kos: 1000, cd: 2, teks: "Sokongan Melayu naik", k: (m) => _kaum({ melayu: 0.14 * m }) },
  { untuk: ["ulama"], id: "zakatU", ikon: "🤲", nama: "Agihan zakat & wakaf kepada asnaf", kos: 4000, cd: 4, teks: "Sokongan semua DM & Melayu", k: (m) => { _sk(0.1 * m); _kaum({ melayu: 0.06 * m }); } },
  { untuk: ["ulama"], id: "fatwa", ikon: "📜", nama: "Kenyataan pandangan syarak isu semasa", kos: 500, cd: 3, teks: "Tular & pengaruh (kadangkala kontroversi)", k: (m) => { if (Math.random() < 0.2) { _vir(-1); return " Kenyataan dikritik media (tular -1)."; } _vir(1 * m); tambahPengaruh(0.2 * m); } },
  { untuk: ["ulama"], id: "pondokU", ikon: "🏫", nama: "Ziarah pondok & sumbangan pusat tahfiz", kos: 2500, cd: 4, teks: "Sokongan Melayu & ahli baru", k: (m) => { _kaum({ melayu: 0.08 * m }); ahliBaru(Math.round(3 * m)); } },
  // Dewan lain (contoh dewan penyokong bukan Islam / lain-lain)
  { untuk: ["ulama"], id: "qiyam", ikon: "🌙", nama: "Qiyamullail & tazkirah perdana", kos: 1500, cd: 3, teks: "Integriti & sokongan Melayu", k: (m) => { _int(0.1 * m); _kaum({ melayu: 0.06 * m }); } },
  { untuk: ["ulama"], id: "talaqqi", ikon: "📘", nama: "Kelas talaqqi kitab turath", kos: 1200, cd: 3, teks: "XP Agama besar & ahli baru", k: (m) => { xp("agama", 15); ahliBaru(Math.round(2 * m)); } },
  { untuk: ["ulama"], id: "multaqa", ikon: "🤝", nama: "Multaqa ulama & imam se-negeri", kos: 5000, cd: 8, teks: "Pengaruh besar & sokongan Melayu", k: (m) => { tambahPengaruh(0.6 * m); _kaum({ melayu: 0.08 * m }); } },
  { untuk: ["ulama"], id: "kursusImam", ikon: "🎓", nama: "Kursus kepimpinan imam & bilal", kos: 2500, cd: 4, teks: "Jentera & sokongan Melayu", k: (m) => { _kaum({ melayu: 0.05 * m }); return _jent(0.35); } },
  { untuk: ["ulama"], id: "dakwahNMU", ikon: "🕊️", nama: "Dakwah mesra & ziarah saudara baru", kos: 2000, cd: 4, teks: "Sokongan bukan Melayu & integriti", k: (m) => { _kaum({ cina: 0.05 * m, india: 0.05 * m, lain: 0.06 * m }); _int(0.05 * m); } },
  { untuk: ["ulama"], id: "jenazahU", ikon: "⚱️", nama: "Kursus pengurusan jenazah & khairat kematian", kos: 1500, cd: 3, teks: "Sokongan semua DM", k: (m) => { _sk(0.08 * m); xp("kebajikan", 6); } },
  { untuk: ["ulama"], id: "ruqyahU", ikon: "💧", nama: "Klinik rawatan Islam percuma", kos: 2000, cd: 3, teks: "Sokongan Melayu & tular", k: (m) => { _kaum({ melayu: 0.07 * m }); _vir(0.4 * m); } },
  { untuk: ["ulama"], id: "risalah", ikon: "📚", nama: "Terbit risalah & buku tafsir ringkas", kos: 3000, cd: 6, teks: "Tular & XP Penulisan", k: (m) => { _vir(0.8 * m); xp("penulisan", 10); } },
  { untuk: ["ulama"], id: "debatU", ikon: "⚖️", nama: "Wacana hukum & isu semasa di kampus", kos: 2000, cd: 4, teks: "Ahli baru belia & XP Debat", k: (m) => { ahliBaru(Math.round(4 * m)); xp("debat", 8); } },
  { untuk: ["ulama"], id: "falakU", ikon: "🔭", nama: "Cerapan anak bulan & program falak", kos: 1500, cd: 8, teks: "Tular & pengaruh", k: (m) => { _vir(0.6 * m); tambahPengaruh(0.15 * m); } },
  { untuk: ["ulama"], id: "korban", ikon: "🐄", nama: "Ibadah korban & akikah perdana", kos: 6000, cd: 12, teks: "Sokongan semua DM besar", k: (m) => { _sk(0.2 * m); _kaum({ melayu: 0.06 * m }); } },
  { untuk: ["ulama"], id: "musabaqah", ikon: "🏆", nama: "Musabaqah tilawah & hafazan al-Quran", kos: 3500, cd: 6, teks: "Ahli baru & sokongan Melayu", k: (m) => { ahliBaru(Math.round(5 * m)); _kaum({ melayu: 0.08 * m }); } },
  { untuk: ["ulama"], id: "halalU", ikon: "✅", nama: "Bimbingan pensijilan halal peniaga kecil", kos: 2500, cd: 5, teks: "Sokongan semua DM & tabung", k: (m) => { _sk(0.06 * m); masukDana(Math.round(1500 * m), "bimbingan halal", true); } },
  { untuk: ["ulama"], id: "ijtimak", ikon: "🌍", nama: "Ijtimak ulama antarabangsa", kos: 8000, cd: 12, teks: "Pengaruh besar & hubungan gabungan", k: (m) => { tambahPengaruh(0.9 * m); ubahHub(0.3 * m); } },
  // DHPP: ahli bersekutu bukan Islam
  { untuk: ["pendukung"], id: "cny", ikon: "🧧", nama: "Rumah terbuka Tahun Baru Cina", kos: 3000, cd: 6, teks: "Sokongan Cina naik", k: (m) => _kaum({ cina: 0.18 * m }) },
  { untuk: ["pendukung"], id: "deepavali", ikon: "🪔", nama: "Rumah terbuka Deepavali", kos: 3000, cd: 6, teks: "Sokongan India naik", k: (m) => _kaum({ india: 0.18 * m }) },
  { untuk: ["pendukung"], id: "gawai", ikon: "🌾", nama: "Sambutan Gawai / Kaamatan bersama komuniti", kos: 2500, cd: 6, teks: "Sokongan bumiputera lain naik", k: (m) => _kaum({ lain: 0.18 * m }) },
  { untuk: ["pendukung"], id: "dialogA", ikon: "🕊️", nama: "Forum dialog antara agama", kos: 2000, cd: 4, teks: "Sokongan bukan Melayu & integriti", k: (m) => { _kaum({ cina: 0.06 * m, india: 0.06 * m, lain: 0.06 * m }); _int(0.1 * m); } },
  { untuk: ["pendukung"], id: "tokong", ikon: "⛩️", nama: "Ziarah rumah ibadat & persatuan kaum", kos: 1500, cd: 3, teks: "Sokongan bukan Melayu", k: (m) => _kaum({ cina: 0.07 * m, india: 0.07 * m, lain: 0.05 * m }) },
  { untuk: ["pendukung"], id: "kopitiam", ikon: "☕", nama: "Sembang kopitiam & dialog peniaga", kos: 1000, cd: 2, teks: "Sokongan Cina & XP Rangkaian", k: (m) => { _kaum({ cina: 0.08 * m }); xp("rangkaian", 6); } },
  { untuk: ["pendukung"], id: "estetP", ikon: "🏭", nama: "Klinik bantuan pekerja estet & kilang", kos: 2500, cd: 4, teks: "Sokongan India & semua DM", k: (m) => { _kaum({ india: 0.1 * m }); _sk(0.04 * m); } },
  { untuk: ["pendukung"], id: "tuisyen", ikon: "📝", nama: "Tuisyen percuma murid sekolah vernakular", kos: 3000, cd: 5, teks: "Sokongan Cina & India", k: (m) => _kaum({ cina: 0.08 * m, india: 0.08 * m }) },
  { untuk: ["pendukung"], id: "risalahBM", ikon: "📰", nama: "Risalah dasar PAS dalam bahasa Cina & Tamil", kos: 2000, cd: 4, teks: "Tular & sokongan bukan Melayu", k: (m) => { _vir(0.6 * m); _kaum({ cina: 0.05 * m, india: 0.05 * m }); } },
  { untuk: ["pendukung"], id: "rekrutBersekutu", ikon: "🙋", nama: "Kempen ahli bersekutu DHPP", kos: 1500, cd: 3, teks: "Ahli baru & sokongan bukan Melayu", k: (m) => { ahliBaru(Math.round(5 * m)); _kaum({ cina: 0.03 * m, india: 0.03 * m, lain: 0.03 * m }); } },
  { untuk: ["pendukung"], id: "bantuanBanjirP", ikon: "🦺", nama: "Misi bantuan bencana bersama NGO pelbagai kaum", kos: 4000, cd: 5, teks: "Sokongan semua DM", k: (m) => _sk(0.14 * m) },
  { untuk: ["lain", "pendukung"], id: "perpaduanD", ikon: "🏮", nama: "Program perpaduan & rumah terbuka", kos: 3000, cd: 4, teks: "Sokongan bukan Melayu", k: (m) => _kaum({ cina: 0.1 * m, india: 0.1 * m, lain: 0.1 * m }) },
];
function aktivitiDewanUntuk(sid) { const j = jenisDewan(sid); return AKTIVITI_DEWAN.filter((a) => !a.untuk || a.untuk.includes(j)); }
// Dewan yang boleh pemain gerakkan: jawatan Dewan (di atas) + jawatan dipertandingkan dalam sayap (Ketua/Timbalan/Naib/AJK)
function dewanAktif() {
  const L = [];
  Object.values(jl().dewanLv).forEach((r) => L.push({ s: r.s, lv: r.lv, r: infoDW(r.jaw).r, nama: r.nama }));
  const rnk = { ketua: 1, timbalan: 0.8, naib: 0.7, ajk: 0.4 };
  if (S.pj && S.pj.sayap !== "induk" && sayap(S.pj.sayap)) L.push({ s: S.pj.sayap, lv: "kawasan", r: rnk[S.pj.jaw] || 0.5, nama: namaJawatan(S.pj) });
  if (S.pjNegeri && S.pjNegeri.sayap && S.pjNegeri.sayap !== "induk" && sayap(S.pjNegeri.sayap)) L.push({ s: S.pjNegeri.sayap, lv: "negeri", r: rnk[S.pjNegeri.jaw] || 0.5, nama: namaJawatanNegeri(S.pjNegeri) });
  if (S.pjPusat && S.pjPusat.sayap && S.pjPusat.sayap !== "induk" && sayap(S.pjPusat.sayap)) L.push({ s: S.pjPusat.sayap, lv: "pusat", r: rnk[S.pjPusat.jaw] || 0.5, nama: namaJawatanPusat(S.pjPusat) });
  const ada = new Set(); return L.filter((x) => { const k = x.s + x.lv; if (ada.has(k)) return false; ada.add(k); return true; });
}
const kosAktD = (a, lv) => Math.round(a.kos * SKALA_KOS_L[lv]);
function jalanAktivitiD(sid, lv, aid) {
  const D = dewanAktif().find((x) => x.s === sid && x.lv === lv), a = AKTIVITI_DEWAN.find((x) => x.id === aid);
  if (!D || !a) return;
  const cd = `ad_${sid}_${lv}_${aid}`;
  if (sejukLagi(cd, a.cd)) return render();
  if (!bayar(kosAktD(a, lv), $(`#dw-src-${sid}-${lv}`)?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const m = FAKTOR_LV[lv] * (0.5 + D.r) * naik("organisasi", 0.05);
  const nota = (typeof (_n = a.k(m)) === "string" ? _n : "");
  xp("organisasi", 6); xp("kepimpinan", 4); tambahPengaruh(0.1 * FAKTOR_LV[lv]);
  log(`${a.ikon} ${a.nama} (${namaDewan(sid, lv)}) berjaya: ${a.teks}.${nota}`, "baik");
  simpan(); render();
}

// ---------- 5. Majlis Syura Ulamak (PAS) / Majlis Penasihat ----------
const JWT_SYURA = [
  { id: "mursyid", nama: "Mursyidul Am", namaN: "Pengerusi Majlis Penasihat", e: 18000, minAgama: 10, minP: 90, teks: "Pengaruh +0.3, integriti +0.1, sokongan Melayu +0.03 seminggu", k: () => { tambahPengaruh(0.3); S.integ = clamp(S.integ + 0.1, 0, 100); kesanKaum(null, { melayu: 0.03, cina: 0, india: 0, lain: 0 }); } },
  { id: "timbalan", nama: "Timbalan Mursyidul Am", namaN: "Timbalan Pengerusi Majlis Penasihat", e: 13000, minAgama: 9, minP: 80, teks: "Pengaruh +0.2 & sokongan Melayu +0.02 seminggu", k: () => { tambahPengaruh(0.2); kesanKaum(null, { melayu: 0.02, cina: 0, india: 0, lain: 0 }); } },
  { id: "su", nama: "Setiausaha Majlis Syura Ulamak", namaN: "Setiausaha Majlis Penasihat", e: 10000, minAgama: 9, minP: 75, teks: "Pengaruh +0.12 & +3 XP Agama/Pentadbiran seminggu", k: () => { tambahPengaruh(0.12); xp(adaPAS() ? "agama" : "pentadbiran", 3); } },
  { id: "ahli", nama: "Ahli Majlis Syura Ulamak", namaN: "Ahli Majlis Penasihat", e: 7500, minAgama: 8, minP: 65, teks: "Pengaruh +0.08 & integriti +0.04 seminggu", k: () => { tambahPengaruh(0.08); S.integ = clamp(S.integ + 0.04, 0, 100); } },
];
const infoSy = (id) => JWT_SYURA.find((j) => j.id === id);
const namaSy = (J) => `${adaPAS() ? J.nama : J.namaN} ${parti().id}`;
const BIDANG_AGAMA = ["islam", "dakwah"];
const phdAgama = () => ijazahSaya().some((x) => BIDANG_AGAMA.some((b) => x === "phd_" + b));
function sebabTakLayakSy(J) {
  if (adaPAS() && !phdAgama()) return "perlu PhD dalam bidang agama (Pengajian Islam atau Dakwah & Kepimpinan Islam)";
  if (adaPAS() && lvl("agama") < J.minAgama) return `perlu pakar agama: kemahiran Agama tahap ${J.minAgama}`;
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
    modal(adaPAS() ? "🕌 Majlis Syura Ulamak" : "🧭 Majlis Penasihat", `<p>Anda dilantik sebagai <b>${esc(S.jl.syura.nama)}</b>.</p><p>Elaun ${RM(eMin(J.e))} seminggu. ${esc(J.teks)}.</p>`);
  } else log(`❌ ${adaPAS() ? "Majlis Syura Ulamak" : "Majlis Penasihat"} belum menerima anda sebagai ${adaPAS() ? J.nama : J.namaN}.`, "buruk");
  simpan(); render();
}
function letakSyura() { const r = jl().syura; if (!r) return; S.jl.syura = null; log(`Anda meletak jawatan ${r.nama}.`); simpan(); render(); }

// ---------- 6. Jawatan khas ----------
const JWT_KHAS = [
  { id: "pOperasi", nama: "Pengarah Operasi", lv: "pusat", e: 11000, skill: ["pentadbiran", "organisasi"], sukar: 30, teks: "Jentera bertambah sekali-sekala & ahli baru", k: () => { if (S.jentera < 10 && Math.random() < 0.06) S.jentera++; ahliBaru(2); } },
  { id: "pStrategik", nama: "Pengarah Strategik", lv: "pusat", e: 11000, skill: ["strategi", "risikan"], sukar: 30, teks: "Sokongan DM paling lemah +0.15 seminggu", k: () => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += 0.15; } },
  { id: "pKomunikasi", nama: "Pengarah Komunikasi", lv: "pusat", e: 9500, skill: ["pr", "penulisan"], sukar: 25, teks: "Tular +0.3 seminggu", k: () => (S.viral = clamp(S.viral + 0.3, -50, 50)) },
  { id: "pMedia", nama: "Pengarah Media Digital", lv: "pusat", e: 9500, skill: ["media", "visual"], sukar: 25, teks: "Tular +0.25 & +3 XP Media", k: () => { S.viral = clamp(S.viral + 0.25, -50, 50); xp("media", 3); } },
  { id: "pPenyelidikan", nama: "Pengarah Penyelidikan", lv: "pusat", e: 8500, skill: ["data", "ekonomi"], sukar: 20, teks: "+3 XP Data, Ekonomi & Risikan seminggu", k: () => ["data", "ekonomi", "risikan"].forEach((s) => xp(s, 3)) },
  { id: "pData", nama: "Pengarah Data & Analitik", lv: "pusat", e: 8500, skill: ["data", "pengundi"], sukar: 20, teks: "Sokongan semua DM +0.03 seminggu", k: () => kesanSemua(0.03) },
  { id: "pLatihan", nama: "Pengarah Latihan", lv: "pusat", e: 8500, skill: ["kepimpinan", "pendidikan"], sukar: 20, teks: "+5 XP kepada kemahiran paling lemah seminggu", k: () => { const k = [...KEMAHIRAN].sort((a, b) => lvl(a.id) - lvl(b.id))[0]; xp(k.id, 5); } },
  { id: "penSUAgung", nama: "Penolong Setiausaha Agung", lv: "pusat", e: 9500, skill: ["pentadbiran", "organisasi"], sukar: 25, teks: "Pengaruh +0.1 & +3 XP Pentadbiran", k: () => { tambahPengaruh(0.1); xp("pentadbiran", 3); } },
  { id: "kpPR", nama: "Ketua Pengarah Pilihan Raya", lv: "pusat", e: 12000, skill: ["strategi", "pengundi"], sukar: 40, teks: "Sokongan semua DM +0.04 & jentera sekali-sekala", k: () => { kesanSemua(0.04); if (S.jentera < 10 && Math.random() < 0.05) S.jentera++; } },
  { id: "pkPresiden", nama: "Pegawai Khas Presiden", lv: "pusat", e: 9500, skill: ["rangkaian", "protokol"], sukar: 30, bukan: () => S.presiden, teks: "Pengaruh +0.15 seminggu (dekat dengan Presiden)", k: () => tambahPengaruh(0.15) },
  { id: "pkNegeri", nama: "Pegawai Khas {ketuaNegeri}", lv: "negeri", e: 7000, skill: ["rangkaian", "protokol"], sukar: 15, bukan: () => ketuaNegeri(), teks: "Pengaruh +0.1 seminggu", k: () => tambahPengaruh(0.1) },
  { id: "pkKawasan", nama: "Pegawai Khas {ketuaKawasan}", lv: "kawasan", e: 6000, skill: ["rangkaian", "organisasi"], sukar: 0, bukan: () => ketuaPeringkat("kawasan"), teks: "Pengaruh +0.06 & DM paling lemah +0.05", k: () => { tambahPengaruh(0.06); const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += 0.05; } },
  { id: "kuUlamak", nama: "Ketua Urusan Ulamak {unit}", lv: "kawasan", e: 5800, skill: ["agama", "dakwah"], sukar: 5, pas: true, teks: "Sokongan Melayu +0.02 & +3 XP Agama", k: () => { kesanKaum(null, { melayu: 0.02, cina: 0, india: 0, lain: 0 }); xp("agama", 3); } },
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
    log(`⭐ Anda dilantik sebagai ${S.jl.khas.nama}. Elaun ${RM(eMin(J.e))} seminggu.`, "baik penting");
  } else log(`❌ Pimpinan memilih orang lain sebagai ${namaKh(J)}.`, "buruk");
  simpan(); render();
}
// Aktiviti jawatan khas: umum + khusus bagi setiap jawatan
const AKTIVITI_KHAS = [
  { untuk: null, id: "taklimat", ikon: "🧾", nama: "Taklimat kepada pimpinan tertinggi", kos: 500, cd: 2, teks: "Pengaruh naik", k: (m) => tambahPengaruh(0.25 * m) },
  { untuk: null, id: "laporanK", ikon: "📑", nama: "Laporan khas & cadangan tindakan", kos: 1000, cd: 4, teks: "Pengaruh & XP kemahiran jawatan", k: (m) => tambahPengaruh(0.35 * m) },
  { untuk: null, id: "lawatanK", ikon: "🚗", nama: "Lawatan kerja ke kawasan-kawasan", kos: 2500, cd: 4, teks: "Sokongan semua DM & hubungan gabungan", k: (m) => { _sk(0.06 * m); ubahHub(0.2 * m); } },
  { untuk: ["pOperasi"], id: "bilikGerakan", ikon: "🏢", nama: "Buka bilik gerakan operasi", kos: 6000, cd: 8, teks: "Jentera +1 (peluang tinggi)", k: (m) => _jent(0.8) || "" },
  { untuk: ["pOperasi"], id: "logistik", ikon: "🚚", nama: "Selaras logistik program parti", kos: 3000, cd: 4, teks: "Ahli baru & pengaruh", k: (m) => { ahliBaru(Math.round(4 * m)); tambahPengaruh(0.2 * m); } },
  { untuk: ["pStrategik"], id: "pelanStrategik", ikon: "♟️", nama: "Pelan strategik kerusi sasaran", kos: 4000, cd: 6, teks: "DM paling lemah naik banyak", k: (m) => _lemah(1 * m) },
  { untuk: ["pStrategik"], id: "simulasi", ikon: "🎯", nama: "Simulasi & senario pilihan raya", kos: 3000, cd: 6, teks: "Sokongan semua DM & XP Strategi", k: (m) => { _sk(0.08 * m); xp("strategi", 12); } },
  { untuk: ["pKomunikasi"], id: "naratif", ikon: "🗞️", nama: "Kempen naratif & mesej utama parti", kos: 3500, cd: 4, teks: "Tular naik banyak", k: (m) => _vir(2.5 * m) },
  { untuk: ["pKomunikasi"], id: "editor", ikon: "☕", nama: "Sesi santai bersama editor media", kos: 2000, cd: 4, teks: "Tular negatif dipulihkan & pengaruh", k: (m) => { if (S.viral < 0) S.viral = Math.min(0, S.viral + 3 * m); tambahPengaruh(0.2 * m); } },
  { untuk: ["pMedia"], id: "influencer", ikon: "📱", nama: "Kolaborasi pempengaruh media sosial", kos: 4000, cd: 4, teks: "Tular & ahli baru belia", k: (m) => { _vir(2 * m); ahliBaru(Math.round(4 * m)); } },
  { untuk: ["pMedia"], id: "siaranLangsung", ikon: "📡", nama: "Siaran langsung program pimpinan", kos: 1500, cd: 2, teks: "Tular naik", k: (m) => _vir(1.2 * m) },
  { untuk: ["pPenyelidikan"], id: "kajianK", ikon: "🔬", nama: "Kajian isu tempatan & kertas dasar", kos: 3000, cd: 6, teks: "Pengaruh & XP Ekonomi", k: (m) => { tambahPengaruh(0.45 * m); xp("ekonomi", 10); } },
  { untuk: ["pPenyelidikan"], id: "fokus", ikon: "👥", nama: "Kumpulan fokus pengundi", kos: 2500, cd: 4, teks: "DM paling lemah naik", k: (m) => _lemah(0.7 * m) },
  { untuk: ["pData"], id: "peta", ikon: "🗺️", nama: "Peta panas pengundi atas pagar", kos: 3500, cd: 6, teks: "Sokongan semua DM", k: (m) => { _sk(0.15 * m); xp("data", 10); } },
  { untuk: ["pData"], id: "apps", ikon: "📲", nama: "Aplikasi jentera & pangkalan data", kos: 5000, cd: 8, teks: "Jentera (peluang) & XP Teknologi", k: (m) => { xp("teknologi", 12); return _jent(0.5); } },
  { untuk: ["pLatihan"], id: "akademi", ikon: "🎓", nama: "Akademi kepimpinan parti", kos: 5000, cd: 8, teks: "+XP Kepimpinan besar & jentera", k: (m) => { xp("kepimpinan", 20); return _jent(0.4); } },
  { untuk: ["pLatihan"], id: "tot", ikon: "🧑‍🏫", nama: "Latihan jurulatih (TOT) penceramah", kos: 2500, cd: 4, teks: "XP Pidato & ahli baru", k: (m) => { xp("pidato", 12); ahliBaru(Math.round(3 * m)); } },
  { untuk: ["penSUAgung"], id: "pentadbiranP", ikon: "🗂️", nama: "Audit pentadbiran & keahlian", kos: 2000, cd: 6, teks: "Ahli baru (data bersih) & integriti", k: (m) => { ahliBaru(Math.round(5 * m)); _int(0.2 * m); } },
  { untuk: ["penSUAgung"], id: "minit", ikon: "📝", nama: "Urus setia mesyuarat jawatankuasa kerja", kos: 500, cd: 2, teks: "Pengaruh & XP Pentadbiran", k: (m) => { tambahPengaruh(0.2 * m); xp("pentadbiran", 8); } },
  { untuk: ["kpPR"], id: "jelajahPR", ikon: "🚌", nama: "Jelajah jentera pilihan raya seluruh negeri", kos: 8000, cd: 8, teks: "Sokongan semua DM banyak & jentera", k: (m) => { _sk(0.2 * m); return _jent(0.6); } },
  { untuk: ["kpPR"], id: "calonSemak", ikon: "🔎", nama: "Saringan & tapisan bakal calon", kos: 2000, cd: 6, teks: "Pengaruh & integriti", k: (m) => { tambahPengaruh(0.4 * m); _int(0.2 * m); } },
  { untuk: ["pkPresiden", "pkNegeri", "pkKawasan"], id: "iring", ikon: "🤵", nama: "Iringi pemimpin ke program rasmi", kos: 500, cd: 2, teks: "Pengaruh & XP Protokol", k: (m) => { tambahPengaruh(0.3 * m); xp("protokol", 8); } },
  { untuk: ["pkPresiden", "pkNegeri", "pkKawasan"], id: "aturJadual", ikon: "📆", nama: "Atur jadual & temu janji pemimpin", kos: 300, cd: 2, teks: "Pengaruh & hubungan gabungan", k: (m) => { tambahPengaruh(0.15 * m); ubahHub(0.2 * m); } },
  { untuk: ["pkPresiden", "pkNegeri", "pkKawasan"], id: "aduanP", ikon: "📨", nama: "Urus aduan rakyat kepada pemimpin", kos: 1000, cd: 3, teks: "Sokongan semua DM", k: (m) => { _sk(0.1 * m); xp("kebajikan", 6); } },
  { untuk: ["kuUlamak"], id: "kuliahUK", ikon: "🕌", nama: "Jadual kuliah ulama di surau-surau kawasan", kos: 800, cd: 2, teks: "Sokongan Melayu", k: (m) => _kaum({ melayu: 0.1 * m }) },
  { untuk: ["kuUlamak"], id: "pondokK", ikon: "📿", nama: "Ziarah pondok & tok guru", kos: 1000, cd: 4, teks: "Pengaruh & XP Agama", k: (m) => { tambahPengaruh(0.25 * m); xp("agama", 10); } },
];
const FAKTOR_KHAS = { pusat: 2, negeri: 1.5, kawasan: 1 };
const SKALA_KHAS = { pusat: 3, negeri: 2, kawasan: 1 };
function aktivitiKhasUntuk(id) { return AKTIVITI_KHAS.filter((a) => !a.untuk || a.untuk.includes(id)); }
function jalanAktivitiK(aid) {
  const r = jl().khas, a = AKTIVITI_KHAS.find((x) => x.id === aid); if (!r || !a) return;
  const K = infoKh(r.jaw), cd = "ak_" + aid;
  if (sejukLagi(cd, a.cd)) return render();
  if (!bayar(Math.round(a.kos * SKALA_KHAS[K.lv]), $("#khas-src")?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const m = FAKTOR_KHAS[K.lv] * naik(K.skill[0], 0.06);
  const nota = (typeof (_n = a.k(m)) === "string" ? _n : "");
  K.skill.forEach((s) => xp(s, 8));
  log(`${a.ikon} ${a.nama} (${r.nama}) berjaya: ${a.teks}.${nota}`, "baik");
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
  if (J.caw) e.push([J.caw.nama, eMin(infoCaw(J.caw.jaw).e)]);
  Object.values(J.dewanLv).forEach((r) => e.push([r.nama, elaunDewan(r)]));
  if (J.syura) e.push([J.syura.nama, eMin(infoSy(J.syura.jaw).e)]);
  if (J.khas) e.push([J.khas.nama, eMin(infoKh(J.khas.jaw).e)]);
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
  Object.values(J.dewanLv).forEach((r) => { const D = infoDW(r.jaw); D.skill.forEach((s) => xp(s, 2)); tambahPengaruh(0.03 * FAKTOR_LV[r.lv] * (0.5 + D.r)); ahliBaru(Math.max(1, Math.round(D.r * 2 * FAKTOR_LV[r.lv]))); });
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
  h += `<section class="kad"><h3>📚 ${Lj} & Jabatan</h3><p class="kecil">Kategori: ${Object.values(KAT_LAJNAH).map((k) => `${k.nama} (${k.teks})`).join(" · ")}. Satu jawatan bagi setiap peringkat. Setiap ${Lj} ada aktiviti & program sendiri (${AKTIVITI_LAJNAH.length} aktiviti keseluruhan) yang boleh dijalankan berulang kali selepas tempoh bertenang.</p>`;
  const kat = Object.entries(KAT_LAJNAH);
  const pilihL = (lv) => `<select id="jl-l-${lv}">${kat.map(([k, K]) => `<optgroup label="${esc(K.nama)}">${LAJNAH.filter((L) => L.kat === k).map((L) => `<option value="${L.id}">${esc(namaLajnah(L))}</option>`).join("")}</optgroup>`).join("")}</select>`;
  PERINGKAT_J.forEach((lv) => {
    const r = J.lajnah[lv];
    h += `<h4>${esc(namaPeringkat(lv))}</h4>`;
    if (r) {
      const L = infoL(r.l);
      h += `<p class="hijau">✅ ${esc(r.nama)} · ${RM(elaunJL(lv, r))}/mgg · kesan: ${esc(KAT_LAJNAH[L.kat].teks)}</p><div class="baris">Dana: ${pilihSumber("pl-src-" + lv)}<button class="kedua" onclick="letakJL('${lv}')">Letak jawatan</button></div><div class="dana-grid">${aktivitiUntuk(L).map((x) => `<button onclick="jalanAktivitiL('${lv}','${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd(`al_${lv}_${x.id}`, x.cd)}<br><span class="kecil">${RM(kosAktL(x, lv))} · ${esc(x.teks)}</span></button>`).join("")}</div>`;
    } else {
      h += `<div class="baris">${pilihL(lv)}<select id="jl-j-${lv}">${JWT_LAJNAH.map((j) => `<option value="${j.id}">${esc(j.nama)} (${RM(elaunJL(lv, { jaw: j.id }))}/mgg, ~${peluangMohon(lv, j.sukar).toFixed(0)}%)</option>`).join("")}</select><button onclick="mohonLajnah('${lv}')">📝 Mohon (${RM(KOS_MOHON[lv])})${labelCd("jl_" + lv, 2)}</button></div>`;
    }
  });
  h += `</section>`;

  // Cawangan
  h += `<section class="kad"><h3>🏘️ Jawatankuasa Cawangan</h3>`;
  if (J.caw) h += `<p class="hijau">✅ ${esc(J.caw.nama)} · ${RM(eMin(infoCaw(J.caw.jaw).e))}/mgg · ${esc(infoCaw(J.caw.jaw).teks)} <button class="kedua" onclick="letakCaw()">Letak jawatan</button></p><h4>🎪 Aktiviti Cawangan (${AKTIVITI_CAW.length})</h4><p class="kecil">Kesan tertumpu pada DM ${esc(namaCawangan())}. Ketua Cawangan mendapat kesan penuh.</p><div class="baris">Dana: ${pilihSumber("caw-src")}</div><div class="dana-grid">${AKTIVITI_CAW.map((x) => `<button onclick="jalanAktivitiC('${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd("ac_" + x.id, x.cd)}<br><span class="kecil">${RM(x.kos)} · ${esc(x.teks)}</span></button>`).join("")}</div>`;
  else h += `<p class="kecil">Cawangan ialah unit paling bawah parti di setiap DM. Jawatan cawangan menguatkan sokongan DM itu sendiri.</p><div class="baris">DM: <select id="jl-cawdm">${DM.map((d, i) => `<option value="${i}" ${i === (S.jl.dm ?? 0) ? "selected" : ""}>${esc(d.nama)}</option>`).join("")}</select><select id="jl-caw">${opt(JWT_CAW.map((j) => [j.id, `${j.nama} (${RM(eMin(j.e))}/mgg, ~${peluangMohon("cawangan", j.sukar, j.skill).toFixed(0)}%)`]))}</select><button onclick="mohonCaw()">📝 Bertanding (${RM(KOS_MOHON.cawangan)})${labelCd("jl_caw", 2)}</button></div>`;
  h += `</section>`;

  // Dewan
  const sl = sayapLayak(), DL = J.dewanLv, nLv = (lv) => (lv === "pusat" ? "Pusat" : lv === "negeri" ? "Negeri" : templat()?.unit || "Kawasan");
  h += `<section class="kad"><h3>👥 Jawatan Dewan / Sayap</h3><p class="kecil">${JWT_DEWAN.length} jenis jawatan: jawatan umum (SU, Bendahari, Penerangan, Pengarah PR, Pengarah Program, Ketua ${Lj} dll.) dan jawatan khusus ikut Dewan (Pemuda: Unit Amal, Mahasiswa, Sukan, Usahawan Muda; Muslimat/Wanita: Keluarga, Kesihatan Wanita, Usahawanita, Tadika; Muslimat Muda (Ameerah): Kampus & Siswi, Dakwah Remaja; Ulama: Syariah & Fatwa, Pondok & Tahfiz, Dakwah Masjid, Zakat & Wakaf). Satu jawatan bagi setiap peringkat.</p>`;
  Object.entries(DL).forEach(([lv, r]) => { h += `<p class="hijau">✅ ${esc(r.nama)} · ${RM(elaunDewan(r))}/mgg <button class="kedua" onclick="letakDewan('${lv}')">Letak jawatan</button></p>`; });
  if (!sl.length) h += `<p class="kecil">Anda tidak layak menyertai mana-mana Dewan/sayap parti ini.</p>`;
  else if (PERINGKAT_J.some((lv) => !DL[lv])) {
    const sid = SUBTAB._dwSayap && sl.some((x) => x.id === SUBTAB._dwSayap) ? SUBTAB._dwSayap : sl[0].id;
    h += `<div class="baris"><select id="dw-sayap" onchange="SUBTAB._dwSayap=this.value;render()">${sl.map((x) => `<option value="${x.id}" ${x.id === sid ? "selected" : ""}>${esc(asasDewan(x))}</option>`).join("")}</select><select id="dw-lv">${opt(PERINGKAT_J.filter((lv) => !DL[lv]).map((lv) => [lv, nLv(lv)]))}</select><select id="dw-jaw">${opt(jawDewanUntuk(sid).map((j) => [j.id, `${j.nama.replace("Lajnah", Lj)} (~${peluangMohon("kawasan", j.sukar, j.skill).toFixed(0)}% di ${nLv("kawasan")})`]))}</select><button onclick="mohonDewan()">📝 Mohon</button></div>`;
  }
  const DA = dewanAktif();
  if (DA.length) {
    h += `<h4>🎪 Aktiviti Dewan</h4><p class="kecil">Boleh dijalankan oleh pemegang jawatan Dewan, termasuk Ketua/Timbalan/Naib/AJK sayap. Kos & kesan ikut peringkat.</p>`;
    DA.forEach((D) => {
      h += `<h4>${esc(namaDewan(D.s, D.lv))} <span class="kecil">(${esc(D.nama)})</span></h4><div class="baris">Dana: ${pilihSumber(`dw-src-${D.s}-${D.lv}`)}</div><div class="dana-grid">${aktivitiDewanUntuk(D.s).map((x) => `<button onclick="jalanAktivitiD('${D.s}','${D.lv}','${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd(`ad_${D.s}_${D.lv}_${x.id}`, x.cd)}<br><span class="kecil">${RM(kosAktD(x, D.lv))} · ${esc(x.teks)}</span></button>`).join("")}</div>`;
    });
  }
  h += `</section>`;

  // Majlis Syura / Penasihat
  h += `<section class="kad"><h3>${adaPAS() ? "🕌 Majlis Syura Ulamak" : "🧭 Majlis Penasihat"}</h3>`;
  if (J.syura) h += `<p class="hijau">✅ ${esc(J.syura.nama)} · ${RM(eMin(infoSy(J.syura.jaw).e))}/mgg · ${esc(infoSy(J.syura.jaw).teks)} <button class="kedua" onclick="letakSyura()">Letak jawatan</button></p>`;
  else h += `<p class="kecil">${adaPAS() ? "Badan tertinggi ulama parti. Syarat ketat: <b>PhD dalam bidang agama</b> (Pengajian Islam / Dakwah & Kepimpinan Islam), <b>pakar agama</b> (kemahiran Agama tahap 8–10) dan <b>pengaruh tinggi</b> (65–90)." : "Badan penasihat kanan parti. Syarat: pengaruh tinggi (65–90)."} Permohonan RM3,000, setiap 8 minggu.</p>${JWT_SYURA.map((j) => { const s = sebabTakLayakSy(j); return `<button class="pilihan" ${s ? "disabled" : ""} onclick="mohonSyura('${j.id}')">${esc(adaPAS() ? j.nama : j.namaN)} — ${RM(eMin(j.e))}/mgg${labelCd("jl_syura", 8)}<br><span class="kecil">${esc(j.teks)}${s ? ` · ⛔ ${esc(s)}` : ""}</span></button>`; }).join("")}`;
  h += `</section>`;

  // Jawatan khas
  h += `<section class="kad"><h3>⭐ Jawatan Khas</h3>`;
  if (J.khas) { const K = infoKh(J.khas.jaw); h += `<p class="hijau">✅ ${esc(J.khas.nama)} · ${RM(eMin(K.e))}/mgg · ${esc(K.teks)} <button class="kedua" onclick="letakKhas()">Letak jawatan</button></p><h4>🎪 Aktiviti Jawatan Khas</h4><div class="baris">Dana: ${pilihSumber("khas-src")}</div><div class="dana-grid">${aktivitiKhasUntuk(K.id).map((x) => `<button onclick="jalanAktivitiK('${x.id}')">${x.ikon} ${esc(x.nama)}${labelCd("ak_" + x.id, x.cd)}<br><span class="kecil">${RM(Math.round(x.kos * SKALA_KHAS[K.lv]))} · ${esc(x.teks)}</span></button>`).join("")}</div>`; }
  else h += `<div class="baris"><select id="jl-khas">${opt(JWT_KHAS.filter((j) => (!j.pas || adaPAS()) && !j.bukan?.()).map((j) => [j.id, `${namaKh(j)} — ${RM(eMin(j.e))}/mgg, ~${peluangMohon(j.lv, j.sukar, j.skill).toFixed(0)}%: ${j.teks}`]))}</select><button onclick="mohonKhas()">📝 Mohon${labelCd("jl_khas", 3)}</button></div>`;
  h += `</section>`;
  return h;
}
