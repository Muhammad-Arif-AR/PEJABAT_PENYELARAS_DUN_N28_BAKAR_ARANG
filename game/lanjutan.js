// ============================================================
// LANJUTAN: panduan bertugas, ciri diperkenal berperingkat, cabaran senario berobjektif,
// skor warisan terperinci, pencapaian tambahan.
// ============================================================

// ---------- Panduan permulaan bertugas (menggantikan panduan baca-sahaja) ----------
const TUGAS_PANDUAN = [
  { id: "kawasan", t: "🏠 Buka Kawasan Saya", isi: "Menu <b>Kawasan</b> menunjukkan semua DM anda. Petak merah ialah DM lemah.", ok: () => S.jejakT?.kawasan || S.jejakT?.dm, tab: "kawasan" },
  { id: "aktiviti", t: "📍 Jalankan aktiviti di satu DM", isi: "Tekan petak DM (cuba yang merah), kemudian pilih satu aktiviti untuk menaikkan sokongan.", ok: () => S.jejakT?.aktiviti, tab: "kawasan" },
  { id: "aduan", t: "📨 Selesaikan satu aduan", isi: "Aduan yang dibiarkan sehingga tamat tempoh akan tular dan menjatuhkan sokongan.", ok: () => S.jejakT?.aduan, tab: "aduan" },
  { id: "parti", t: "🚩 Lawati menu Politik", isi: "Hadiri mesyuarat, bertanding jawatan semasa pemilihan dan kumpul dana parti.", ok: () => S.jejakT?.parti, tab: "parti" },
  { id: "berita", t: "🗞️ Baca berita", isi: "Berita bertanda ⭐ melibatkan anda. Beri respons supaya imej terjaga.", ok: () => S.jejakT?.berita, tab: "berita" },
  { id: "minggu", t: "⏭️ Tekan Bulan Seterusnya", isi: "Selesaikan dahulu <b>⚡ Perlu tindakan</b>, kemudian tekan <b>Bulan Seterusnya</b>.", ok: () => S.minggu > (S.tutorialMula ?? 0), tab: "utama" },
];
function pergiPanduan(tab) { TAB = tab; render(); window.scrollTo(0, 0); }
kadTutorial = function kadTutorial__lanjutan() {
  if (S.tutorial == null) S.tutorial = S.minggu < 2 ? 0 : -1;
  if (S.tutorial < 0) return "";
  S.tutorialMula ??= S.minggu; S.tutorialOk ??= {};
  TUGAS_PANDUAN.forEach((g) => { if (!S.tutorialOk[g.id] && g.ok()) { S.tutorialOk[g.id] = 1; tambahPengaruh(0.5); log(`📘 Panduan: "${g.t.replace(/^\S+\s/, "")}" selesai (+0.5 pengaruh).`, "baik"); } });
  const n = TUGAS_PANDUAN.findIndex((g) => !S.tutorialOk[g.id]);
  if (n < 0) {
    S.tutorial = -1; S.tutorialTamat = true; tambahPengaruh(2); ubahWang(5000, "Ganjaran tamat tutorial", "lain");
    log("🎓 Panduan permulaan selesai! Ganjaran: RM5,000 dan +2 pengaruh.", "baik penting"); simpan();
    return `<section class="kad tutorial"><h3>🎓 Panduan selesai</h3><p class="kecil">Anda sudah biasa dengan asas permainan. Ganjaran: RM5,000 dan +2 pengaruh. Ciri lain akan diperkenalkan dari semasa ke semasa.</p></section>`;
  }
  const g = TUGAS_PANDUAN[n];
  return `<section class="kad tutorial"><h3>📘 Panduan ${n + 1}/${TUGAS_PANDUAN.length}: ${g.t}</h3><p class="kecil">${g.isi}</p>
    <ol class="tugas-panduan">${TUGAS_PANDUAN.map((x, i) => `<li class="${S.tutorialOk[x.id] ? "siap" : i === n ? "kini" : ""}">${S.tutorialOk[x.id] ? "✓" : i === n ? "▶" : "○"} ${x.t}</li>`).join("")}</ol>
    <div class="baris">${g.tab !== TAB ? `<button class="kecil" onclick="pergiPanduan('${g.tab}')">Pergi ke sana ›</button>` : ""}<button class="kedua kecil" onclick="S.tutorial=-1;simpan();render()">Langkau panduan</button></div></section>`;
};

