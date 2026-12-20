// ============================================================
// FASA 8 (perkara 41–43)
// 41. Kehidupan peribadi: umur, pasangan, anak (bantu kempen / skandal), kesihatan & tekanan, persaraan, pewaris.
// 42. Seteru politik bernama (3 NPC rekaan) dengan memori, berita, cabar pemilihan; boleh jadi kawan/lawan.
// 43. Debat calon PRN: permainan mini 3 pusingan (pidato, debat, ilmu dasar).
// State: S.hidup { pasangan, anak[], sihat, stres, cd{} , pewaris }, S.seteru[], S.debat { prn, skor }
// ============================================================
const NAMA_DEPAN_L = ["Amir", "Hakim", "Faris", "Syafiq", "Irfan", "Danial", "Aiman", "Haziq", "Luqman", "Zafran", "Wei Jie", "Arjun", "Kelvin", "Rizal", "Nazri"];
const NAMA_DEPAN_P = ["Aisyah", "Nurul", "Farah", "Sofea", "Hana", "Balqis", "Iman", "Alya", "Mei Ling", "Priya", "Zulaikha", "Damia", "Qistina", "Sarah", "Nadia"];
const KERJA_PASANGAN = ["guru", "doktor", "jururawat", "usahawan", "peguam", "pegawai bank", "pensyarah", "suri rumah", "jurutera", "akauntan"];
const NAMA_SETERU = ["Datuk Khalid Rahmat", "Tuan Haji Zainal Ariffin", "Puan Rozita Mahmud", "Encik Tan Boon Kiat", "Dr. Faizal Hamdan", "Datin Suraya Ismail", "Encik Ganesan Muthu", "Ustaz Hafiz Rosdi", "Puan Linda Wong", "Encik Shahrul Nizam"];

function hidupSaya() {
  if (S.hidup) return S.hidup;
  const H = (S.hidup = { pasangan: null, anak: [], sihat: 85, stres: 20, cd: {}, pewaris: null });
  const u = S.umur || 32, L = S.jantina !== "P";
  if (u >= 27 && Math.random() < (u >= 35 ? 0.85 : 0.55)) {
    H.pasangan = { nama: pick(L ? NAMA_DEPAN_P : NAMA_DEPAN_L), kerja: pick(KERJA_PASANGAN), hub: 70 };
    const n = u < 30 ? rint(0, 1) : rint(1, Math.min(5, Math.floor((u - 25) / 5) + 1));
    for (let i = 0; i < n; i++) { const j = Math.random() < 0.5 ? "L" : "P"; H.anak.push({ nama: pick(j === "L" ? NAMA_DEPAN_L : NAMA_DEPAN_P), j, umur: clamp(u - 27 - i * rint(2, 4), 0, 40), hub: 70 }); }
  }
  return H;
}
const cdH = (id, m) => { const l = (hidupSaya().cd[id] ?? -99) + m - S.minggu; return l > 0 ? l : 0; };
const lblH = (id, m) => (cdH(id, m) ? ` <span class="kecil">(${cdH(id, m)} mgg lagi)</span>` : "");

