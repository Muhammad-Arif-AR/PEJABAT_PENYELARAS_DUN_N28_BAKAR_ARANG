// ============================================================
// KUMPUL DANA PARTI (tambahan), PELABURAN PARTI dan PROGRAM PARTI
// - AKTIVITI_DANA: aktiviti kutipan dana sekali jalan, setiap satu ada tempoh bertenang (minggu).
// - PELABURAN_PARTI: aset parti yang memberi pulangan ke tabung parti setiap minggu.
// - PROGRAM_PARTI: program anjuran parti (bayar dengan tabung parti atau sumber lain) untuk sokongan,
//   pengaruh, jentera dan tular.
// ============================================================

// hasil(): kutipan kasar (RM). Faktor: ahli, pengaruh, sokongan, kemahiran Dana & lain-lain.
const AKTIVITI_DANA = [
  { id: "larian", ikon: "🏃", nama: "Larian amal / fun run", kos: 8000, cd: 12, skill: "belia",
    teks: "Yuran penyertaan & penaja", hasil: () => 15000 + S.ahli * 6 + lvl("belia") * 3000, pengaruh: 1.5, sok: 0.1 },
  { id: "konsert", ikon: "🎤", nama: "Konsert / malam kebudayaan amal", kos: 15000, cd: 16, skill: "budaya",
    teks: "Tiket & derma; tular di media", hasil: () => 30000 + S.ahli * 8 + Math.max(0, S.viral) * 1500, pengaruh: 2, viral: 2 },
  { id: "bazar", ikon: "🛍️", nama: "Bazar & jualan amal", kos: 4000, cd: 6, skill: "perniagaan",
    teks: "Sewa tapak & jualan gerai", hasil: () => 8000 + S.ahli * 3 + lvl("perniagaan") * 1500, pengaruh: 0.8, sok: 0.05 },
  { id: "golf", ikon: "⛳", nama: "Golf amal korporat", kos: 20000, cd: 16, skill: "rangkaian", min: ["rangkaian", 2],
    teks: "Penaja korporat; lebih besar jika parti dalam kerajaan", hasil: () => (60000 + S.pengaruh * 2500) * (kerajaanNegeri() || kabinet() ? 1.6 : 1), pengaruh: 2.5 },
  { id: "dalamTalian", ikon: "📱", nama: "Kutipan dalam talian (crowdfunding)", kos: 2000, cd: 4, skill: "media",
    teks: "Kempen derma digital; ikut tular & kemahiran Media", hasil: () => 5000 + Math.max(0, S.viral) * 800 + lvl("media") * 2500 + sokPurata() * 100, viral: 1 },
  { id: "cabutan", ikon: "🎟️", nama: "Cabutan bertuah ahli", kos: 5000, cd: 8, skill: "dana",
    teks: "Kupon dijual kepada ahli & penyokong", hasil: () => 10000 + S.ahli * 10, pengaruh: 0.5 },
  { id: "rayuan", ikon: "✉️", nama: "Rayuan sumbangan ahli", kos: 1500, cd: 8, skill: "pidato",
    teks: "Surat & mesej rayuan kepada semua ahli", hasil: () => S.ahli * rnd(15, 40) + lvl("pidato") * 1000, pengaruh: 0.5 },
  { id: "lelong", ikon: "🖼️", nama: "Lelongan amal barangan pemimpin", kos: 6000, cd: 12, skill: "rangkaian",
    teks: "Barangan bertandatangan pemimpin dilelong", hasil: () => 20000 + S.pengaruh * 1200 + (S.gelaran?.ada?.length ? 25000 : 0), pengaruh: 1 },
  { id: "rumahTerbuka", ikon: "🏮", nama: "Rumah terbuka & jamuan penyokong", kos: 12000, cd: 26, skill: "budaya",
    teks: "Musim perayaan: derma penyokong & tetamu VIP", hasil: () => 25000 + sokPurata() * 400 + S.ahli * 4, pengaruh: 2, sok: 0.2 },
  { id: "diaspora", ikon: "🌏", nama: "Kutipan rakyat Malaysia di luar negara", kos: 10000, cd: 26, skill: "antarabangsa",
    teks: "Majlis penyokong di luar negara", hasil: () => 30000 + lvl("antarabangsa") * 8000 + S.pengaruh * 600, pengaruh: 1 },
];

