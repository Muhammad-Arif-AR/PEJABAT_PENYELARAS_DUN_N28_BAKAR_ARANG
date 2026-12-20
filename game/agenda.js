// ============================================================
// FASA 3: AGENDA MESYUARAT PINTAR
// - Ikut peringkat (Cawangan/Kawasan/Negeri/Pusat), sayap (Induk/Pemuda/Muslimat/Ulama/Muslimat Muda/
//   Penyokong), bidang Lajnah, dan gabungan ikut peringkat.
// - ~60% agenda masa nyata (sokongan DM, aduan, PRN, kritik komponen, banjir, tabung, SPRM, PRK,
//   pemilihan, berita…) + ~40% kombinasi (>1000 variasi setiap peringkat/sayap).
// - Tidak sama dalam bulan yang sama; tidak berulang dalam 6 bulan di mesyuarat yang sama.
// - 3–4 pilihan, kesan sebenar (terapKesan + kos + hubungan gabungan + kemahiran).
// Agenda disimpan dalam rekod mesyuarat (m.ag); agM(m) memberi agenda (pintar atau senarai lama).
// ============================================================
function agM(m, pool = AGENDA_PARTI) { return m?.ag || pool[m?.a] || pool[0]; }
const SKALA_AG = { cawangan: 0.6, kawasan: 1, negeri: 2, pusat: 3.5 };
const _k4 = (v) => ({ melayu: v, cina: v, india: v, lain: v });

function sayapKonteks(kunci) {
  const s = String(kunci || "").split("|");
  if (s[0] === "gab") return { jenis: "gab", lv: s[1] || "kawasan", sy: "induk" };
  if (s[0] === "lajnah") return { jenis: "lajnah", lv: s[1] || "kawasan", sy: "induk", bidang: s[2] };
  return { jenis: "parti", lv: s[0] || "kawasan", sy: s[1] || "induk" };
}
function jenisSayap(sid) {
  const t = String(sid || "induk").toLowerCase();
  if (/pemuda|angkatan|youth|amk|armada|puteri/.test(t)) return "pemuda";
  if (/muslimat muda|ameerah/.test(t)) return "ameerah";
  if (/muslimat|wanita/.test(t)) return "muslimat";
  if (/ulama/.test(t)) return "ulama";
  if (/penyokong|dhpp|bukan islam/.test(t)) return "penyokong";
  return "induk";
}