// ---------- 41: Tindakan peribadi ----------
const AKSI_HIDUP = [
  { id: "rehat", ikon: "🛋️", nama: "Rehat hujung minggu", kos: 0, cd: 2, teks: "Tekanan −15", k: (H) => { H.stres = clamp(H.stres - 15, 0, 100); } },
  { id: "senaman", ikon: "🏃", nama: "Senaman & sukan", kos: 200, cd: 1, teks: "Kesihatan +2, tekanan −5, XP Stamina", k: (H) => { H.sihat = clamp(H.sihat + 2, 0, 100); H.stres = clamp(H.stres - 5, 0, 100); xp("stamina", 6); } },
  { id: "periksa", ikon: "🩺", nama: "Pemeriksaan kesihatan penuh", kos: 1500, cd: 12, teks: "Kesihatan +6; kesan awal penyakit", k: (H) => { H.sihat = clamp(H.sihat + 6, 0, 100); H.diperiksa = S.minggu; } },
  { id: "bercuti", ikon: "🏝️", nama: "Bercuti bersama keluarga", kos: 8000, cd: 13, teks: "Tekanan −35, hubungan keluarga +20; rakyat mungkin persoal", k: (H) => { H.stres = clamp(H.stres - 35, 0, 100); keluargaHub(20); if (Math.random() < 0.25) { _vir(-1); log("📱 Gambar percutian anda tular; ada netizen mempersoal.", "buruk"); } } },
  { id: "keluarga", ikon: "🍽️", nama: "Makan malam keluarga", kos: 300, cd: 1, teks: "Hubungan keluarga +8, tekanan −5", k: (H) => { keluargaHub(8); H.stres = clamp(H.stres - 5, 0, 100); }, perlu: (H) => H.pasangan || H.anak.length },
  { id: "kempenPasangan", ikon: "💞", nama: "Pasangan turun padang bersama", kos: 1000, cd: 6, teks: "Sokongan naik ikut hubungan pasangan", k: (H) => { const g = H.pasangan.hub / 100; kesanSemua(0.35 * g); xp("pengundi", 4); log(`💞 ${H.pasangan.nama} turun padang bersama anda. Penduduk mesra.`, "baik"); }, perlu: (H) => H.pasangan },
  { id: "anakPolitik", ikon: "🧑‍🎓", nama: "Libatkan anak dalam sayap pemuda", kos: 500, cd: 8, teks: "Pengaruh & sokongan belia naik; risiko jika hubungan rendah", k: (H) => { const a = H.anak.filter((x) => x.umur >= 18).sort((p, q) => q.hub - p.hub)[0]; tambahPengaruh(0.5); kesanSemua(0.1); if (a.hub < 35 && Math.random() < 0.3) { skandalAnak(a); } else log(`🧑‍🎓 ${a.nama} aktif dalam sayap pemuda parti.`, "baik"); }, perlu: (H) => H.anak.some((x) => x.umur >= 18) },
];
function keluargaHub(v) { const H = hidupSaya(); if (H.pasangan) H.pasangan.hub = clamp(H.pasangan.hub + v, 0, 100); H.anak.forEach((a) => (a.hub = clamp(a.hub + v * 0.8, 0, 100))); }
function aksiHidup(id) {
  const A = AKSI_HIDUP.find((x) => x.id === id), H = hidupSaya(); if (!A || (A.perlu && !A.perlu(H))) return;
  if (cdH(id, A.cd)) return toast("Belum boleh lagi.");
  if (A.kos && !bayar(A.kos, "sendiri")) return render();
  H.cd[id] = S.minggu; A.k(H); log(`${A.ikon} ${A.nama}.`); simpan(); render();
}
function cariJodoh() {
  const H = hidupSaya(); if (H.pasangan) return;
  if (cdH("jodoh", 8)) return toast("Belum boleh lagi.");
  H.cd.jodoh = S.minggu;
  if (Math.random() < 0.35 + lvl("rangkaian") * 0.03) { H.calonJodoh = { nama: pick(S.jantina === "P" ? NAMA_DEPAN_L : NAMA_DEPAN_P), kerja: pick(KERJA_PASANGAN) }; log(`💌 Anda dikenalkan kepada ${H.calonJodoh.nama} (${H.calonJodoh.kerja}).`, "baik"); }
  else log("💌 Belum ada jodoh kali ini.");
  simpan(); render();
}
function berkahwin() {
  const H = hidupSaya(); if (!H.calonJodoh || H.pasangan) return;
  if (!bayar(30000, "sendiri")) return render();
  H.pasangan = { ...H.calonJodoh, hub: 85 }; H.calonJodoh = null; kesanSemua(0.2); tambahPengaruh(0.5);
  log(`💍 Majlis perkahwinan anda dengan ${H.pasangan.nama}! Ramai penyokong hadir.`, "baik penting");
  if (typeof beritaBaru === "function") beritaBaru({ sek: "kawasan", jenis: "puji", pemain: true, tajuk: `${namaPenuh()} selamat dinikahkan; ribuan hadir majlis` });
  simpan(); render();
}
function skandalAnak(a) {
  const jenis = pick(["memandu laju dan dirakam netizen", "dikaitkan dengan syarikat yang dapat kontrak", "bergaduh di kelab malam", "memuat naik hantaran sensitif"]);
  _int(-2); kesanSemua(-0.3); _vir(-2);
  log(`😬 Skandal: anak anda ${a.nama} ${jenis}.`, "buruk penting");
  if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `Anak ${namaPenuh()} ${jenis}` });
}
function pilihPewaris(i) { const H = hidupSaya(), a = H.anak[i]; if (!a || a.umur < 21) return; H.pewaris = a.nama; log(`👑 ${a.nama} dipilih sebagai pewaris politik anda.`); simpan(); render(); }
function skorLegasi() {
  return Math.round(S.pengaruh + (S.adun ? 20 : 0) + (S.exco?.length ? 15 : 0) + (S.mb ? 40 : 0) + ({ pm: 80, tpm: 60, menteri: 40, tmenteri: 25 }[S.kabinet?.jaw] || 0)
    + (S.projek || []).filter((p) => p.st === "siap").length * 2 + (S.pencapaian ? Object.keys(S.pencapaian).length * 3 : 0) + S.integ * 0.3);
}
function bersara() {
  sahkan("Bersara daripada politik?", "Permainan akan tamat dan skor legasi dikira.", () => {
    const H = hidupSaya(), skor = skorLegasi();
    S.bersara = { w: S.minggu, skor, pewaris: H.pewaris }; S.tamat = true;
    log(`🌅 ${namaPenuh()} bersara daripada politik. Skor legasi: ${skor}.${H.pewaris ? ` ${H.pewaris} meneruskan legasi keluarga.` : ""}`, "penting");
    if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "puji", pemain: true, tajuk: `${namaPenuh()} umum bersara${H.pewaris ? `; ${H.pewaris} dijangka ambil alih` : ""}` });
    simpan(); render();
  }, "Ya, bersara");
}
function hidupMingguan(tahunBaru) {
  const H = hidupSaya();
  if (tahunBaru) {
    S.umur = (S.umur || 32) + 1; H.anak.forEach((a) => a.umur++);
    if (S.umur === 60) log("🎂 Anda kini 60 tahun. Pilihan bersara dibuka dalam Saya → Kehidupan.", "penting");
  }
  const berat = (S.mb ? 1 : 0) + (["pm", "tpm", "menteri"].includes(S.kabinet?.jaw) ? 1 : 0) + (S.exco?.length ? 0.4 : 0) + (S.adun ? 0.3 : 0);
  H.stres = clamp(H.stres + rnd(0.2, 1.2) + berat * 0.6 - lvl("stamina") * 0.06, 0, 100);
  H.sihat = clamp(H.sihat - (H.stres > 70 ? 0.6 : 0.08) - Math.max(0, (S.umur || 32) - 55) * 0.02 + (H.stres < 30 ? 0.15 : 0), 0, 100);
  if (H.pasangan) H.pasangan.hub = clamp(H.pasangan.hub - 0.35 - (H.stres > 70 ? 0.3 : 0), 0, 100);
  H.anak.forEach((a) => (a.hub = clamp(a.hub - 0.25, 0, 100)));
  // Anak lahir
  if (H.pasangan && (S.umur || 32) < 48 && H.anak.filter((a) => a.umur < 3).length === 0 && Math.random() < 0.006) {
    const j = Math.random() < 0.5 ? "L" : "P"; H.anak.push({ nama: pick(j === "L" ? NAMA_DEPAN_L : NAMA_DEPAN_P), j, umur: 0, hub: 90 });
    log(`👶 Tahniah! Anak ${j === "L" ? "lelaki" : "perempuan"} anda, ${H.anak.at(-1).nama}, dilahirkan.`, "baik penting"); kesanSemua(0.05);
  }
  // Skandal anak dewasa yang renggang
  H.anak.filter((a) => a.umur >= 18 && a.hub < 30).forEach((a) => { if (Math.random() < 0.003) skandalAnak(a); });
  // Rumah tangga retak
  if (H.pasangan && H.pasangan.hub < 15 && Math.random() < 0.01) {
    log(`💔 Rumah tangga anda dengan ${H.pasangan.nama} berakhir.`, "buruk penting"); _int(-1); kesanSemua(-0.25);
    if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `Rumah tangga ${namaPenuh()} dilaporkan bergolak` });
    H.pasangan = null;
  }
  // Kesihatan merosot
  if (H.sihat < 25 && Math.random() < 0.08) {
    const kos = 15000 + rint(0, 25000); bayar(kos, "sendiri"); document.querySelectorAll(".toast").forEach((t) => t.remove());
    H.sihat = clamp(H.sihat + 20, 0, 100); H.stres = clamp(H.stres - 25, 0, 100); kesanSemua(-0.1);
    log(`🏥 Anda dimasukkan ke hospital kerana keletihan. Kos rawatan ${RM(kos)}; beberapa program terpaksa dibatalkan.`, "buruk penting");
  }
}

