// ============================================================
// FASA 9 (perkara 46–48)
// 46. Kempen PRN realistik: had belanja SPR, poster & bendera, ceramah perdana tokoh jemputan, kenderaan,
//     bilik gerakan DM; kesalahan pilihan raya dilapor lawan; petisyen selepas kalah tipis → PRK semula.
// 47. Tinjauan pendapat setiap 2–3 bulan oleh badan rekaan (margin ralat); syarikat tinjauan parti lebih tepat.
// 48. Pengundi berlapis: Undi 18, pengundi luar, undi pos, warga emas; keutamaan isu & kadar keluar berbeza.
// State: S.kempen { prn, belanja, bilik[], salah, n{} }, S.tinjauanAwam[], S.lapis{}, S.petisyen
// ============================================================
// Had belanja SPR: DUN RM300k, Parlimen RM500k; bertanding dua kerusi (DUN + Parlimen / dua kerusi) RM1 juta.
const HAD_BELANJA = () => (typeof tanding === "function" && S?.tanding?.kedua ? 1000000 : jenisKerusi() === "parlimen" ? 500000 : 300000);
const BADAN_TINJAUAN = ["Pusat Kajian Suara Rakyat", "Institut Pendapat Awam Nusantara", "Kajian Data Merdeka", "Barometer Politik Semenanjung", "Unit Analisis Pengundi Borneo"];
const LAPIS = {
  belia: { nama: "🧑‍🎓 Undi 18 & belia", syer: 0.18, keluar: 0.55, isu: "pekerjaan, kos sara hidup, media sosial" },
  luar: { nama: "🚌 Pengundi luar (bekerja di bandar)", syer: 0.15, keluar: 0.45, isu: "peluang kerja di kampung, pengangkutan pulang" },
  pos: { nama: "✉️ Undi pos (anggota keselamatan, luar negara)", syer: 0.04, keluar: 0.8, isu: "kebajikan anggota, proses undi pos" },
  emas: { nama: "👵 Warga emas", syer: 0.17, keluar: 0.82, isu: "kesihatan, bantuan, keselamatan" },
  teras: { nama: "🏘️ Pengundi tempatan lain", syer: 0.46, keluar: 0.72, isu: "infrastruktur, aduan setempat" },
};
function lapis() {
  if (S.lapis) return S.lapis;
  S.lapis = {}; Object.keys(LAPIS).forEach((k) => (S.lapis[k] = { sok: k === "teras" ? 0 : rnd(-4, 4), keluar: LAPIS[k].keluar }));
  return S.lapis;
}
// Kesan bersih lapisan ke atas peratus sokongan (dipakai pada hari mengundi)
function kesanLapis() {
  const L = lapis(); let a = 0, b = 0;
  Object.entries(LAPIS).forEach(([k, D]) => { const w = D.syer * L[k].keluar; a += w * L[k].sok; b += w; });
  return b ? a / b : 0;
}
function kempenData() {
  if (!S.kempen || S.kempen.prn !== S.prn) S.kempen = { prn: S.prn, belanja: 0, bilik: [], salah: 0, n: {}, lapor: [] };
  return S.kempen;
}
const AKSI_KEMPEN = [
  { id: "poster", ikon: "🪧", nama: "Poster & bendera (1 kelompok)", kos: 6000, teks: "Sokongan seluruh kawasan naik (semakin berkurang)", k: (K) => kesanSemua(0.35 / (1 + (K.n.poster || 0) * 0.35)) },
  { id: "ceramah", ikon: "🎤", nama: "Ceramah perdana tokoh jemputan", kos: 25000, teks: "Sokongan naik besar & tular; pidato membantu", k: () => { kesanSemua(0.6 + lvl("pidato") * 0.04); _vir(1.5); xp("pidato", 5); } },
  { id: "kenderaan", ikon: "🚐", nama: "Sewa kenderaan kempen & hari mengundi", kos: 12000, teks: "Kadar keluar mengundi warga emas & pengundi luar naik", k: () => { const L = lapis(); L.emas.keluar = Math.min(0.92, L.emas.keluar + 0.03); L.luar.keluar = Math.min(0.8, L.luar.keluar + 0.03); } },
  { id: "bas", ikon: "🚌", nama: "Bas balik mengundi untuk pengundi luar", kos: 18000, teks: "Pengundi luar: keluar +8%, sokongan +3", k: () => { const L = lapis(); L.luar.keluar = Math.min(0.85, L.luar.keluar + 0.08); L.luar.sok += 3; } },
  { id: "belia", ikon: "📱", nama: "Kempen TikTok & program belia", kos: 8000, teks: "Undi 18: sokongan +3, keluar +4%", k: () => { const L = lapis(); L.belia.sok += 3; L.belia.keluar = Math.min(0.8, L.belia.keluar + 0.04); xp("media", 4); } },
  { id: "pos", ikon: "✉️", nama: "Bantu urusan undi pos & keluarga anggota", kos: 4000, teks: "Undi pos: sokongan +5", k: () => { lapis().pos.sok += 5; } },
  { id: "emas", ikon: "👵", nama: "Ziarah warga emas & klinik bergerak", kos: 7000, teks: "Warga emas: sokongan +3", k: () => { lapis().emas.sok += 3; xp("kebajikan", 3); } },
];
function aksiKempen(id) {
  const A = AKSI_KEMPEN.find((x) => x.id === id), K = kempenData(); if (!A || !S.calon || fasaPRN() !== "kempen") return;
  if ((K.n[id] || 0) >= (id === "ceramah" ? 3 : 6)) return toast("Had aktiviti ini untuk kempen ini telah dicapai.");
  if (!bayar(A.kos, $("#src-kempen")?.value || "sendiri")) return render();
  K.belanja += A.kos; K.n[id] = (K.n[id] || 0) + 1; A.k(K);
  log(`${A.ikon} Kempen: ${A.nama}.`);
  semakHadBelanja(K); simpan(); render();
}
function bilikGerakan(i) {
  const K = kempenData(); if (!S.calon || fasaPRN() !== "kempen" || K.bilik.includes(i)) return;
  if (!bayar(3500, $("#src-kempen")?.value || "sendiri")) return render();
  K.belanja += 3500; K.bilik.push(i); S.bonus[i] += 0.8; S.jentera = clamp((S.jentera || 0) + 0.3, 0, 10);
  log(`🏢 Bilik gerakan dibuka di DM ${DM[i].nama}.`); semakHadBelanja(K); simpan(); render();
}
function semakHadBelanja(K) {
  if (K.belanja > HAD_BELANJA() && Math.random() < 0.5) {
    K.salah++; K.lapor.push("Belanja melebihi had SPR"); _int(-2);
    log(`⚠️ Lawan melaporkan perbelanjaan kempen anda melebihi had SPR (${RM(HAD_BELANJA())}).`, "buruk penting");
    if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `Lawan dakwa ${namaPenuh()} langgar had belanja kempen` });
  }
}
// Laporan kesalahan kecil oleh lawan secara rawak semasa kempen
function kempenMingguan() {
  if (!S.calon || fasaPRN() !== "kempen") return;
  const K = kempenData();
  if ((K.n.poster || 0) > 2 && Math.random() < 0.06) { K.salah++; K.lapor.push("Poster di kawasan larangan"); _int(-0.5); log("⚠️ Lawan melaporkan poster anda dipasang di kawasan larangan.", "buruk"); }
}