// ---------- Agenda masa nyata ----------
function agendaNyata(c) {
  const L = [], s = SKALA_AG[c.lv] || 1, gabJ = c.jenis === "gab";
  const dmL = DM.map((d, i) => ({ d, i, v: sok(i) })).sort((a, b) => a.v - b.v)[0];
  const hub = gabJ ? 3 : 0;
  if (dmL && dmL.v < 45) L.push({ key: "dm_" + dmL.i, t: `Strategi memulihkan sokongan di DM ${dmL.d.nama} (${dmL.v.toFixed(0)}%)`, p: [
    { t: `Gerak jentera turun padang ke ${dmL.d.nama} (${RM(Math.round(4000 * s))})`, kos: Math.round(4000 * s), kesan: { kaum: _k4(0.25), jentera: 1 }, dm: [dmL.i, 1.2], skill: "organisasi" },
    { t: "Program kebajikan khas (tabung parti)", kesan: { tabung: -Math.round(6000 * s), kaum: _k4(0.2) }, dm: [dmL.i, 0.8], skill: "kebajikan" },
    { t: "Kempen media sosial bertumpu", kesan: { viral: 2 }, dm: [dmL.i, 0.4], skill: "media" },
    { t: "Serah kepada cawangan setempat", kesan: { pengaruh: -0.3 } }] });
  const aduan = (S.aduan || []).length;
  if (aduan >= 3) L.push({ key: "aduan", t: `${aduan} aduan rakyat belum selesai — tindakan segera`, p: [
    { t: "Tubuh pasukan petugas aduan (RM3,000)", kos: 3000, kesan: { pengaruh: 0.8, kaum: _k4(0.1) }, skill: "pentadbiran" },
    { t: "Desak agensi melalui surat rasmi", kesan: { pengaruh: 0.3 }, skill: "undang" },
    { t: "Tunggu peruntukan baharu", kesan: { pengaruh: -0.5, viral: -1 } }] });
  const lagi = S.prn - S.minggu;
  if (lagi > 0 && lagi <= 26) L.push({ key: "prn", t: `Persiapan ${jenisKerusi() === "parlimen" ? "PRU" : "PRN"}: ${lagi} minggu lagi${gabJ ? ` — penyelarasan jentera ${gab()}` : ""}`, p: [
    { t: `Latihan PACA & PAWE besar-besaran (${RM(Math.round(8000 * s))})`, kos: Math.round(8000 * s), kesan: { jentera: 2 }, hub, skill: "strategi" },
    { t: "Kumpul data pengundi atas pagar", kesan: { jentera: 1, pengaruh: 0.5 }, skill: "data" },
    { t: "Ceramah perdana setiap DM", kesan: { kaum: _k4(0.3), tabung: -Math.round(5000 * s) }, skill: "pidato" },
    { t: "Kekalkan gerak kerja biasa", kesan: {} }] });
  (S.respKomp || []).slice(0, 1).forEach((r) => L.push({ key: "komp_" + r.c, t: `Kritikan dan kerenah ${r.c} dalam ${gab()}`, p: [
    { t: `Hantar wakil berunding dengan ${r.c}`, kesan: { pengaruh: 0.5 }, hub: 4, hubC: r.c, skill: "rundingan" },
    { t: "Keluarkan kenyataan tegas", kesan: { pengaruh: 1, viral: 1 }, hub: -3, hubC: r.c, skill: "pidato" },
    { t: "Biarkan reda sendiri", kesan: {}, hub: -1, hubC: r.c }] }));
  const t = tarikh();
  if ([10, 11, 12, 1].includes(t.bulan)) L.push({ key: "banjir", t: `Persiapan musim banjir di ${S.kerusi.nnama}`, p: [
    { t: `Sedia pusat pemindahan & bot (${RM(Math.round(5000 * s))})`, kos: Math.round(5000 * s), kesan: { kaum: _k4(0.25) }, skill: "kebajikan" },
    { t: "Latih sukarelawan bencana", kesan: { jentera: 1, ahli: 20 }, skill: "organisasi" },
    { t: "Serah kepada agensi kerajaan", kesan: { pengaruh: -0.2 } }] });
  if (adaTabungParti() && (S.tabung?.[unitTabung()] || 0) < 20000) L.push({ key: "tabung", t: `Tabung ${namaUnit(unitTabung())} tinggal ${RM(S.tabung?.[unitTabung()] || 0)} — cara mengumpul dana`, p: [
    { t: "Majlis makan malam kutipan dana", kesan: { tabung: Math.round(15000 * s), pengaruh: 0.3 }, skill: "dana" },
    { t: "Kutipan derma dari ahli", kesan: { tabung: Math.round(8000 * s), ahli: -5 }, skill: "dana" },
    { t: "Jual cenderamata parti", kesan: { tabung: Math.round(5000 * s), viral: 0.5 }, skill: "perniagaan" },
    { t: "Kurangkan program bulan ini", kesan: { pengaruh: -0.3 } }] });
  if ((S.sprm || 0) > 20 || S.integ < 45) L.push({ key: "integ", t: "Isu integriti melibatkan pimpinan — pendirian parti", p: [
    { t: "Beri kerjasama penuh kepada SPRM", kesan: { integ: 3, pengaruh: -0.5 }, skill: "undang" },
    { t: "Pertahan pimpinan secara terbuka", kesan: { pengaruh: 1, integ: -2, viral: -1 } },
    { t: "Tubuh jawatankuasa disiplin dalaman", kesan: { integ: 1.5, pengaruh: 0.3 }, skill: "pentadbiran" }] });
  const pem = (S.pemilihan || 0) - S.minggu;
  if (pem > 0 && pem <= 12 && !gabJ) L.push({ key: "pemilihan", t: `Pemilihan parti dalam ${pem} minggu — tatacara & perpaduan`, p: [
    { t: "Seru pertandingan sihat", kesan: { pengaruh: 0.6, integ: 0.5 }, skill: "kepimpinan" },
    { t: "Bina pakatan sokongan (RM2,000)", kos: 2000, kesan: { pengaruh: 1.2 }, skill: "rangkaian" },
    { t: "Tidak campur tangan", kesan: {} }] });
  if (gabJ && typeof komponenLain === "function") { const c = komponenLain().sort((a, b) => hubSatu(a) - hubSatu(b))[0]; if (c && hubSatu(c) < 45) L.push({ key: "hub_" + c, t: `Hubungan dengan ${c} merenggang (${hubSatu(c).toFixed(0)}/100)`, p: [
    { t: `Beri ${c} lebih kerusi / jawatan`, kesan: { pengaruh: -0.5 }, hub: 6, hubC: c, skill: "rundingan" },
    { t: "Program bersama akar umbi (RM10,000)", kos: 10000, kesan: { kaum: _k4(0.15) }, hub: 4, hubC: c },
    { t: "Beri amaran kepada " + c, kesan: { pengaruh: 0.8 }, hub: -4, hubC: c }] }); }
  if (typeof musimSemasa === "function") musimSemasa().slice(0, 1).forEach((m) => L.push({ key: "musim_" + m.id, t: `Program sempena ${m.nama}`, p: [
    { t: `Rumah terbuka / jamuan rakyat (${RM(Math.round(6000 * s))})`, kos: Math.round(6000 * s), kesan: { kaum: _k4(0.25), pengaruh: 0.5 }, skill: "budaya" },
    { t: "Agih bantuan kepada asnaf", kesan: { tabung: -Math.round(4000 * s), kaum: _k4(0.2) }, skill: "kebajikan" },
    { t: "Ucapan di media sosial sahaja", kesan: { viral: 0.5 } }] }));
  const bk = (S.berita || []).find((b) => b.pemain && b.jenis === "kritik" && !b.induk && S.minggu - b.w < 4);
  if (bk) L.push({ key: "berita_" + bk.id, t: `Laporan media: "${bk.tajuk}"`, p: [
    { t: "Sidang media menjelaskan fakta", kesan: { viral: 1.5, pengaruh: 0.3 }, skill: "media" },
    { t: "Gerak penerangan ke akar umbi", kesan: { kaum: _k4(0.15) }, skill: "pidato" },
    { t: "Diamkan, fokus kerja", kesan: { viral: -0.5 } }] });
  return L;
}