// Pelaburan parti: modal sekali, pulangan tahunan (dibayar setiap minggu ke tabung parti, turun naik).
const PELABURAN_PARTI = [
  { id: "koperasi", ikon: "🏪", nama: "Koperasi & kedai runcit parti", modal: 100000, kadar: 0.18, risiko: 0.4 },
  { id: "hartanah", ikon: "🏢", nama: "Bangunan pejabat untuk disewa", modal: 500000, kadar: 0.12, risiko: 0.15 },
  { id: "media", ikon: "📰", nama: "Syarikat percetakan & media parti", modal: 250000, kadar: 0.2, risiko: 0.5 },
  { id: "ladang", ikon: "🌴", nama: "Ladang sawit / pertanian", modal: 300000, kadar: 0.16, risiko: 0.35 },
  { id: "dewan", ikon: "🏛️", nama: "Dewan serbaguna untuk disewa", modal: 150000, kadar: 0.14, risiko: 0.2 },
];

// Program anjuran parti. kesan(): kesan utama; semua turut beri XP kemahiran.
const PROGRAM_PARTI = [
  { id: "perdana", ikon: "🎙️", nama: "Ceramah perdana", kos: 15000, cd: 4, skill: "pidato", teks: "Sokongan semua DM +0.6, pengaruh +1.5",
    kesan: () => { kesanSemua(0.6 * naik("pidato", 0.05)); tambahPengaruh(1.5); } },
  { id: "kader", ikon: "🎓", nama: "Kursus kader & latihan kepimpinan", kos: 10000, cd: 8, skill: "kepimpinan", teks: "Pengaruh +2.5, XP Kepimpinan & Strategi besar",
    kesan: () => { tambahPengaruh(2.5); xp("strategi", 15); } },
  { id: "jentera", ikon: "🚩", nama: "Latihan jentera & PACA", kos: 12000, cd: 8, skill: "strategi", teks: "Jentera +1 (maks 10), XP Data",
    kesan: () => { if (S.jentera < 10) S.jentera++; xp("data", 10); } },
  { id: "belia", ikon: "⚽", nama: "Karnival sukan & belia", kos: 8000, cd: 6, skill: "belia", teks: "Sokongan semua DM +0.4, peluang ahli baru",
    kesan: () => { kesanSemua(0.4 * naik("belia", 0.05)); const n = Math.round(rnd(20, 60)); if (typeof ahliBaru === "function") ahliBaru(n); return `${n} ahli baru`; } },
  { id: "wanita", ikon: "👩", nama: "Program wanita & keluarga", kos: 6000, cd: 6, skill: "kebajikan", teks: "Sokongan semua DM +0.35, pengaruh +0.8",
    kesan: () => { kesanSemua(0.35 * naik("kebajikan", 0.05)); tambahPengaruh(0.8); } },
  { id: "asnaf", ikon: "🤲", nama: "Program kebajikan asnaf & warga emas", kos: 10000, cd: 6, skill: "kebajikan", teks: "Sokongan semua DM +0.5",
    kesan: () => kesanSemua(0.5 * naik("kebajikan", 0.06)) },
  { id: "banjir", ikon: "🌧️", nama: "Misi bantuan bencana / banjir", kos: 20000, cd: 12, skill: "kebajikan", teks: "Sokongan semua DM +0.9, tular +2",
    kesan: () => { kesanSemua(0.9 * naik("kebajikan", 0.05)); S.viral = clamp(S.viral + 2, -50, 50); } },
  { id: "klinik", ikon: "🏥", nama: "Klinik bergerak & saringan kesihatan", kos: 9000, cd: 6, skill: "kebajikan", teks: "Sokongan semua DM +0.45",
    kesan: () => kesanSemua(0.45 * naik("kebajikan", 0.05)) },
  { id: "forum", ikon: "🗣️", nama: "Forum & debat dasar", kos: 4000, cd: 4, skill: "debat", teks: "Pengaruh +1, XP Ekonomi & Pidato",
    kesan: () => { tambahPengaruh(1); xp("ekonomi", 8); xp("pidato", 6); } },
  { id: "medsos", ikon: "📣", nama: "Kempen media sosial parti", kos: 5000, cd: 3, skill: "media", teks: "Tular +3, sokongan semua DM +0.2",
    kesan: () => { S.viral = clamp(S.viral + 3 * naik("media", 0.05), -50, 50); kesanSemua(0.2); } },
  { id: "konvensyen", ikon: "🎉", nama: "Konvensyen / himpunan parti", kos: 50000, cd: 26, skill: "kepimpinan", teks: "Pengaruh +5, tular +4, sokongan semua DM +0.8",
    kesan: () => { tambahPengaruh(5); S.viral = clamp(S.viral + 4, -50, 50); kesanSemua(0.8); } },
  { id: "agama", ikon: "🕌", nama: "Program keagamaan & tazkirah", kos: 5000, cd: 4, skill: "agama", teks: "Sokongan semua DM +0.3, integriti +1",
    kesan: () => { kesanSemua(0.3 * naik("agama", 0.06)); S.integ = clamp((S.integ ?? 70) + 1, 0, 100); } },
];