// ---------- 42: Seteru politik ----------
function seteru() {
  if (S.seteru) return S.seteru;
  const g = lawanUtama(), pL = PARTI.filter((p) => p.gab === g), pg = parti();
  const nama = [...NAMA_SETERU].sort(() => Math.random() - 0.5);
  S.seteru = [
    { id: 1, nama: nama[0], parti: pg.id, jenis: "dalaman", kuat: rint(35, 60), hub: rint(-30, 10), mem: [] },
    { id: 2, nama: nama[1], parti: (pL[0] || PARTI[0]).id, jenis: "lawan", kuat: rint(40, 70), hub: rint(-50, -10), mem: [] },
    { id: 3, nama: nama[2], parti: (pL[1] || pL[0] || PARTI[1]).id, jenis: "lawan", kuat: rint(30, 55), hub: rint(-40, 0), mem: [] },
  ];
  return S.seteru;
}
const labelHub = (h) => (h >= 50 ? "🤝 Kawan" : h >= 15 ? "🙂 Mesra" : h > -15 ? "😐 Neutral" : h > -50 ? "😠 Seteru" : "🔥 Musuh ketat");
function ingat(s, t) { s.mem.unshift({ w: S.minggu, t }); if (s.mem.length > 8) s.mem.pop(); }
const AKSI_SETERU = {
  damai: ["🤝 Jemput minum & berdamai", 2000, "Hubungan +15 (ikut Rundingan)"],
  puji: ["👏 Puji di media", 0, "Hubungan +8, pengaruh sedikit turun"],
  serang: ["⚔️ Serang balas di media", 1500, "Seteru lemah & tular naik; hubungan −20"],
  siasat: ["🕵️ Siasat latar belakang", 5000, "Peluang dedah kelemahan (Risikan); jika gagal, terbongkar"],
  pakat: ["🧩 Ajak bekerjasama", 3000, "Hanya jika Kawan: mereka bantu kempen anda"],
};
function aksiSeteru(id, aksi) {
  const s = seteru().find((x) => x.id === id), A = AKSI_SETERU[aksi]; if (!s || !A) return;
  const k = `st_${id}_${aksi}`; if (bakiCd(k, 4)) return toast("Belum boleh lagi.");
  if (aksi === "pakat" && s.hub < 50) return toast("Mereka belum cukup rapat dengan anda.");
  if (A[1] && !bayar(A[1], "sendiri")) return render();
  S.cd[k] = S.minggu;
  if (aksi === "damai") { const v = 10 + lvl("rundingan"); s.hub = clamp(s.hub + v, -100, 100); ingat(s, "Minum & berdamai dengan anda"); log(`🤝 Anda bertemu ${s.nama}. Suasana ${s.hub > 0 ? "mesra" : "masih dingin"}.`); }
  if (aksi === "puji") { s.hub = clamp(s.hub + 8, -100, 100); tambahPengaruh(-0.3); ingat(s, "Dipuji anda di media"); log(`👏 Anda memuji ${s.nama} secara terbuka.`); }
  if (aksi === "serang") { s.hub = clamp(s.hub - 20, -100, 100); s.kuat = clamp(s.kuat - (3 + lvl("debat") * 0.5), 5, 100); _vir(1.5); ingat(s, "Diserang anda di media"); log(`⚔️ Anda menyerang ${s.nama} di media. Isu tular.`); if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "isu", pemain: true, tajuk: `${namaPenuh()} bidas ${s.nama}` }); }
  if (aksi === "siasat") {
    if (Math.random() * 100 < 35 + lvl("risikan") * 5) { s.kuat = clamp(s.kuat - 12, 5, 100); s.hub = clamp(s.hub - 10, -100, 100); ingat(s, "Kelemahan didedah oleh pihak anda"); log(`🕵️ Siasatan mendedahkan kelemahan ${s.nama}. Pengaruh mereka merosot.`, "baik"); }
    else { s.hub = clamp(s.hub - 25, -100, 100); _int(-1); ingat(s, "Tahu anda cuba menyiasat mereka"); log(`🕵️ Siasatan anda terhadap ${s.nama} terbongkar!`, "buruk"); }
  }
  if (aksi === "pakat") { kesanSemua(0.2 + s.kuat / 300); S.kempenParti = (S.kempenParti || 0) + (s.jenis === "dalaman" ? 3 : 0); ingat(s, "Bekerjasama dengan anda"); log(`🧩 ${s.nama} bersetuju bekerjasama dan membantu anda.`, "baik"); }
  simpan(); render();
}
function seteruMingguan() {
  seteru().forEach((s) => {
    s.kuat = clamp(s.kuat + rnd(-0.3, 0.4), 5, 100); s.hub = clamp(s.hub * 0.998, -100, 100);
    if (Math.random() > 0.05) return;
    if (s.hub <= -15) {
      const r = Math.random();
      if (r < 0.5) { kesanSemua(-0.1 - s.kuat / 500); ingat(s, "Menyerang anda di media"); log(`🗯️ ${s.nama} (${s.parti}) mengkritik anda secara terbuka.`, "buruk"); if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `${s.nama} bidas ${namaPenuh()}` }); }
      else if (r < 0.75 && s.jenis === "dalaman") { S.kempenParti = Math.max(0, (S.kempenParti || 0) - 3); ingat(s, "Melobi perwakilan menentang anda"); log(`🗳️ ${s.nama} melobi perwakilan parti menentang anda.`, "buruk"); }
      else { _vir(-1); ingat(s, "Menyebarkan khabar angin"); log(`📲 Khabar angin tentang anda disebarkan oleh penyokong ${s.nama}.`, "buruk"); }
    } else if (s.hub >= 50) { kesanSemua(0.08); ingat(s, "Memuji anda"); log(`🤝 ${s.nama} memuji kerja anda di kawasan.`, "baik"); }
  });
}
// Cabar pemilihan parti: seteru dalaman yang bermusuh menyukarkan peluang
{
  const _kp = typeof kempenDalamParti === "function" ? kempenDalamParti : null;
  if (_kp) kempenDalamParti = function () { const r = _kp.apply(this, arguments); const s = (S.seteru || []).find((x) => x.jenis === "dalaman"); if (s && s.hub < -30 && Math.random() < 0.4) { S.kempenParti = Math.max(0, S.kempenParti - 1.5); log(`🗳️ ${s.nama} turut berkempen menentang anda dalam pemilihan.`, "buruk"); } return r; };
}