// ---------- Ciri diperkenalkan berperingkat (tiada yang dikunci; hanya diperkenal satu demi satu) ----------
const KENAL_CIRI = [
  { id: "berita", bila: () => S.minggu >= 2, t: "🗞️ Berita & media", isi: "Respons berita yang menyebut anda. Berita baik menaikkan imej; berita buruk yang dibiarkan menjejaskan sokongan.", tab: "berita" },
  { id: "saya", bila: () => S.minggu >= 4, t: "💼 Kemahiran & perniagaan", isi: "Naikkan kemahiran (pidato, strategi, media) dalam menu Watak, dan urus perniagaan atau pelaburan peribadi dalam menu Ekonomi.", tab: "saya" },
  { id: "dana", bila: () => S.minggu >= 6, t: "💰 Dana parti", isi: "Kumpul sumbangan dan urus tabung parti. Dana diperlukan untuk kempen pilihan raya.", tab: "parti" },
  { id: "prn", bila: () => S.minggu >= 8, t: "🗳️ Persiapan pilihan raya", isi: "Menu Pilihan Raya: semak jangkaan undi, sasarkan DM atas pagar dan rancang kempen.", tab: "prn" },
  { id: "kerajaan", bila: () => S.minggu >= 12, t: "🏛️ Kerajaan & dewan", isi: "Ikuti komposisi DUN dan Parlimen, kabinet, dan peluang jawatan kerajaan.", tab: "kerajaan" },
  { id: "log", bila: () => S.minggu >= 16, t: "📜 Log & carian", isi: "Cari semula apa-apa peristiwa lalu dengan carian dan penapis jenis dalam menu Utama → Log aktiviti.", tab: "log" },
  { id: "wakil", bila: () => !!S.adun, t: "🎖️ Tugas wakil rakyat", isi: "Sebagai wakil rakyat: hadiri sidang dewan, urus peruntukan kawasan dan pastikan janji ditunaikan.", tab: "kerajaan" },
];
function semakKenalCiri() {
  if (!S.kenal) return; // simpanan lama: tidak diperkenal semula
  KENAL_CIRI.forEach((c) => { if (!S.kenal[c.id] && c.bila()) { S.kenal[c.id] = "baru"; log(`🔓 Ciri baharu: ${c.t}.`, "penting"); } });
}
function kadKenalCiri() {
  if (!S.kenal) return "";
  const L = KENAL_CIRI.filter((c) => S.kenal[c.id] === "baru");
  if (!L.length) return "";
  return `<section class="kad kenal-ciri"><h3>🔓 Ciri baharu untuk dicuba${L.length > 2 ? ` <span class="kecil">(${L.length - 2} lagi selepas ini)</span>` : ""}</h3>${L.slice(0, 2).map((c) => `<div class="kenal-i"><div><b>${c.t}</b><p class="kecil">${c.isi}</p></div><div class="baris"><button class="kecil" onclick="cubaCiri('${c.id}')">Cuba</button><button class="kedua kecil" onclick="S.kenal['${c.id}']=1;simpan();render()" aria-label="Tutup ${esc(c.t)}">✕</button></div></div>`).join("")}</section>`;
}
function cubaCiri(id) { const c = KENAL_CIRI.find((x) => x.id === id); if (!c) return; S.kenal[id] = 1; simpan(); pergiPanduan(c.tab); }

