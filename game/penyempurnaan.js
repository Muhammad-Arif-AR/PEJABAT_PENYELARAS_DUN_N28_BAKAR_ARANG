// ============================================================
// FASA 19 — Penyempurnaan rancangan (perkara 69, 78, 94, 123, 176)
// - 69  Ucapan / ceramah interaktif: pilih nada ikut khalayak (khalayak dijana daripada komposisi DM & lapisan pengundi).
// - 78  Strategi tarikh bubar (PM/MB pemain): analisis ekonomi, musim banjir, tinjauan, kestabilan → cadangan.
// - 94  PAC / Jawatankuasa Pilihan Khas: pengerusi (konvensyen: pembangkang), siasatan projek, laporan → berita.
// - 123 Jadual mingguan (pilihan dalam Tetapan): slot masa terhad setiap minggu; setiap tindakan mengambil satu slot.
// - 176 Umur & kesihatan watak: umur bertambah setiap tahun, risiko sakit meningkat; meninggal dunia → waris (legasi).
// ============================================================

// ---------- 69: Ucapan interaktif ----------
const NADA_UCAPAN = {
  emosi: { nama: "❤️ Emosi & kisah rakyat", suka: ["emas", "teras"] },
  fakta: { nama: "📊 Fakta & data", suka: ["belia", "luar"] },
  agama: { nama: "📿 Nilai agama & moral", suka: ["emas", "teras"] },
  humor: { nama: "😄 Santai & jenaka", suka: ["belia", "teras"] },
  serang: { nama: "⚔️ Serang lawan", suka: ["belia"] },
  visi: { nama: "🚀 Visi masa depan", suka: ["belia", "luar"] },
};
const KHALAYAK = [
  { id: "emas", nama: "warga emas di surau / dewan orang ramai", lapis: "emas" },
  { id: "belia", nama: "anak muda di kafe & kampus", lapis: "belia" },
  { id: "teras", nama: "penduduk kampung di majlis kenduri", lapis: "teras" },
  { id: "luar", nama: "pekerja bandar yang pulang bercuti", lapis: "luar" },
];
function ucapanSaya() {
  const U = (S.ucapan ??= { khalayak: null, dm: 0, rekod: [] });
  if (!U.khalayak) { U.khalayak = pick(KHALAYAK).id; U.dm = rint(0, DM.length - 1); }
  return U;
}
function sampaiUcapan(nada) {
  const U = ucapanSaya(), N = NADA_UCAPAN[nada], K = KHALAYAK.find((k) => k.id === U.khalayak);
  if (!N || !K) return;
  if (sejukLagi("ucapan", 2)) return render();
  const kena = N.suka.includes(K.id), d = DM[U.dm];
  const melayu = (d?.kaum?.melayu ?? 50) > 60;
  let skor = (kena ? 1 : -0.4) + lvl("pidato") * 0.08 + rnd(-0.3, 0.3);
  if (nada === "agama" && !melayu) skor -= 0.5; // khalayak majmuk
  if (nada === "serang" && Math.random() < 0.2) { _int(-1); skor -= 0.3; }
  S.bonus[U.dm] += skor * 0.5; if (typeof lapis === "function") lapis()[K.lapis].sok += skor;
  if (skor > 0.8) _vir(1);
  xp("pidato", kena ? 6 : 3);
  const teks = skor > 0.8 ? "disambut dengan tepukan gemuruh" : skor > 0 ? "diterima baik" : "kurang mendapat sambutan; nada anda tidak kena dengan khalayak";
  U.rekod.unshift({ w: S.minggu, t: `${N.nama} kepada ${K.nama} (${d?.nama || ""}): ${teks}` }); U.rekod.length = Math.min(U.rekod.length, 8);
  log(`🎤 Ucapan ${N.nama.slice(2).toLowerCase()} kepada ${K.nama} di ${d?.nama || "kawasan"} ${teks}.`, skor > 0 ? "baik" : "buruk");
  U.khalayak = null; simpan(); render();
}
function kadUcapan() {
  const U = ucapanSaya(), K = KHALAYAK.find((k) => k.id === U.khalayak), d = DM[U.dm];
  return `<section class="kad"><h3>🎤 Ucapan Interaktif</h3><p>Khalayak minggu ini: <b>${esc(K.nama)}</b> di <b>${esc(d?.nama || "")}</b>${d?.kaum ? ` <span class="kecil">(Melayu ${d.kaum.melayu}% · Cina ${d.kaum.cina}% · India ${d.kaum.india}%)</span>` : ""}.</p>
    <p class="kecil">Pilih nada yang sesuai dengan khalayak. Nada yang tidak kena boleh menjejaskan sokongan.</p>
    <div class="baris">${Object.entries(NADA_UCAPAN).map(([k, N]) => `<button class="kecil kedua" onclick="sampaiUcapan('${k}')" ${bakiCd("ucapan", 2) ? "disabled" : ""}>${N.nama}</button>`).join("")}</div>
    ${U.rekod.length ? U.rekod.slice(0, 4).map((r) => `<p class="kecil">${tarikh(r.w).teks}: ${esc(r.t)}</p>`).join("") : ""}</section>`;
}