// ---------- 47: Tinjauan pendapat ----------
function tinjauanMingguan() {
  if (!DM.length || !S.kerusi) return;
  S.tinjauanW ??= S.minggu + rint(8, 13);
  if (S.minggu < S.tinjauanW) return;
  S.tinjauanW = S.minggu + rint(9, 13);
  const benar = sokPurata() + kesanLapis();
  const ralat = rnd(3, 5), sisih = rnd(-ralat * 1.2, ralat * 1.2);
  const badan = pick(BADAN_TINJAUAN);
  const t = { w: S.minggu, badan, nilai: clamp(benar + sisih, 1, 99), ralat, parti: null };
  if (typeof adaManfaat === "function" && (adaManfaat("tinjauan", "parti") || adaManfaat("tinjauan", "saya"))) t.parti = clamp(benar + rnd(-1.5, 1.5), 1, 99);
  (S.tinjauanAwam ||= []).unshift(t); if (S.tinjauanAwam.length > 8) S.tinjauanAwam.pop();
  log(`📊 Tinjauan ${badan}: sokongan ${parti().id} di ${kerusiLabel()} ${t.nilai.toFixed(0)}% (±${ralat.toFixed(1)}%).`);
  if (typeof beritaBaru === "function" && Math.random() < 0.6) beritaBaru({ sek: "politik", jenis: t.nilai >= 50 ? "puji" : "isu", pemain: true, tajuk: `Tinjauan ${badan}: ${parti().id} ${t.nilai >= 52 ? "mendahului" : t.nilai <= 48 ? "ketinggalan" : "bersaing sengit"} di ${kerusiLabel()}` });
}
function kadTinjauanAwam() {
  const L = S.tinjauanAwam || [];
  if (!L.length) return `<section class="kad"><h3>📊 Tinjauan Pendapat</h3><p class="kecil">Badan tinjauan bebas menerbitkan tinjauan setiap 2–3 bulan. Tinjauan pertama dijangka ${tarikh(S.tinjauanW || S.minggu + 10).teks}.</p></section>`;
  return `<section class="kad"><h3>📊 Tinjauan Pendapat</h3><p class="kecil">Tinjauan awam ada margin ralat dan boleh tersasar. Syarikat tinjauan milik parti/anda memberi angka dalaman yang lebih tepat.</p>
    ${L.map((t) => `<div class="baris-s"><span>${tarikh(t.w).teks} · <span class="kecil">${esc(t.badan)}</span></span><b>${t.nilai.toFixed(0)}% <span class="kecil">±${t.ralat.toFixed(1)}</span>${t.parti != null ? ` <span class="kecil">· dalaman ${t.parti.toFixed(0)}%</span>` : ""}</b></div>`).join("")}</section>`;
}