function tambahPengaruh(v) { S.pengaruh = clamp(S.pengaruh + v, 0, 100); }
function danaData() { S.labur ??= {}; S.cd ??= {}; return S.labur; }
function bakiCd(id, m) { const l = (S.cd[id] ?? -99) + m - S.minggu; return l > 0 ? l : 0; }
const labelCd = (id, m) => { const l = bakiCd(id, m); return l ? ` <span class="kecil">(${l} mgg lagi)</span>` : ""; };

function jalanDana(id) {
  const A = AKTIVITI_DANA.find((x) => x.id === id); if (!A) return;
  if (A.min && lvl(A.min[0]) < A.min[1]) return toast(`Perlu kemahiran ${A.min[0]} tahap ${A.min[1]}.`);
  if (sejukLagi("dana_" + id, A.cd)) return render();
  if (!bayar(A.kos, $("#src-dana2")?.value || "sendiri")) { S.cd["dana_" + id] = -99; return render(); }
  const hasil = Math.round(A.hasil() * rnd(0.7, 1.3) * naik("dana", 0.07) * naik(A.skill, 0.04) / 100) * 100;
  masukDana(hasil, `${A.nama.toLowerCase()} (kos ${RM(A.kos)})`);
  if (A.pengaruh) tambahPengaruh(A.pengaruh);
  if (A.viral) S.viral = clamp(S.viral + A.viral, -50, 50);
  if (A.sok) kesanSemua(A.sok);
  xp("dana", 12); xp(A.skill, 8);
  modal(`${A.ikon} ${A.nama}`, `<p>Kutipan kasar: <b>${RM(hasil)}</b> · Kos: ${RM(A.kos)} · Bersih: <b class="${hasil > A.kos ? "hijau" : "merah"}">${RM(hasil - A.kos)}</b></p><p class="kecil">Masuk ${esc(namaUnit(unitTabung()))}.</p>`);
  simpan(); render();
}

function laburParti(id) {
  const P = PELABURAN_PARTI.find((x) => x.id === id); if (!P) return;
  if (!bayar(P.modal, $("#src-labur")?.value || "parti")) return render();
  const L = danaData(); L[id] = (L[id] || 0) + 1;
  xp("perniagaan", 15); xp("ekonomi", 8);
  log(`${P.ikon} Parti melabur ${RM(P.modal)} dalam ${P.nama} (unit ke-${L[id]}). Pulangan masuk tabung parti setiap minggu.`, "baik");
  simpan(); render();
}
function jualLabur(id) {
  const P = PELABURAN_PARTI.find((x) => x.id === id), L = danaData(); if (!P || !L[id]) return;
  const harga = Math.round(P.modal * rnd(0.8, 1.1));
  L[id]--; if (!L[id]) delete L[id];
  masukDana(harga, `jualan 1 unit ${P.nama}`);
  simpan(); render();
}
function pulanganMingguan() {
  const L = danaData(); let jum = 0;
  Object.entries(L).forEach(([id, n]) => {
    const P = PELABURAN_PARTI.find((x) => x.id === id); if (!P) return;
    jum += n * P.modal * P.kadar / 52 * (1 + rnd(-P.risiko, P.risiko)) * naik("perniagaan", 0.03);
  });
  return Math.round(jum);
}
// Dipanggil setiap minggu dari mingguSeterusnya()
function danaMingguan(bulanBaru) {
  if (!adaTabungParti()) return;
  const r = pulanganMingguan(); if (!r) return;
  masukDana(r, "pulangan pelaburan parti", true);
  S.pulanganBulan = (S.pulanganBulan || 0) + r;
  if (bulanBaru) { log(`📈 Pulangan pelaburan parti bulan lalu: ${RM(S.pulanganBulan)} masuk tabung parti.`, "baik"); S.pulanganBulan = 0; }
}