// ---------- 78: Strategi tarikh bubar ----------
function analisisBubar(id) {
  const L = [], t = tarikh(), sp = sokPurata();
  const banjir = [11, 12, 1, 2].includes(t.bulan);
  L.push([banjir ? "❌" : "✅", banjir ? "Musim tengkujuh: risiko banjir menjejaskan keluar mengundi & dikritik" : "Bukan musim banjir"]);
  const eko = typeof negara === "function" ? negara().pertumbuhan : 4;
  L.push([eko >= 4 ? "✅" : "⚠️", `Pertumbuhan ekonomi ${eko.toFixed(1)}%${eko >= 4 ? " (rakyat yakin)" : " (perlahan)"}`]);
  L.push([sp >= 52 ? "✅" : sp >= 47 ? "⚠️" : "❌", `Tinjauan sokongan kawasan anda ${sp.toFixed(1)}%`]);
  const kes = S.tadbir?.kestabilan; if (kes != null) L.push([kes >= 50 ? "✅" : "⚠️", `Kestabilan kerajaan ${kes.toFixed(0)}`]);
  const kh = S.tadbir?.kosHidup; if (kh != null) L.push([kh <= 55 ? "✅" : "❌", `Kos sara hidup ${kh.toFixed(0)}${kh > 55 ? " (tinggi — rakyat marah)" : ""}`]);
  if ([3, 4].includes(t.bulan)) L.push(["⚠️", "Hampir musim perayaan/puasa: kempen lebih sukar"]);
  const umur = typeof umurPenggal === "function" ? umurPenggal(id) : 0;
  L.push([umur >= 208 ? "⚠️" : "✅", `Usia penggal ${Math.floor(umur / 52)} tahun ${umur % 52} minggu${umur >= 208 ? " (semakin hampir bubar automatik)" : ""}`]);
  const baik = L.filter((x) => x[0] === "✅").length, buruk = L.filter((x) => x[0] === "❌").length;
  return { L, cadang: buruk === 0 && baik >= L.length - 1 ? "Masa yang baik untuk membubarkan Dewan." : buruk >= 2 ? "Tangguhkan pembubaran: terlalu banyak faktor tidak memihak." : "Pertimbangkan: faktor bercampur." };
}
function kadStrategiBubar(id) {
  if (typeof dikawalPemain !== "function" || !dikawalPemain(id)) return "";
  const A = analisisBubar(id);
  return `<section class="kad"><h3>🧮 Strategi Tarikh Bubar</h3>${A.L.map(([i, t]) => `<p class="kecil">${i} ${esc(t)}</p>`).join("")}<p><b>Cadangan penasihat:</b> ${esc(A.cadang)}</p></section>`;
}