// ---------- Agenda kombinasi (>1000 variasi setiap peringkat/sayap) ----------
const AG_TINDAKAN = ["Program", "Kempen", "Bengkel", "Jelajah", "Dialog", "Seminar", "Karnival", "Gerak kerja", "Konvensyen", "Forum"];
const AG_TOPIK = {
  induk: ["kesedaran mengundi", "pengukuhan cawangan", "perpaduan kaum", "kos sara hidup", "dasar parti", "pengambilan ahli baharu", "khidmat masyarakat", "latihan kepimpinan", "media sosial parti", "keselamatan komuniti", "pembangunan luar bandar", "ekonomi rakyat"],
  pemuda: ["kerjaya anak muda", "sukan & e-sukan", "usahawan muda", "Undi18 & pengundi baharu", "kesedaran dadah", "kemahiran digital", "sukarelawan belia", "mahasiswa & kampus", "motosikal & keselamatan jalan raya", "perumahan belia"],
  muslimat: ["kesihatan wanita", "keluarga bahagia", "usahawanita", "pendidikan awal kanak-kanak", "ibu tunggal", "keselamatan wanita", "kemahiran memasak & niaga", "wanita dalam politik", "kesihatan mental keluarga", "warga emas"],
  ameerah: ["kepimpinan siswi", "dakwah remaja", "kerjaya wanita muda", "kemahiran digital remaja", "keselamatan dalam talian", "kesihatan remaja", "sukan wanita", "keusahawanan remaja", "pendidikan tinggi", "sukarelawan"],
  ulama: ["kefahaman syariah", "pengurusan masjid", "tahfiz & pondok", "zakat & wakaf", "dakwah masyarakat", "fatwa semasa", "pendidikan agama", "ekonomi Islam", "akhlak remaja", "kebajikan asnaf"],
  penyokong: ["perpaduan rentas agama", "hak minoriti", "pendidikan vernakular", "ekonomi komuniti", "kesihatan komuniti", "penerangan dasar parti", "sukarelawan komuniti", "budaya & perayaan", "peniaga kecil", "warga emas"],
};
const AG_SASARAN = {
  cawangan: ["di peringkat cawangan", "untuk penduduk kampung", "bersama surau & rumah ibadat", "di kawasan perumahan", "bersama ketua kampung", "di pasar pagi", "di sekolah berdekatan", "untuk keluarga B40"],
  kawasan: ["di seluruh kawasan", "di DM paling lemah", "bersama cawangan", "di pusat bandar", "di kawasan luar bandar", "untuk pengundi atas pagar", "bersama NGO tempatan", "untuk peniaga kecil"],
  negeri: ["di seluruh negeri", "di kerusi marginal negeri", "bersama Exco & ADUN", "di kawasan pembangkang", "bersama komponen negeri", "di bandar utama negeri", "untuk belia negeri", "bersama agensi negeri"],
  pusat: ["di peringkat nasional", "di negeri-negeri sasaran", "bersama kementerian", "di media nasional", "bersama komponen gabungan", "di Sabah & Sarawak", "untuk diaspora rakyat", "bersama pertubuhan antarabangsa"],
};
const AG_MASA = ["bulan ini", "sebelum PRN", "sempena cuti sekolah", "hujung tahun", "secara berkala", "sempena hari kebangsaan"];
function agendaKombinasi(c) {
  const s = SKALA_AG[c.lv] || 1, js = c.jenis === "lajnah" ? "induk" : jenisSayap(c.sy);
  const topik = c.jenis === "lajnah" && typeof infoL === "function" && infoL(c.bidang) ? [infoL(c.bidang).nama.toLowerCase(), ...AG_TOPIK.induk.slice(0, 4)] : AG_TOPIK[js] || AG_TOPIK.induk;
  const i1 = rint(0, AG_TINDAKAN.length - 1), i2 = rint(0, topik.length - 1), i3 = rint(0, (AG_SASARAN[c.lv] || AG_SASARAN.kawasan).length - 1), i4 = rint(0, AG_MASA.length - 1);
  const t = `${AG_TINDAKAN[i1]} ${topik[i2]} ${(AG_SASARAN[c.lv] || AG_SASARAN.kawasan)[i3]} ${AG_MASA[i4]}`;
  const kos = Math.round((3000 + i1 * 400) * s / 100) * 100, gabJ = c.jenis === "gab";
  const sk = { pemuda: "belia", muslimat: "kebajikan", ameerah: "belia", ulama: "agama", penyokong: "budaya", induk: "organisasi" }[js] || "organisasi";
  return { key: `k${i1}_${i2}_${i3}_${i4}`, t, p: [
    { t: `Laksana besar-besaran (${RM(kos)})`, kos, kesan: { kaum: _k4(0.2), pengaruh: 0.6, ahli: Math.round(15 * s) }, skill: sk },
    { t: `Laksana bersama ${gabJ ? "semua komponen" : "sayap lain / komponen"}`, kesan: { kaum: _k4(0.12), pengaruh: 0.3 }, hub: gabJ ? 4 : 1, skill: "rundingan" },
    { t: "Laksana secara kecil (tabung parti)", kesan: { tabung: -Math.round(2000 * s), kaum: _k4(0.08) }, skill: sk },
    { t: "Tangguh ke bulan depan", kesan: { pengaruh: -0.2 } }] };
}