// ---------- 43: Debat calon ----------
const TOPIK_DEBAT = ["kos sara hidup", "banjir dan saliran", "peluang pekerjaan belia", "harga rumah", "jalan raya rosak", "bekalan air", "kesihatan awam", "pendidikan anak-anak", "rasuah dan integriti", "harga barang petani"];
const GAYA_DEBAT = { fakta: ["📊 Hujah fakta & data", "ekonomi", "pengundi"], emosi: ["❤️ Cerita rakyat & emosi", "pidato", "kebajikan"], serang: ["⚔️ Serang rekod lawan", "debat", "risikan"] };
function lawanDebat() { const s = (S.seteru || seteru()).find((x) => x.jenis === "lawan"); return s ? s.nama : "Calon lawan"; }
function bolehDebat() { return S.calon && fasaPRN() === "kempen" && (!S.debat || S.debat.prn !== S.prn); }
function mulaDebat() {
  if (!bolehDebat()) return;
  S.debat = { prn: S.prn, pus: 0, skor: 0, lawan: 0, topik: [...TOPIK_DEBAT].sort(() => Math.random() - 0.5).slice(0, 3), log: [] };
  pusinganDebat();
}
function pusinganDebat() {
  const D = S.debat;
  modal(`🎙️ Debat calon — pusingan ${D.pus + 1}/3`, `<p>Lawan: <b>${esc(lawanDebat())}</b>. Topik: <b>${esc(D.topik[D.pus])}</b>.</p><p class="kecil">Skor setakat ini: anda ${D.skor} — lawan ${D.lawan}</p>
    ${Object.entries(GAYA_DEBAT).map(([k, [n, a, b]]) => `<button class="pilihan" onclick="jawabDebat('${k}')">${n}<br><span class="kecil">kekuatan: ${a} ${lvl(a)}, ${b} ${lvl(b)}</span></button>`).join("")}`);
}
function jawabDebat(gaya) {
  const D = S.debat; if (!D || D.pus >= 3) return;
  const [n, a, b] = GAYA_DEBAT[gaya];
  // Lawan cenderung kepada satu gaya; gaya yang "mematahkan" gaya lawan dapat bonus
  const gL = pick(Object.keys(GAYA_DEBAT)), patah = { fakta: "emosi", emosi: "serang", serang: "fakta" };
  const saya = Math.round(10 + lvl(a) * 4 + lvl(b) * 2 + lvl("pidato") * 1.5 + rint(0, 25) + (patah[gaya] === gL ? 12 : 0));
  const lw = Math.round(rint(12, 42) + ((S.seteru || []).find((x) => x.jenis === "lawan")?.kuat || 40) * 0.15 + (patah[gL] === gaya ? 12 : 0));
  const menang = saya >= lw; D.skor += menang ? 1 : 0; D.lawan += menang ? 0 : 1;
  D.log.push(`${D.topik[D.pus]}: ${n} vs ${GAYA_DEBAT[gL][0]} → ${menang ? "anda menang" : "lawan menang"}`);
  xp(a, 5); xp("debat", 4); D.pus++;
  document.querySelectorAll(".modal").forEach((m) => m.remove());
  if (D.pus < 3) return pusinganDebat();
  const m = D.skor >= 2;
  kesanSemua(m ? 0.6 + D.skor * 0.2 : -0.4); _vir(m ? 2 : -1);
  log(`🎙️ Debat calon tamat: ${D.skor}–${D.lawan}. ${m ? "Anda dianggap menang debat!" : "Lawan dianggap lebih meyakinkan."}`, m ? "baik penting" : "buruk");
  if (typeof beritaBaru === "function") beritaBaru({ sek: "kawasan", jenis: m ? "puji" : "kritik", pemain: true, tajuk: m ? `${namaPenuh()} menang debat calon menentang ${lawanDebat()}` : `${lawanDebat()} lebih meyakinkan dalam debat calon` });
  modal("🎙️ Keputusan debat", `<p><b>${m ? "Anda menang" : "Anda kalah"} ${D.skor}–${D.lawan}</b></p>${D.log.map((x) => `<div class="kecil">• ${esc(x)}</div>`).join("")}`);
  simpan(); render();
}