// ---------- 94: PAC & Jawatankuasa Pilihan Khas ----------
function pac() { return (S.pac ??= { jaw: null, siasat: null, laporan: [] }); }
function sertaiPAC(pengerusi) {
  const P = pac(); if (!S.adun) return;
  if (sejukLagi("pacJaw", 26)) return render();
  if (pengerusi && !pembangkang()) return toast("Konvensyen: Pengerusi PAC daripada pihak pembangkang.");
  const ok = !pengerusi || Math.random() < clamp(0.3 + (S.pengaruh || 0) / 150 + lvl("kewangan") * 0.03, 0.2, 0.85);
  if (ok) { P.jaw = pengerusi ? "Pengerusi" : "Ahli"; tambahPengaruh(pengerusi ? 2 : 0.5); log(`🔍 Anda dilantik sebagai ${P.jaw} Jawatankuasa Kira-kira Wang Awam (PAC).`, "baik penting"); }
  else log("🔍 Pencalonan anda sebagai Pengerusi PAC tidak berjaya.", "buruk");
  simpan(); render();
}
const SASARAN_SIASAT = ["projek hospital lewat siap", "pembelian aset pertahanan", "projek jalan raya luar bandar", "sistem IT kementerian yang gagal", "program subsidi baja", "projek perumahan terbengkalai"];
function mulaSiasatPAC() {
  const P = pac(); if (!P.jaw || P.siasat) return;
  if (sejukLagi("pacSiasat", 13)) return render();
  P.siasat = { t: pick(SASARAN_SIASAT), w: S.minggu, siap: S.minggu + rint(4, 8), bukti: 0 };
  log(`🔍 PAC memulakan siasatan terhadap ${P.siasat.t}.`); simpan(); render();
}
function panggilSaksiPAC() {
  const P = pac(); if (!P.siasat) return;
  if (sejukLagi("pacSaksi", 2)) return render();
  P.siasat.bukti = clamp(P.siasat.bukti + rint(10, 25) + lvl("undang") * 2, 0, 100); xp("kewangan", 4);
  log(`🔍 PAC memanggil pegawai kementerian memberi keterangan (${P.siasat.t}).`); simpan(); render();
}
function selesaiSiasatPAC() {
  const P = pac(), X = P.siasat; if (!X) return;
  const kuat = X.bukti >= 50;
  P.laporan.unshift({ w: S.minggu, t: X.t, kuat }); P.laporan.length = Math.min(P.laporan.length, 10); P.siasat = null;
  _int(1); _vir(kuat ? 2 : 0.5); if (P.jaw === "Pengerusi") tambahPengaruh(kuat ? 2 : 0.5);
  if (!pembangkang() && kuat) ubahHub?.(-2);
  if (kuat && S.tadbir) S.tadbir.kestabilan = clamp(S.tadbir.kestabilan - 3, 0, 100);
  beritaBaru?.({ sek: "politik", jenis: kuat ? "buruk" : "neutral", pemain: 1, tajuk: `Laporan PAC: ${kuat ? "kelemahan serius dikesan dalam" : "beberapa teguran terhadap"} ${X.t}` });
  log(`📕 Laporan PAC mengenai ${X.t} dibentangkan di Dewan${kuat ? ": dapatan serius!" : "."}`, kuat ? "baik penting" : "");
}
function kadPAC() {
  if (!S.adun) return "";
  const P = pac();
  let h = `<section class="kad"><h3>🔍 PAC & Jawatankuasa Pilihan Khas</h3>`;
  if (!P.jaw) h += `<p class="kecil">Jawatankuasa Kira-kira Wang Awam memantau perbelanjaan kerajaan. Mengikut konvensyen, pengerusinya daripada pihak pembangkang.</p><div class="baris"><button class="kecil" onclick="sertaiPAC(false)" ${bakiCd("pacJaw", 26) ? "disabled" : ""}>Sertai sebagai ahli</button>${pembangkang() ? `<button class="kecil kedua" onclick="sertaiPAC(true)" ${bakiCd("pacJaw", 26) ? "disabled" : ""}>Calon Pengerusi</button>` : ""}</div>`;
  else {
    h += `<p>Anda <b>${esc(P.jaw)}</b> PAC.</p>`;
    if (P.siasat) h += `<p>Siasatan: <b>${esc(P.siasat.t)}</b> · bukti ${P.siasat.bukti}/100 · laporan ${tarikh(P.siasat.siap).teks}</p><button class="kecil" onclick="panggilSaksiPAC()" ${bakiCd("pacSaksi", 2) ? "disabled" : ""}>Panggil saksi</button>`;
    else h += `<button class="kecil" onclick="mulaSiasatPAC()" ${bakiCd("pacSiasat", 13) ? "disabled" : ""}>Mula siasatan baharu ${labelCd("pacSiasat", 13)}</button>`;
  }
  h += P.laporan.slice(0, 4).map((l) => `<p class="kecil">${tarikh(l.w).teks}: Laporan ${esc(l.t)} ${l.kuat ? "(dapatan serius)" : "(teguran)"}</p>`).join("");
  return h + `</section>`;
}