// ---------- Pemilih agenda (tidak ulang 6 bulan di mesyuarat sama; tidak sama dalam bulan) ----------
function agendaPintar(kunciForum) {
  const c = sayapKonteks(kunciForum);
  S.agHist ??= {};
  const H = (S.agHist[kunciForum] ??= []).filter((x) => S.minggu - x.w < 26);
  S.agHist[kunciForum] = H;
  const bulan = `${tarikh().tahun}-${tarikh().bulan}`;
  const guna = new Set([...H.map((x) => x.key), ...Object.values(S.agHist).flat().filter((x) => x.b === bulan).map((x) => x.key)]);
  let ag = null;
  if (Math.random() < 0.6) { const N = agendaNyata(c).filter((a) => !guna.has(a.key)); if (N.length) ag = pick(N); }
  for (let i = 0; !ag && i < 30; i++) { const a = agendaKombinasi(c); if (!guna.has(a.key)) ag = a; }
  ag ??= agendaKombinasi(c);
  H.push({ key: ag.key, w: S.minggu, b: bulan });
  return ag;
}
// Kesan tambahan pilihan agenda pintar (DM sasaran, hubungan komponen tertentu)
function kesanTambahAgenda(p, g = 1) {
  if (p.dm && DM[p.dm[0]]) S.bonus[p.dm[0]] += p.dm[1] * g;
  if (p.hubC && typeof ubahHub === "function") ubahHub((p.hub || 0) * 0.5, p.hubC);
}
{
  const _mb = mesyuaratBaru;
  mesyuaratBaru = function mesyuaratBaru__agenda() { _mb.apply(this, arguments); if (S.mesyuarat) S.mesyuarat.ag = agendaPintar(`kawasan|${S.pj?.sayap || "induk"}`); };
  const _ab = agendaBaru;
  agendaBaru = function agendaBaru__agenda(f) { _ab.apply(this, arguments); const m = mesy2()[f.kunci]; if (m) m.ag = agendaPintar(f.kunci); };
  const _mg = mulaMesyGab;
  mulaMesyGab = function mulaMesyGab__agenda() { const r = _mg.apply(this, arguments); if (S.mesyGab && !S.mesyGab.ag) S.mesyGab.ag = agendaPintar("gab|pusat"); return r; };
  // kesan tambahan apabila pilihan agenda pintar dipilih
  const _pa = pilihAgenda;
  pilihAgenda = function pilihAgenda__agenda(n) { const m = S.mesyuarat, p = m && !m.siap ? agM(m).p[n] : null; const r = _pa.apply(this, arguments); if (p && S.mesyuarat?.siap) kesanTambahAgenda(p); return r; };
  const _pa2 = pilihAgenda2;
  pilihAgenda2 = function pilihAgenda2__agenda(kunci, n) { const m = mesy2()[kunci], f = forumSaya().find((x) => x.kunci === kunci); const p = m && !m.siap && f ? agM(m, f.jenis === "gab" ? AGENDA_GAB : AGENDA_PARTI).p[n] : null; const r = _pa2.apply(this, arguments); if (p && mesy2()[kunci]?.siap) kesanTambahAgenda(p); return r; };
  const _pg = pilihAgendaGab;
  pilihAgendaGab = function pilihAgendaGab__agenda(n) { const M = S.mesyGab, p = M && !M.agendaSiap ? agM(M, AGENDA_GAB).p[n] : null; const r = _pg.apply(this, arguments); if (p && S.mesyGab?.agendaSiap) kesanTambahAgenda(p); return r; };
}