// ---------- Paparan ----------
function vHidupPeribadi() {
  const H = hidupSaya(), u = S.umur || 32;
  let h = `<section class="kad"><h3>🧑 Diri Saya</h3><div class="harta-ring"><div><span class="kecil">Umur</span><b>${u}</b></div><div><span class="kecil">Kesihatan</span><b class="${H.sihat < 40 ? "merah" : H.sihat >= 70 ? "hijau" : ""}">${H.sihat.toFixed(0)}</b></div><div><span class="kecil">Tekanan</span><b class="${H.stres > 70 ? "merah" : ""}">${H.stres.toFixed(0)}</b></div><div><span class="kecil">Status</span><b>${H.pasangan ? "Berkahwin" : "Bujang"}</b></div></div>
    <p class="kecil">Tekanan naik setiap minggu (lebih tinggi bagi jawatan besar). Tekanan tinggi menjejaskan kesihatan dan keluarga; kesihatan terlalu rendah boleh menyebabkan anda dimasukkan ke hospital.</p>
    <div class="dana-grid">${AKSI_HIDUP.filter((A) => !A.perlu || A.perlu(H)).map((A) => `<button onclick="aksiHidup('${A.id}')" ${cdH(A.id, A.cd) ? "disabled" : ""}>${A.ikon} ${A.nama}${lblH(A.id, A.cd)}<br><span class="kecil">${A.kos ? RM(A.kos) + " · " : ""}${esc(A.teks)}</span></button>`).join("")}</div></section>`;
  h += `<section class="kad"><h3>👪 Keluarga</h3>`;
  if (H.pasangan) h += `<div class="baris-s"><span>💞 <b>${esc(H.pasangan.nama)}</b> <span class="kecil">· ${esc(H.pasangan.kerja)}</span></span><span class="kecil">hubungan ${H.pasangan.hub.toFixed(0)}</span></div>${bar(H.pasangan.hub, H.pasangan.hub < 30 ? "#c0392b" : "#d63384")}`;
  else h += `<p class="kecil">Anda belum berkahwin.</p>${H.calonJodoh ? `<div class="baris"><button onclick="berkahwin()">💍 Berkahwin dengan ${esc(H.calonJodoh.nama)} (${RM(30000)})</button></div>` : `<div class="baris"><button class="kedua" onclick="cariJodoh()" ${cdH("jodoh", 8) ? "disabled" : ""}>💌 Cari jodoh${lblH("jodoh", 8)}</button></div>`}`;
  h += H.anak.length ? H.anak.map((a, i) => `<div class="baris-s"><span>${a.j === "L" ? "👦" : "👧"} ${esc(a.nama)} <span class="kecil">· ${a.umur} tahun · hubungan ${a.hub.toFixed(0)}${H.pewaris === a.nama ? " · 👑 pewaris" : ""}</span></span>${a.umur >= 21 && H.pewaris !== a.nama ? `<button class="kecil kedua" onclick="pilihPewaris(${i})">👑 Pewaris</button>` : ""}</div>`).join("") : `<p class="kecil">Tiada anak.</p>`;
  h += `<p class="kecil">Keluarga yang rapat boleh membantu kempen; anak dewasa yang renggang berisiko mencetuskan skandal.</p></section>`;
  h += `<section class="kad"><h3>🌅 Persaraan</h3><p class="kecil">Skor legasi semasa: <b>${skorLegasi()}</b>. ${u >= 60 ? "Anda boleh bersara bila-bila masa." : `Pilihan bersara dibuka pada umur 60 (${60 - u} tahun lagi).`}</p>
    ${S.bersara ? `<p>Anda telah bersara pada ${tarikh(S.bersara.w).teks}. Skor legasi akhir: <b>${S.bersara.skor}</b>.</p>` : u >= 60 ? `<button class="kedua" onclick="bersara()">🌅 Bersara daripada politik</button>` : ""}</section>`;
  return h;
}
function vHidupSeteru() {
  return `<section class="kad"><h3>⚔️ Seteru Politik</h3><p class="kecil">Tiga tokoh rekaan yang mengingati tindakan anda. Musuh menyerang di media dan melobi menentang anda; kawan memuji dan boleh diajak bekerjasama.</p></section>`
    + seteru().map((s) => `<section class="kad"><div class="baris-s"><span><b>${esc(s.nama)}</b> <span class="kecil">· ${esc(s.parti)} · ${s.jenis === "dalaman" ? "pesaing dalam parti" : "lawan politik"}</span></span><span>${labelHub(s.hub)}</span></div>
      <div class="kecil">Kekuatan ${s.kuat.toFixed(0)} · hubungan ${s.hub.toFixed(0)}</div>${bar((s.hub + 100) / 2, s.hub < 0 ? "#c0392b" : "#1e8449")}
      <div class="baris">${Object.entries(AKSI_SETERU).filter(([k]) => k !== "pakat" || s.hub >= 50).map(([k, [n, kos, t]]) => `<button class="kecil ${k === "serang" || k === "siasat" ? "kedua" : ""}" title="${esc(t)}" onclick="aksiSeteru(${s.id},'${k}')" ${bakiCd(`st_${s.id}_${k}`, 4) ? "disabled" : ""}>${n}${kos ? ` (${RM(kos)})` : ""}</button>`).join("")}</div>
      ${s.mem.length ? `<details class="lipat"><summary>🧠 Memori (${s.mem.length}) ▾</summary>${s.mem.map((m) => `<div class="kecil">${tarikh(m.w).teks}: ${esc(m.t)}</div>`).join("")}</details>` : ""}</section>`).join("");
}
function vKehidupan() {
  return subTab("hidup", [["peribadi", "🧑 Peribadi & Keluarga", vHidupPeribadi], ["seteru", "⚔️ Seteru", vHidupSeteru, true]]);
}

// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__kehidupan(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const t0 = tarikh().tahun, w = S.minggu;
    const r = _ms.apply(this, a);
    if (S && S.minggu !== w) { hidupMingguan(tarikh().tahun !== t0); seteruMingguan(); }
    return r;
  };
  const _vs = vSaya;
  vSaya = function vSaya__kehidupan() {
    return subTab("saya", [["kewangan", "💵 Kewangan & Harta", vKewangan, true], ["kemahiran", "📚 Kemahiran", vKemahiran, true], ["hidup", "🧑 Kehidupan", vKehidupan, true]]);
  };
  void _vs;
  const _vp = vPRN;
  vPRN = function vPRN__kehidupan() {
    let h = _vp.apply(this, arguments);
    if (bolehDebat()) h += `<section class="kad"><h3>🎙️ Debat Calon</h3><p class="kecil">Sekali setiap pilihan raya. 3 pusingan; pilih gaya hujah yang sesuai dengan kemahiran anda (Pidato, Debat, Ekonomi, Risikan…).</p><button onclick="mulaDebat()">🎙️ Sertai debat menentang ${esc(lawanDebat())}</button></section>`;
    else if (S.debat && S.debat.prn === S.prn && S.debat.pus >= 3) h += `<section class="kad"><p class="kecil">🎙️ Debat calon: keputusan ${S.debat.skor}–${S.debat.lawan}.</p></section>`;
    return h;
  };
}