// ---------- 123: Jadual mingguan (slot masa) ----------
const slotMaks = () => 10 + Math.floor(lvl("stamina") / 2) + Math.floor(lvl("masa") / 2) - (S.hidup && S.hidup.stres > 70 ? 2 : 0);
function slotSaya() { const J = (S.jadual ??= { w: S.minggu, guna: 0 }); if (J.w !== S.minggu) { J.w = S.minggu; J.guna = 0; } return J; }
function kadJadual() {
  if (TETAPAN.jadual !== true || !S || S.tamat) return "";
  const J = slotSaya(), m = slotMaks();
  return `<section class="kad"><h3>🗓️ Jadual Minggu Ini</h3><div class="baris-s"><span>Slot masa digunakan</span><b>${J.guna}/${m}</b></div>${bar(J.guna / m * 100, J.guna >= m ? "#c0392b" : "#2471a3")}<p class="kecil">Setiap tindakan (ceramah, mesyuarat, ziarah, kursus...) mengambil satu slot. Stamina & pengurusan masa menambah slot; tekanan tinggi mengurangkannya.</p></section>`;
}

// ---------- 176: Umur & kesihatan ----------
function umurMingguan(tahunBaru) {
  const H = typeof hidupSaya === "function" ? hidupSaya() : null; if (!H) return;
  if (tahunBaru) {
    S.umur = (S.umur || 32) + 1;
    if (S.umur >= 55) H.sihat = clamp(H.sihat - (S.umur - 50) * 0.3, 0, 100);
    log(`🎂 Anda kini berumur ${S.umur} tahun.`);
  }
  const risiko = Math.max(0, S.umur - 50) / 4000 + (H.sihat < 40 ? 0.004 : 0) + (H.stres > 80 ? 0.002 : 0);
  if (Math.random() < risiko && !S.sakit) {
    S.sakit = { w: S.minggu, sembuh: S.minggu + rint(3, 8) }; H.sihat = clamp(H.sihat - 15, 0, 100);
    log("🏥 Anda dimasukkan ke hospital dan perlu berehat beberapa minggu. Aktiviti kawasan terjejas.", "buruk penting");
  }
  if (S.sakit) { kesanSemua(-0.02); if (S.minggu >= S.sakit.sembuh) { log("💪 Anda sembuh dan kembali bertugas.", "baik"); S.sakit = null; } }
  if (S.umur >= 70 && H.sihat < 20 && Math.random() < 0.01 + (S.umur - 70) * 0.003) meninggalDunia();
}
function meninggalDunia() {
  const H = hidupSaya(), skor = typeof skorLegasi === "function" ? skorLegasi() : 0;
  S.bersara = { w: S.minggu, skor, pewaris: H.pewaris, meninggal: true }; S.tamat = true;
  log(`🕊️ ${typeof namaPenuh === "function" ? namaPenuh() : S.nama} meninggal dunia pada usia ${S.umur} tahun. Skor legasi: ${skor}.${H.pewaris ? ` ${H.pewaris} meneruskan legasi keluarga.` : ""}`, "penting");
  beritaBaru?.({ sek: "politik", jenis: "puji", pemain: 1, tajuk: `Negara berkabung: ${S.nama} meninggal dunia${H.pewaris ? `; ${H.pewaris} dijangka meneruskan perjuangan` : ""}` });
  modal("🕊️ Al-Fatihah / Berehatlah dengan tenang", `<p>Watak anda meninggal dunia pada usia ${S.umur} tahun.</p><p>Skor legasi: <b>${skor}</b>${H.pewaris ? `<br>Pewaris: <b>${esc(H.pewaris)}</b>` : ""}</p>`);
}
function kadKesihatan() {
  if (!S.sakit) return "";
  return `<section class="kad"><h3>🏥 Sedang Bercuti Sakit</h3><p class="kecil">Dijangka sembuh ${tarikh(S.sakit.sembuh).teks}. Sokongan kawasan menyusut perlahan; pertimbangkan pegawai menjalankan tugas.</p></section>`;
}