function jalanProgram(id) {
  const P = PROGRAM_PARTI.find((x) => x.id === id); if (!P) return;
  if (sejukLagi("prog_" + id, P.cd)) return render();
  if (!bayar(P.kos, $("#src-prog")?.value || "parti")) { S.cd["prog_" + id] = -99; return render(); }
  const s0 = sokPurata();
  const nota = P.kesan();
  xp(P.skill, 12); xp("kepimpinan", 4);
  log(`${P.ikon} Parti menganjurkan ${P.nama} (${RM(P.kos)}): sokongan purata ${s0.toFixed(1)}% → ${sokPurata().toFixed(1)}%${nota ? ", " + nota : ""}.`, "baik");
  simpan(); render();
}
function semuaProgram() {
  const sedia = PROGRAM_PARTI.filter((P) => !bakiCd("prog_" + P.id, P.cd));
  if (!sedia.length) return toast("Semua program masih dalam tempoh bertenang.");
  const kos = sedia.reduce((a, P) => a + P.kos, 0);
  if (!bayar(kos, $("#src-prog")?.value || "parti")) return render();
  const s0 = sokPurata();
  sedia.forEach((P) => { S.cd["prog_" + P.id] = S.minggu; P.kesan(); xp(P.skill, 6); });
  log(`🎪 ${sedia.length} program parti dijalankan serentak (${RM(kos)}): sokongan purata ${s0.toFixed(1)}% → ${sokPurata().toFixed(1)}%.`, "baik");
  simpan(); render();
}

// ---------- Paparan ----------
function kadDanaTambahan() {
  if (!adaTabungParti()) return "";
  const L = danaData(), mgg = pulanganMingguan();
  return `<section class="kad"><h3>🎯 Lebih Banyak Aktiviti Kumpul Dana</h3>
    <p class="kecil">Semua kutipan masuk <b>${esc(namaUnit(unitTabung()))}</b>. Kemahiran Dana menambah hasil setiap aktiviti.</p>
    <div class="baris">Modal guna: ${pilihSumber("src-dana2")}</div>
    <div class="dana-grid">${AKTIVITI_DANA.map((A) => {
      const kunci = A.min && lvl(A.min[0]) < A.min[1];
      return `<button ${kunci ? "disabled" : ""} onclick="jalanDana('${A.id}')">${A.ikon} ${A.nama}${labelCd("dana_" + A.id, A.cd)}<br><span class="kecil">Kos ${RM(A.kos)} · setiap ${A.cd} minggu · ${esc(A.teks)}${kunci ? ` · perlu ${A.min[0]} tahap ${A.min[1]}` : ""}</span></button>`;
    }).join("")}</div></section>
  <section class="kad"><h3>📈 Pelaburan Parti</h3>
    <p class="kecil">Aset parti memberi pulangan ke tabung parti <b>setiap minggu</b> (turun naik ikut risiko). Boleh beli beberapa unit, dan jual semula pada 80%–110% modal. Anggaran pulangan sekarang: <b>${RM(mgg)}</b> seminggu.</p>
    <div class="baris">Modal guna: ${pilihSumber("src-labur")}</div>
    ${PELABURAN_PARTI.map((P) => `<div class="baris-s"><span>${P.ikon} <b>${P.nama}</b>${L[P.id] ? ` · <b>${L[P.id]} unit</b>` : ""}<br><span class="kecil">Modal ${RM(P.modal)} · pulangan ~${Math.round(P.kadar * 100)}% setahun (≈ ${RM(Math.round(P.modal * P.kadar / 52))}/mgg) · risiko ${P.risiko >= 0.4 ? "tinggi" : P.risiko >= 0.25 ? "sederhana" : "rendah"}</span></span>
      <span><button onclick="laburParti('${P.id}')">Labur</button>${L[P.id] ? `<button class="kedua" onclick="jualLabur('${P.id}')">Jual 1</button>` : ""}</span></div>`).join("")}
  </section>`;
}
function kadProgramParti() {
  const sedia = PROGRAM_PARTI.filter((P) => !bakiCd("prog_" + P.id, P.cd));
  return `<section class="kad"><h3>🎪 Program Anjuran Parti</h3>
    <p class="kecil">Program dijalankan atas nama parti di kawasan anda (kesan kepada semua DM). Bayar dengan tabung parti${isKetua() ? "" : " (perlu kelulusan Ketua)"} atau sumber lain. Sokongan purata sekarang <b>${sokPurata().toFixed(1)}%</b> · pengaruh <b>${S.pengaruh.toFixed(0)}</b> · jentera <b>${S.jentera}/10</b>.</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-prog")}</div>
    <div class="aksi-luar">${PROGRAM_PARTI.map((P) => `<button onclick="jalanProgram('${P.id}')">${P.ikon} ${P.nama}${labelCd("prog_" + P.id, P.cd)}<span>${RM(P.kos)} · setiap ${P.cd} mgg<br>${esc(P.teks)}</span></button>`).join("")}</div>
    <div class="baris"><button class="kecil" ${sedia.length ? "" : "disabled"} onclick="semuaProgram()">🌐 Jalankan semua program yang sedia (${sedia.length}) · ${RM(sedia.reduce((a, P) => a + P.kos, 0))}</button></div>
  </section>`;
}