// ---------- Petisyen ----------
function failPetisyen() {
  const P = S.petisyen; if (!P || P.fail) return;
  if (!bayar(60000, "sendiri")) return render();
  P.fail = true; P.siap = S.minggu + rint(12, 20);
  log("⚖️ Petisyen pilihan raya difailkan di Mahkamah Pilihan Raya (keputusan 12–20 minggu).", "penting"); simpan(); render();
}
function petisyenMingguan() {
  const P = S.petisyen; if (!P || !P.fail || S.minggu < P.siap) return;
  const peluang = clamp(20 + P.salahLawan * 15 + lvl("undang") * 3 + (P.beza < 300 ? 15 : 0), 5, 75);
  if (Math.random() * 100 < peluang) {
    log("⚖️ Mahkamah membatalkan keputusan pilihan raya! PRK akan diadakan dalam 8 minggu.", "baik penting");
    if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "puji", pemain: true, tajuk: `Mahkamah batal keputusan ${kerusiLabel()} selepas petisyen ${namaPenuh()}` });
    S.prn = S.minggu + 8; S.prk = true;
  } else log("⚖️ Petisyen pilihan raya anda ditolak mahkamah.", "buruk penting");
  S.petisyen = null;
}

// ---------- Paparan dalam tab PRN ----------
function kadKempen() {
  const K = kempenData(), had = HAD_BELANJA(), L = lapis();
  return `<section class="kad"><h3>📣 Kempen Saya</h3><p class="kecil">Had belanja SPR: <b>${RM(had)}</b>. Dibelanja: <b class="${K.belanja > had ? "merah" : ""}">${RM(K.belanja)}</b>${K.salah ? ` · ⚠️ ${K.salah} laporan kesalahan` : ""}.</p>${bar(K.belanja / had * 100, K.belanja > had ? "#c0392b" : "#3f6ad8")}
    <div class="baris">Dana: <select id="src-kempen"><option value="sendiri">Duit sendiri</option><option value="parti">Tabung parti</option></select></div>
    <div class="dana-grid">${AKSI_KEMPEN.map((A) => `<button onclick="aksiKempen('${A.id}')">${A.ikon} ${A.nama}${K.n[A.id] ? ` <span class="kecil">(×${K.n[A.id]})</span>` : ""}<br><span class="kecil">${RM(A.kos)} · ${esc(A.teks)}</span></button>`).join("")}</div>
    <h3>🏢 Bilik Gerakan DM (${K.bilik.length}/${DM.length})</h3><div class="baris">${DM.map((d, i) => `<button class="kecil ${K.bilik.includes(i) ? "" : "kedua"}" ${K.bilik.includes(i) ? "disabled" : ""} onclick="bilikGerakan(${i})">${K.bilik.includes(i) ? "✅" : "➕"} ${esc(d.nama)}</button>`).join("")}</div><p class="kecil">RM3,500 setiap DM: sokongan DM & jentera naik.</p></section>
  <section class="kad"><h3>🧩 Pengundi Berlapis</h3>${Object.entries(LAPIS).map(([k, D]) => `<div class="baris-s"><span>${D.nama} <span class="kecil">· ${(D.syer * 100).toFixed(0)}% · isu: ${esc(D.isu)}</span></span><span class="kecil">sokongan ${L[k].sok >= 0 ? "+" : ""}${L[k].sok.toFixed(1)} · keluar ${(L[k].keluar * 100).toFixed(0)}%</span></div>`).join("")}
    <p class="kecil">Kesan bersih ke atas undi: <b>${kesanLapis() >= 0 ? "+" : ""}${kesanLapis().toFixed(1)}%</b></p></section>`;
}

// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__kempen(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w) { kempenMingguan(); tinjauanMingguan(); petisyenMingguan(); }
    return r;
  };
  // Hari mengundi: kesan pengundi berlapis dimasukkan sementara ke dalam sokongan setiap DM
  const _hm = hariMengundi;
  hariMengundi = function hariMengundi__kempen() {
    const d = S.calon ? kesanLapis() : 0;
    if (d) DM.forEach((_, i) => (S.bonus[i] += d));
    try { return _hm.apply(this, arguments); } finally { if (d) DM.forEach((_, i) => (S.bonus[i] -= d)); }
  };
  const _sp = selesaiPRN;
  selesaiPRN = function selesaiPRN__kempen(hasil, tk, tl) {
    const K = S.kempen && S.kempen.prn === S.prn ? S.kempen : null, jum = tk + tl, calon = S.calon;
    const r = _sp.apply(this, arguments);
    if (calon && tk < tl && (tl - tk) / Math.max(1, jum) < 0.02) {
      S.petisyen = { beza: tl - tk, salahLawan: rint(0, 2), fail: false };
      log(`⚖️ Anda kalah tipis (${(tl - tk).toLocaleString()} undi). Anda boleh memfailkan petisyen pilihan raya dalam menu Pilihan Raya.`, "penting");
    }
    if (calon && tk > tl && K && K.salah >= 2 && (tk - tl) / Math.max(1, jum) < 0.03 && Math.random() < 0.3) log("⚖️ Lawan memfailkan petisyen terhadap kemenangan anda, tetapi mahkamah menolaknya.", "penting");
    lapis(); Object.values(S.lapis).forEach((x) => (x.sok *= 0.5)); // kesan kempen pudar selepas PRN
    return r;
  };
  const _vp = vPRN;
  vPRN = function vPRN__kempen() {
    let h = _vp.apply(this, arguments);
    if (S.calon && fasaPRN() === "kempen") h += kadKempen();
    if (S.petisyen) h += `<section class="kad"><h3>⚖️ Petisyen Pilihan Raya</h3><p class="kecil">Anda kalah dengan beza ${S.petisyen.beza.toLocaleString()} undi.${S.petisyen.fail ? ` Keputusan mahkamah: ${tarikh(S.petisyen.siap).teks}.` : " Failkan petisyen (RM60,000 kos guaman): jika berjaya, PRK diadakan semula."}</p>${S.petisyen.fail ? "" : `<button onclick="failPetisyen()">⚖️ Failkan petisyen</button>`}</section>`;
    h += kadTinjauanAwam();
    return h;
  };
}