// ---------- Cangkuk ----------
{
  TETAPAN_ASAL.jadual = false; TETAPAN.jadual ??= false;
  const _mt = menuTetapan;
  menuTetapan = function menuTetapan__penyempurnaan() {
    const h = _mt.apply(this, arguments);
    const x = pilihanTetapan("jadual", "Jadual mingguan (slot masa)", [[false, "Mati"], [true, "Hidup"]], "Cabaran tambahan: bilangan tindakan setiap minggu terhad mengikut slot masa.");
    return h.replace(`<div class="baris"><button class="kedua" onclick="TETAPAN={...TETAPAN_ASAL}`, x + `<div class="baris"><button class="kedua" onclick="TETAPAN={...TETAPAN_ASAL}`);
  };
  const _sl = sejukLagi;
  sejukLagi = function sejukLagi__penyempurnaan(id, mgg) {
    if (TETAPAN.jadual === true && S && !S.tamat) {
      const J = slotSaya();
      if ((S.cd[id] ?? -99) + mgg - S.minggu <= 0 && J.guna >= slotMaks()) { toast("🗓️ Slot masa minggu ini sudah penuh. Tekan Bulan Seterusnya."); return true; }
      const r = _sl.apply(this, arguments); if (!r) J.guna++; return r;
    }
    return _sl.apply(this, arguments);
  };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__penyempurnaan(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu, th = tarikh().tahun; const r = _ms.apply(this, a);
    if (S && S.minggu !== w && !S.tamat) {
      umurMingguan(tarikh().tahun !== th);
      const P = pac(); if (P.siasat && S.minggu >= P.siasat.siap) selesaiSiasatPAC();
      if (P.jaw && (!S.adun || (P.jaw === "Pengerusi" && !pembangkang()))) { P.jaw = null; P.siasat = null; }
    }
    return r;
  };
  const _kp = kadPembubaran;
  kadPembubaran = function kadPembubaran__penyempurnaan(id = idJurisSaya()) { return _kp.apply(this, arguments) + kadStrategiBubar(id); };
  const _vu = vUtama;
  vUtama = function vUtama__penyempurnaan() { return kadKesihatan() + kadJadual() + _vu.apply(this, arguments); };
  if (typeof vMasyarakat === "function") { const _vm = vMasyarakat; vMasyarakat = function () { return kadUcapan() + _vm.apply(this, arguments); }; }
  if (typeof vTadbir === "function") { const _vt = vTadbir; vTadbir = function () { return _vt.apply(this, arguments) + kadPAC(); }; }
}