// ---------- Cabaran senario berobjektif ----------
if (typeof SENARIO === "object") {
  Object.assign(SENARIO, {
    cabaranRampas: { nama: "🎯 Cabaran: Rampas kerusi", teks: "Wang permulaan hanya RM100k. Menang kerusi anda dalam tempoh 5 tahun.", k: () => { tetapkanWang(100000); },
      obj: { teks: "Menang kerusi dalam pilihan raya", had: 260, ok: () => (S.rekodPRN || []).some((r) => r.menang) } },
    cabaranBersih: { nama: "🎯 Cabaran: Politik bersih", teks: "Capai jawatan Exco, Menteri Besar atau Menteri dalam 8 tahun tanpa integriti jatuh bawah 70.", k: () => { S.integ = Math.max(S.integ ?? 60, 85); },
      obj: { teks: "Dilantik Exco, MB atau Menteri; integriti sentiasa 70 ke atas", had: 416, ok: () => !!(S.exco?.length || S.mb || S.kabinet?.jaw), gagal: () => (S.integ ?? 100) < 70 } },
    cabaranBawah: { nama: "🎯 Cabaran: Dari bawah", teks: "Mula dengan RM20k sahaja. Kumpul simpanan RM1 juta dan pengaruh parti 50 dalam 4 tahun.", k: () => { tetapkanWang(20000); },
      obj: { teks: "Simpanan RM1 juta dan pengaruh 50", had: 208, ok: () => S.wang >= 1e6 && S.pengaruh >= 50 } },
    cabaranKubu: { nama: "🎯 Cabaran: Pulihkan kubu", teks: "Sokongan di semua DM jatuh 12 mata selepas skandal pemimpin lama. Naikkan sokongan purata ke 55% dalam setahun.", k: () => { if (DM.length) kesanSemua(-12); },
      obj: { teks: "Sokongan purata 55%", had: 52, ok: () => sokPurata() >= 55 } },
  });
}
function semakCabaran() {
  const sen = S.senario && SENARIO[S.senario]; if (!sen?.obj) return;
  const C = (S.cabaran ??= { mula: S.minggu, st: "jalan" }); if (C.st !== "jalan") return;
  const o = sen.obj, baki = C.mula + o.had - S.minggu;
  if (o.ok()) {
    C.st = "menang"; C.w = S.minggu; tambahPengaruh(5); ubahWang(50000, "Ganjaran cabaran berjaya", "lain");
    log(`🏆 Cabaran berjaya: ${sen.nama.replace("🎯 ", "")}! Ganjaran RM50,000 dan +5 pengaruh.`, "baik penting");
    modal("🏆 Cabaran Berjaya", `<p>Anda berjaya menyelesaikan <b>${esc(sen.nama.replace("🎯 ", ""))}</b> dalam ${S.minggu - C.mula} minggu.</p><p class="kecil">Ganjaran: RM50,000 dan +5 pengaruh. Permainan diteruskan seperti biasa.</p>`);
  } else if ((o.gagal && o.gagal()) || baki <= 0) {
    C.st = "gagal"; C.w = S.minggu;
    log(`❌ Cabaran gagal: ${sen.nama.replace("🎯 ", "")}. ${baki <= 0 ? "Masa tamat." : "Syarat dilanggar."} Permainan diteruskan seperti biasa.`, "buruk penting");
  }
}
function kadCabaran() {
  const sen = S.senario && SENARIO[S.senario]; if (!sen?.obj) return "";
  const C = S.cabaran || { mula: 0, st: "jalan" }, o = sen.obj, baki = Math.max(0, C.mula + o.had - S.minggu);
  const pct = Math.min(100, Math.round(((S.minggu - C.mula) / o.had) * 100));
  const st = C.st === "menang" ? `<b class="hijau">Berjaya</b> pada ${tarikh(C.w).teks}` : C.st === "gagal" ? `<b class="merah">Gagal</b> pada ${tarikh(C.w).teks}` : `Baki masa: <b>${baki} minggu</b>`;
  return `<section class="kad cabaran"><h3>${sen.nama}</h3><p class="kecil">Objektif: <b>${esc(o.teks)}</b></p><p class="kecil">${st}</p>${C.st === "jalan" ? `<div class="bar-cabaran" role="progressbar" aria-label="Masa cabaran digunakan" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>` : ""}</section>`;
}

// ---------- Skor warisan terperinci ----------
const NILAI_JAW = { pm: 120, tpm: 90, menteri: 60, tmenteri: 35 };
function nilaiJawatanKini() {
  let v = 0;
  if (S.adun) v = 20;
  if (S.exco?.length) v = Math.max(v, 30);
  if (S.mb) v = Math.max(v, 70);
  v = Math.max(v, NILAI_JAW[S.kabinet?.jaw] || 0);
  if (S.presiden) v += 40; else if (S.pjPusat) v += 15;
  return v;
}
function pecahanLegasi() {
  const R = S.rekodPRN || [], menang = R.filter((r) => r.menang).length, kalah = R.filter((r) => r.calon && !r.menang).length;
  const projek = (S.projek || []).filter((p) => p.st === "siap").length;
  const capai = Object.keys(S.capai || {}).length;
  const L = [
    ["Jawatan tertinggi pernah disandang", Math.max(S.jawTertinggi || 0, nilaiJawatanKini())],
    [`Rekod pilihan raya (${menang} menang, ${kalah} kalah)`, Math.max(0, menang * 8 - kalah * 2)],
    ["Pengaruh parti", Math.round(S.pengaruh * 0.4)],
    ["Integriti", Math.round(((S.integ ?? 50) - 50) * 0.4)],
    [`Projek siap (${projek})`, Math.min(40, projek * 2)],
    [`Pencapaian (${capai})`, capai * 3],
    ["Tempoh berkhidmat", Math.min(40, Math.floor(S.minggu / 26))],
    ["Cabaran senario", S.cabaran?.st === "menang" ? 30 : 0],
  ];
  const jumlah = Math.max(0, L.reduce((a, [, v]) => a + v, 0));
  const gred = jumlah >= 250 ? "S" : jumlah >= 180 ? "A" : jumlah >= 120 ? "B" : jumlah >= 70 ? "C" : "D";
  const gelaran = { S: "Negarawan", A: "Tokoh berpengaruh", B: "Pemimpin dihormati", C: "Wakil rakyat setia", D: "Aktivis akar umbi" }[gred];
  return { L, jumlah, gred, gelaran };
}
skorLegasi = function skorLegasi__lanjutan() { return pecahanLegasi().jumlah; };
function kadWarisan() {
  const W = pecahanLegasi(), akhir = !!S.bersara;
  return `<section class="kad warisan"><h3>🏅 Skor warisan${akhir ? " akhir" : " semasa"}</h3>
    <div class="warisan-kepala"><span class="gred gred-${W.gred}">${W.gred}</span><div><b>${W.jumlah} mata</b><span class="kecil">${W.gelaran}</span></div></div>
    ${W.L.map(([k, v]) => `<div class="baris-s kecil"><span>${esc(k)}</span><b>${v > 0 ? "+" : ""}${v}</b></div>`).join("")}
    <p class="kecil">Gred: S 250+, A 180+, B 120+, C 70+. Jawatan tertinggi yang pernah disandang kekal dikira walaupun anda kehilangan jawatan itu.</p>
    <button class="kecil" onclick="kadWarisanGambar()">🖼️ Simpan kad warisan</button></section>`;
}
async function kadWarisanGambar() {
  const W = pecahanLegasi(), c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
  const g = c.getContext("2d");
  g.fillStyle = "#0e2a47"; g.fillRect(0, 0, 1080, 1080); g.fillStyle = "#d4a017"; g.fillRect(0, 0, 1080, 18); g.fillRect(0, 1062, 1080, 18);
  g.fillStyle = "#f5c518"; g.font = "bold 40px sans-serif"; g.fillText("KERUSI: JALAN KE PUTRAJAYA", 80, 120);
  g.fillStyle = "#9fb3c8"; g.font = "32px sans-serif"; g.fillText(S.bersara ? "Skor warisan akhir" : "Skor warisan semasa", 80, 170);
  g.fillStyle = "#f5c518"; g.beginPath(); g.arc(190, 330, 110, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#0e2a47"; g.font = "bold 130px sans-serif"; g.textAlign = "center"; g.fillText(W.gred, 190, 377); g.textAlign = "left";
  g.fillStyle = "#fff"; g.font = "bold 72px sans-serif"; g.fillText(`${W.jumlah} mata`, 340, 320);
  g.fillStyle = "#c9d4e3"; g.font = "38px sans-serif"; g.fillText(W.gelaran, 340, 375);
  g.fillStyle = "#fff"; g.font = "bold 42px sans-serif"; g.fillText(namaPenuh().slice(0, 36), 80, 530);
  g.fillStyle = "#c9d4e3"; g.font = "32px sans-serif"; g.fillText(`${adaParti() ? parti().id : "Bebas"} · ${kerusiLabel()} · ${S.minggu} minggu`.slice(0, 52), 80, 580);
  W.L.slice(0, 7).forEach(([k, v], i) => { g.fillStyle = "#9fb3c8"; g.font = "28px sans-serif"; g.fillText(k.slice(0, 44), 80, 660 + i * 46); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.textAlign = "right"; g.fillText(`${v > 0 ? "+" : ""}${v}`, 1000, 660 + i * 46); g.textAlign = "left"; });
  g.fillStyle = "#6f86a3"; g.font = "26px sans-serif"; g.fillText("Permainan simulasi politik. Watak & keputusan adalah rekaan.", 80, 1020);
  simpanFail(`warisan_${(S.nama || "watak").replace(/[^a-z0-9]+/gi, "-")}.png`, await kanvasKeBlob(c));
}

// ---------- Pencapaian tambahan ----------
if (typeof PENCAPAIAN !== "undefined") {
  const menangL = () => (S.rekodPRN || []).filter((r) => r.menang);
  PENCAPAIAN.push(
    ["menang3", "🗳️", "Menang 3 pilihan raya", () => menangL().length >= 3],
    ["majoriti5k", "💪", "Majoriti 5,000 undi", () => menangL().some((r) => r.tk - r.tl >= 5000)],
    ["nyaris", "😅", "Menang tipis (bawah 500 undi)", () => menangL().some((r) => r.tk != null && r.tk - r.tl < 500)],
    ["bangkit", "🔁", "Bangkit selepas kalah", () => { const R = S.rekodPRN || [], k = R.findIndex((r) => r.calon && !r.menang); return k >= 0 && R.slice(k + 1).some((r) => r.menang); }],
    ["minggu260", "🕰️", "5 tahun berpolitik", () => S.minggu >= 260],
    ["minggu520", "🏛️", "10 tahun berpolitik", () => S.minggu >= 520],
    ["ahli10k", "👥", "10,000 ahli", () => (S.ahli || 0) >= 10000],
    ["panduan", "📘", "Panduan permulaan selesai", () => !!S.tutorialTamat],
    ["cabaran", "🎬", "Cabaran senario berjaya", () => S.cabaran?.st === "menang"],
    ["warisanA", "🏅", "Skor warisan gred A", () => ["S", "A"].includes(pecahanLegasi().gred)],
  );
}

// ---------- Cangkuk ----------
{
  // Jejak tab dilawati untuk panduan
  const _r = render;
  render = function render__lanjutan() {
    if (S && S.tutorial >= 0) (S.jejakT ??= {})[TAB] = 1;
    return _r.apply(this, arguments);
  };
  const _ad = aktivitiDM;
  aktivitiDM = function aktivitiDM__lanjutan() { const r = _ad.apply(this, arguments); if (S) (S.jejakT ??= {}).aktiviti = 1; return r; };
  const _sa = selesaiAduan;
  selesaiAduan = function selesaiAduan__lanjutan() { const r = _sa.apply(this, arguments); if (S) (S.jejakT ??= {}).aduan = 1; return r; };
  // Permainan baharu: hidupkan pengenalan ciri berperingkat
  const _gb = gameBaru;
  gameBaru = async function () {
    const r = await _gb.apply(this, arguments);
    if (S && S.minggu < 2 && !S.kenal) S.kenal = {};
    if (S && S.senario && SENARIO[S.senario]?.obj && !S.cabaran) S.cabaran = { mula: S.minggu, st: "jalan" };
    return r;
  };
  // Mingguan: jawatan tertinggi, ciri baharu, cabaran
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__lanjutan() {
    const r = _ms.apply(this, arguments);
    if (S && !S.tamat) {
      try { S.jawTertinggi = Math.max(S.jawTertinggi || 0, nilaiJawatanKini()); semakKenalCiri(); semakCabaran(); } catch (e) { /* abai */ }
    }
    return r;
  };
  // Utama: cabaran + ciri baharu di bawah panduan
  const _kt = kadTutorial;
  kadTutorial = function kadTutorial__lanjutan() { return _kt.apply(this, arguments) + kadCabaran() + kadKenalCiri(); };
  // Saya → Kerjaya+: skor warisan selepas statistik
  const _ks = kadStatKarier;
  kadStatKarier = function kadStatKarier__lanjutan() { return _ks.apply(this, arguments) + kadWarisan(); };
}

// ---------- Papan pendahulu (db kongsi: papan/<id>; semua boleh baca, setiap pemain tulis entri sendiri) ----------
// Hanya nama WATAK, parti, kerusi dan skor dihantar; tiada nama atau e-mel akaun.
let PAPAN = null, PAPAN_STATUS = "belum"; // belum | memuat | sedia | ralat
async function muatPapan() {
  if (!AWAN) return;
  PAPAN_STATUS = "memuat"; segarPapan();
  try {
    const snap = await AWAN.db.collection("papan").orderBy("skor", "desc").limit(20).get();
    PAPAN = snap.docs.map((d) => ({ id: d.id, ...d.data() })); PAPAN_STATUS = "sedia";
  } catch (e) { PAPAN_STATUS = "ralat"; }
  segarPapan();
}
async function hantarPapan() {
  if (!AWAN || AWAN_STATUS === "dilarang" || !S) return toast("Akaun anda tidak boleh menghantar skor untuk game ini.");
  const W = pecahanLegasi();
  try {
    await AWAN.db.doc("papan/" + AWAN.id).set({ nama: String(namaPenuh()).slice(0, 60), parti: adaParti() ? parti().id : "Bebas", kerusi: String(kerusiLabel()).slice(0, 60),
      skor: W.jumlah, gred: W.gred, minggu: S.minggu, bersara: !!S.bersara, masa: Date.now() });
    toast("🏆 Skor dihantar ke papan pendahulu."); muatPapan();
  } catch (e) { toast(e?.code === "not_granted" || e?.code === "invalid_argument" ? "Akaun anda tidak boleh menghantar skor untuk game ini." : "❌ Gagal menghantar skor. Cuba lagi sebentar."); }
}
function kadPapan() {
  let isi;
  if (!AWAN) isi = `<p class="kecil">Papan pendahulu berfungsi apabila game dibuka di claude.ai sambil log masuk.</p>`;
  else {
    if (PAPAN_STATUS === "belum") setTimeout(muatPapan, 0);
    const L = PAPAN || [];
    isi = `<p class="kecil">Skor warisan tertinggi semua pemain. Hanya nama watak, parti, kerusi dan skor dipaparkan; satu entri bagi setiap akaun (hantaran baharu menggantikan yang lama).</p>
      ${PAPAN_STATUS === "memuat" && !PAPAN ? `<p class="kecil">Memuat…</p>` : PAPAN_STATUS === "ralat" ? `<p class="kecil merah">Papan tidak dapat dimuat. <button class="kecil kedua" onclick="muatPapan()">Cuba lagi</button></p>` : L.length ? `<ol class="papan">${L.map((r) => `<li class="${r.id === AWAN.id ? "saya" : ""}"><span class="gred gred-${esc(String(r.gred || "D")).slice(0, 1)}">${esc(String(r.gred || "D")).slice(0, 1)}</span><span><b>${esc(String(r.nama || ""))}</b><small>${esc(String(r.parti || ""))} · ${esc(String(r.kerusi || ""))} · ${Number(r.minggu) || 0} mgg${r.bersara ? " · bersara" : ""}</small></span><b>${Number(r.skor) || 0}</b></li>`).join("")}</ol>` : `<p class="kecil">Belum ada skor. Jadilah yang pertama!</p>`}
      <div class="baris">${AWAN_STATUS !== "dilarang" ? `<button class="kecil" onclick="hantarPapan()">🏆 Hantar skor saya (${pecahanLegasi().jumlah})</button>` : `<span class="kecil">Akaun lihat sahaja: boleh melihat papan tetapi tidak boleh menghantar skor.</span>`}<button class="kecil kedua" onclick="muatPapan()">↻ Muat semula</button></div>`;
  }
  return `<section class="kad" id="papan-kad"><h3>🏆 Papan pendahulu</h3>${isi}</section>`;
}
function segarPapan() { const k = document.querySelector("#papan-kad"); if (k) k.outerHTML = kadPapan(); }
{
  const _ks2 = kadStatKarier;
  kadStatKarier = function kadStatKarier__lanjutan() { return _ks2.apply(this, arguments) + kadPapan(); };
}

// ---------- Susut pengaruh melebihi 70 ----------
// Pengaruh yang sangat tinggi sukar dikekalkan: setiap minggu, 4% daripada lebihan atas 70 hilang
// (contoh: 98 → susut ~1.1 seminggu). Tidak akan jatuh bawah 70 kerana susut ini.
{
  const _msP = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__lanjutan(...a) {
    const w = S?.minggu;
    const r = _msP.apply(this, a);
    if (S && S.minggu !== w && S.pengaruh > 70) { window._puncaPaksa = "Susutan pengaruh melebihi 70"; try { S.pengaruh = Math.max(70, S.pengaruh - (S.pengaruh - 70) * 0.04); } finally { window._puncaPaksa = null; } }
    return r;
  };
}

// ---------- Migrasi: tempoh 3 bulan untuk masalah dalam simpanan lama ----------
function migrasiTempohMasalah() {
  if (!S || S._tempoh3) return;
  S._tempoh3 = true;
  (S.aduan || []).forEach((a) => { a.had = Math.max(a.had, a.umur + 1, TEMPOH_MASALAH); });
  (S.berita || []).forEach((b) => { if (!b.resp) b.tamat = Math.max(b.tamat, b.w + TEMPOH_MASALAH); });
  (S.respKomp || []).forEach((r) => { r.tamat = Math.max(r.tamat, r.w + TEMPOH_MASALAH); });
  (S.peristiwaAktif || []).forEach((p) => { p.tamat = Math.max(p.tamat, p.w + TEMPOH_MASALAH); });
}
{
  const _rT = render;
  render = function render__lanjutan(...a) { try { migrasiTempohMasalah(); } catch (e) { /* abai */ } return _rT.apply(this, a); };
}
