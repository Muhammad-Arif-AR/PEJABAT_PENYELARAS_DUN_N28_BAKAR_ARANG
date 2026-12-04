// ============================================================
// KEMAHIRAN (tambahan), PERNIAGAAN PERIBADI & PELABURAN PERIBADI
// - Kelebihan kemahiran: tahap 5 dan 10 membuka kesan pasif setiap minggu.
// - Latihan tambahan: bengkel, mentor, buku, kursus luar negara, program pengajian (beberapa minggu).
// - Perniagaan: beli, naik taraf (tahap 1–3), urus, jual. Untung/rugi setiap minggu masuk duit sendiri.
// - Pelaburan: ASB, saham, emas, hartanah sewa, bon kerajaan, kripto; nilai turun naik setiap minggu.
// ============================================================

// ---------- Kelebihan kemahiran ----------
// t5 / t10: teks kelebihan; f(tahap): kesan mingguan (dipanggil setiap minggu)
const KELEBIHAN = {
  pidato: { t5: "Pengaruh parti +0.1 seminggu", t10: "Pengaruh parti +0.25 seminggu", f: (n) => tambahPengaruh(n >= 10 ? 0.25 : 0.1) },
  media: { t5: "Tular +0.3 seminggu", t10: "Tular +0.6 seminggu", f: (n) => (S.viral = clamp(S.viral + (n >= 10 ? 0.6 : 0.3), -50, 50)) },
  bahasa: { t5: "Sokongan pengundi Cina & India naik sedikit setiap minggu", t10: "Kesan berganda", f: (n) => kesanKaum(null, { cina: n >= 10 ? 0.04 : 0.02, india: n >= 10 ? 0.04 : 0.02, melayu: 0 }) },
  debat: { t5: "Isu negatif kurang menjejaskan (tular negatif dipulihkan +0.2/mgg)", t10: "+0.5/mgg", f: (n) => { if (S.viral < 0) S.viral = Math.min(0, S.viral + (n >= 10 ? 0.5 : 0.2)); } },
  krisis: { t5: "Risiko SPRM susut lebih cepat", t10: "Lebih cepat lagi", f: (n) => (S.sprm = Math.max(0, S.sprm - (n >= 10 ? 0.4 : 0.15))) },
  rangkaian: { t5: "Derma penyokong RM1,000 seminggu ke duit sendiri", t10: "RM3,000 seminggu", f: (n) => pendapatanPeribadi(n >= 10 ? 3000 : 1000, "Rangkaian penderma (kelebihan Rangkaian)") },
  rundingan: { t5: "Hubungan gabungan +0.3 seminggu", t10: "+0.6 seminggu", f: (n) => typeof ubahHub === "function" && ubahHub(n >= 10 ? 0.6 : 0.3) },
  kepimpinan: { t5: "Jentera bertambah sendiri sekali-sekala", t10: "Lebih kerap", f: (n) => { if (S.jentera < 10 && Math.random() < (n >= 10 ? 0.12 : 0.05)) S.jentera++; } },
  strategi: { t5: "Sokongan DM paling lemah naik +0.1 seminggu", t10: "+0.25 seminggu", f: (n) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += n >= 10 ? 0.25 : 0.1; } },
  data: { t5: "Susutan sokongan mingguan berkurang", t10: "Berkurang lagi", f: (n) => kesanSemua(n >= 10 ? 0.05 : 0.02) },
  pentadbiran: { t5: "Peruntukan wakil rakyat +RM500 seminggu (kecekapan pejabat)", t10: "+RM2,000 seminggu", f: (n) => { if (S.adun) S.peruntukan += n >= 10 ? 2000 : 500; } },
  ekonomi: { t5: "Pulangan pelaburan peribadi +10%", t10: "+25%", f: () => {} },
  undang: { t5: "Integriti naik perlahan", t10: "Lebih cepat", f: (n) => (S.integ = clamp(S.integ + (n >= 10 ? 0.15 : 0.05), 0, 100)) },
  integriti: { t5: "Risiko SPRM daripada perniagaan berkurang separuh", t10: "Tiada risiko SPRM perniagaan", f: () => {} },
  antarabangsa: { t5: "Pelaburan & perniagaan luar negara dibuka", t10: "Pulangan luar negara +20%", f: () => {} },
  agama: { t5: "Sokongan pengundi Melayu naik sedikit setiap minggu", t10: "Kesan berganda", f: (n) => kesanKaum(null, { melayu: n >= 10 ? 0.04 : 0.02, cina: 0, india: 0, lain: 0 }) },
  kebajikan: { t5: "Sokongan semua DM +0.03 seminggu", t10: "+0.08 seminggu", f: (n) => kesanSemua(n >= 10 ? 0.08 : 0.03) },
  belia: { t5: "Ahli parti baru setiap minggu", t10: "Lebih ramai", f: (n) => { if (adaParti() && typeof ahliBaru === "function") ahliBaru(n >= 10 ? 5 : 2); } },
  budaya: { t5: "Sokongan pengundi lain-lain (Bumiputera) naik sedikit", t10: "Kesan berganda", f: (n) => kesanKaum(null, { lain: n >= 10 ? 0.05 : 0.02, melayu: 0, cina: 0, india: 0 }) },
  perniagaan: { t5: "Untung perniagaan peribadi +15%", t10: "+35%", f: () => {} },
  dana: { t5: "Tabung parti +RM2,000 seminggu", t10: "+RM6,000 seminggu", f: (n) => typeof masukDana === "function" && masukDana(n >= 10 ? 6000 : 2000, "kelebihan Kutipan Dana", true) },
  stamina: { t5: "+5 XP seminggu kepada satu kemahiran rawak", t10: "+12 XP seminggu", f: (n) => xp(KEMAHIRAN[rint(0, KEMAHIRAN.length - 1)].id, n >= 10 ? 12 : 5) },
};
const gandaKelebihan = (id, a5, a10) => (lvl(id) >= 10 ? a10 : lvl(id) >= 5 ? a5 : 1);
function pendapatanPeribadi(amt, ket) { amt = Math.round(amt); if (!amt) return; S.wang += amt; catatAkaun(amt > 0 ? "masuk" : "keluar", Math.abs(amt), ket, "mingguan"); }

// ---------- Latihan tambahan ----------
const LATIHAN = [
  { id: "buku", ikon: "📚", nama: "Baca buku & kertas kajian", kos: 500, xp: 20, cd: 1, teks: "+20 XP satu kemahiran" },
  { id: "bengkel", ikon: "🛠️", nama: "Bengkel intensif 2 hari", kos: 5000, xp: 60, cd: 2, teks: "+60 XP satu kemahiran" },
  { id: "mentor", ikon: "🧓", nama: "Bimbingan pemimpin senior", kos: 8000, xp: 50, dua: true, cd: 4, min: 25, teks: "+50 XP kemahiran pilihan & +50 XP Kepimpinan (perlu pengaruh 25)" },
  { id: "luar", ikon: "✈️", nama: "Kursus eksekutif luar negara", kos: 40000, xp: 150, cd: 12, teks: "+150 XP kemahiran pilihan, +30 XP Antarabangsa" },
];
const PENGAJIAN = [
  { id: "diploma", nama: "Diploma Pengurusan Awam", kos: 30000, mgg: 12, skill: ["pentadbiran", "undang"] },
  { id: "ijazah", nama: "Ijazah Sarjana Muda Sains Politik", kos: 60000, mgg: 20, skill: ["strategi", "pidato", "data"] },
  { id: "mba", nama: "MBA (Sarjana Pentadbiran Perniagaan)", kos: 120000, mgg: 26, skill: ["perniagaan", "ekonomi", "kepimpinan"] },
  { id: "phd", nama: "PhD Dasar Awam", kos: 200000, mgg: 52, skill: ["ekonomi", "strategi", "pentadbiran", "antarabangsa"] },
];
function latihTambahan(id) {
  const L = LATIHAN.find((x) => x.id === id), sk = $("#latih-skill")?.value;
  if (!L || !sk) return;
  if (L.min && S.pengaruh < L.min) return toast(`Perlu pengaruh ${L.min}.`);
  if (sejukLagi("latih_" + id, L.cd)) return render();
  if (!bayar(L.kos, "sendiri")) { S.cd["latih_" + id] = -99; return render(); }
  xp(sk, L.xp); if (L.dua) xp("kepimpinan", 50); if (id === "luar") xp("antarabangsa", 30);
  log(`${L.ikon} ${L.nama}: +${L.xp} XP ${KEMAHIRAN.find((k) => k.id === sk).nama}.`, "baik");
  simpan(); render();
}
function daftarPengajian(id) {
  const P = PENGAJIAN.find((x) => x.id === id); if (!P || S.pengajian) return;
  if ((S.ijazah || []).includes(id)) return toast("Anda sudah tamat program ini.");
  if (!bayar(P.kos, "sendiri")) return render();
  S.pengajian = { id, tamat: S.minggu + P.mgg };
  log(`🎓 Mendaftar ${P.nama} (${P.mgg} minggu).`, "baik"); simpan(); render();
}
function semakPengajian() {
  const G = S.pengajian; if (!G) return;
  const P = PENGAJIAN.find((x) => x.id === G.id);
  P.skill.forEach((s) => xp(s, 4)); // belajar setiap minggu
  if (S.minggu >= G.tamat) {
    P.skill.forEach((s) => { if (S.skill[s].lvl < 10) S.skill[s].lvl = Math.min(10, S.skill[s].lvl + 1); });
    (S.ijazah ??= []).push(G.id); S.pengajian = null; tambahPengaruh(3);
    log(`🎓 Tamat ${P.nama}! ${P.skill.map((s) => KEMAHIRAN.find((k) => k.id === s).nama).join(", ")} naik 1 tahap.`, "baik penting");
    modal("🎓 Konvokesyen", `<p>Tahniah, anda tamat <b>${esc(P.nama)}</b>.</p><p class="kecil">Kemahiran naik 1 tahap: ${P.skill.map((s) => esc(KEMAHIRAN.find((k) => k.id === s).nama)).join(", ")} · pengaruh +3.</p>`);
  }
}

// ---------- Perniagaan peribadi ----------
const PERNIAGAAN = [
  { id: "makan", ikon: "🍜", nama: "Kedai makan", modal: 50000, kadar: 0.3, risiko: 0.5 },
  { id: "runcit", ikon: "🏪", nama: "Kedai runcit / mini market", modal: 80000, kadar: 0.25, risiko: 0.3 },
  { id: "butik", ikon: "👗", nama: "Butik pakaian", modal: 60000, kadar: 0.28, risiko: 0.5 },
  { id: "bengkel", ikon: "🔧", nama: "Bengkel kereta", modal: 120000, kadar: 0.24, risiko: 0.35 },
  { id: "tuisyen", ikon: "📖", nama: "Pusat tuisyen", modal: 90000, kadar: 0.22, risiko: 0.25 },
  { id: "homestay", ikon: "🏡", nama: "Homestay & chalet", modal: 250000, kadar: 0.18, risiko: 0.3 },
  { id: "durian", ikon: "🌳", nama: "Ladang durian", modal: 200000, kadar: 0.2, risiko: 0.6 },
  { id: "pelancongan", ikon: "🧳", nama: "Agensi pelancongan & umrah", modal: 150000, kadar: 0.22, risiko: 0.45 },
  { id: "it", ikon: "💻", nama: "Syarikat IT & aplikasi", modal: 300000, kadar: 0.3, risiko: 0.7, syarat: ["data", 3] },
  { id: "pembinaan", ikon: "🏗️", nama: "Syarikat pembinaan (kontrak kerajaan)", modal: 500000, kadar: 0.28, risiko: 0.4, kontrak: true },
  { id: "eksport", ikon: "🚢", nama: "Syarikat import-eksport", modal: 400000, kadar: 0.24, risiko: 0.5, syarat: ["antarabangsa", 5] },
];
const NAIK_TARAF = [0, 1, 1.8, 3]; // pengganda untung ikut tahap
function bisnesData() { return (S.bisnes ??= {}); }
function bukaBisnes(id) {
  const P = PERNIAGAAN.find((x) => x.id === id), B = bisnesData(); if (!P || B[id]) return;
  if (P.syarat && lvl(P.syarat[0]) < P.syarat[1]) return toast(`Perlu kemahiran ${P.syarat[0]} tahap ${P.syarat[1]}.`);
  if (!bayar(P.modal, "sendiri")) return render();
  B[id] = { tahap: 1, mula: S.minggu, untung: 0, urus: -99 };
  xp("perniagaan", 15); log(`${P.ikon} Anda membuka ${P.nama} (modal ${RM(P.modal)}).`, "baik"); simpan(); render();
}
const kosNaik = (P, t) => Math.round(P.modal * (t === 1 ? 0.8 : 1.5));
function naikBisnes(id) {
  const P = PERNIAGAAN.find((x) => x.id === id), b = bisnesData()[id]; if (!b || b.tahap >= 3) return;
  if (!bayar(kosNaik(P, b.tahap), "sendiri")) return render();
  b.tahap++; xp("perniagaan", 12); log(`${P.ikon} ${P.nama} dinaik taraf ke tahap ${b.tahap}.`, "baik"); simpan(); render();
}
function urusBisnes(id) {
  const b = bisnesData()[id]; if (!b) return;
  if (b.urus === S.minggu) return toast("Sudah diurus minggu ini.");
  b.urus = S.minggu; xp("perniagaan", 6); xp("ekonomi", 3); toast("Untung minggu ini naik 25% (urus sendiri)."); simpan(); render();
}
function jualBisnes(id) {
  const P = PERNIAGAAN.find((x) => x.id === id), b = bisnesData()[id]; if (!b) return;
  const nilai = Math.round((P.modal + (b.tahap > 1 ? kosNaik(P, 1) : 0) + (b.tahap > 2 ? kosNaik(P, 2) : 0)) * rnd(0.7, 1.2) * naik("perniagaan", 0.03));
  delete bisnesData()[id]; pendapatanPeribadi(nilai, `Jual ${P.nama}`);
  log(`${P.ikon} ${P.nama} dijual pada ${RM(nilai)}.`); simpan(); render();
}
function untungBisnes(id, anggar) {
  const P = PERNIAGAAN.find((x) => x.id === id), b = bisnesData()[id];
  let u = (P.modal * P.kadar / 52) * NAIK_TARAF[b.tahap] * naik("perniagaan", 0.05) * gandaKelebihan("perniagaan", 1.15, 1.35) * (1 + 0.1 * ganda("ekonomiPeg"));
  if (P.kontrak && (kerajaanNegeri() || kerajaanPusatKita())) u *= 1.6;
  if (!anggar) { u *= 1 + rnd(-P.risiko, P.risiko) * 1.4; if (b.urus === S.minggu - 1) u *= 1.25; }
  return u;
}
function bisnesMingguan() {
  const B = bisnesData(); let jum = 0;
  Object.keys(B).forEach((id) => {
    const P = PERNIAGAAN.find((x) => x.id === id); if (!P) return;
    const u = untungBisnes(id); B[id].untung += u; jum += u;
    // Kontrak kerajaan semasa berkuasa: risiko konflik kepentingan
    if (P.kontrak && (kerajaanNegeri() || kerajaanPusatKita())) S.sprm += lvl("integriti") >= 10 ? 0 : lvl("integriti") >= 5 ? 0.1 : 0.25;
    if (Math.random() < 0.01 * P.risiko) { const r = Math.round(P.modal * rnd(0.05, 0.2)); jum -= r; log(`⚠️ ${P.nama}: kerugian luar jangka ${RM(r)} (banjir / kecurian / pelanggan lari).`, "buruk"); }
  });
  if (jum) pendapatanPeribadi(jum, `Untung/rugi perniagaan peribadi (${Object.keys(B).length})`);
  return jum;
}

// ---------- Pelaburan peribadi ----------
const PELABURAN = [
  { id: "asb", ikon: "🏦", nama: "ASB / unit amanah", drift: 0.05, vol: 0.002, had: 300000, teks: "Stabil ~5% setahun, had RM300,000" },
  { id: "bon", ikon: "📜", nama: "Bon / sukuk kerajaan", drift: 0.04, vol: 0.001, teks: "Sangat stabil ~4% setahun" },
  { id: "saham", ikon: "📈", nama: "Saham Bursa Malaysia", drift: 0.08, vol: 0.03, teks: "~8% setahun, turun naik sederhana" },
  { id: "emas", ikon: "🥇", nama: "Emas", drift: 0.06, vol: 0.015, teks: "~6% setahun, pelindung nilai" },
  { id: "hartanah", ikon: "🏢", nama: "Hartanah sewaan", drift: 0.04, vol: 0.004, sewa: 0.05, teks: "Nilai naik ~4% + sewa ~5% setahun" },
  { id: "kripto", ikon: "🪙", nama: "Aset kripto", drift: 0.12, vol: 0.09, teks: "Risiko sangat tinggi" },
  { id: "luar", ikon: "🌐", nama: "Dana ekuiti global", drift: 0.09, vol: 0.025, syarat: ["antarabangsa", 5], teks: "~9% setahun (perlu Antarabangsa tahap 5)" },
];
function laburData() { return (S.laburSaya ??= {}); }
function beliLabur(id) {
  const P = PELABURAN.find((x) => x.id === id); if (!P) return;
  if (P.syarat && lvl(P.syarat[0]) < P.syarat[1]) return toast(`Perlu kemahiran ${P.syarat[0]} tahap ${P.syarat[1]}.`);
  const amt = Math.round(+$("#lb-" + id)?.value || 0); if (amt < 1000) return toast("Minimum RM1,000.");
  const L = laburData(), x = (L[id] ??= { modal: 0, nilai: 0 });
  if (P.had && x.modal + amt > P.had) return toast(`Had pelaburan ${RM(P.had)}.`);
  if (!bayar(amt, "sendiri")) return render();
  x.modal += amt; x.nilai += amt; xp("ekonomi", 4);
  log(`${P.ikon} Melabur ${RM(amt)} dalam ${P.nama}.`); simpan(); render();
}
function jualLaburSaya(id, semua) {
  const P = PELABURAN.find((x) => x.id === id), x = laburData()[id]; if (!x) return;
  const amt = semua ? x.nilai : Math.min(x.nilai, Math.round(+$("#lb-" + id)?.value || 0));
  if (amt <= 0) return;
  const nisbah = amt / x.nilai; x.modal -= x.modal * nisbah; x.nilai -= amt;
  pendapatanPeribadi(amt, `Jual ${P.nama}`);
  if (x.nilai < 1) delete laburData()[id];
  log(`${P.ikon} Menjual ${P.nama}: ${RM(amt)} masuk duit sendiri.`); simpan(); render();
}
function laburMingguan(bulanBaru) {
  const L = laburData(), g = gandaKelebihan("ekonomi", 1.1, 1.25) * (lvl("antarabangsa") >= 10 ? 1.2 : 1) * (1 + 0.1 * ganda("ekonomiPeg"));
  let sewa = 0;
  Object.entries(L).forEach(([id, x]) => {
    const P = PELABURAN.find((p) => p.id === id); if (!P) return;
    const gauss = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
    x.nilai = Math.max(0, x.nilai * (1 + (P.drift * g) / 52 + P.vol * gauss));
    if (P.sewa && bulanBaru) sewa += x.nilai * P.sewa / 12;
  });
  if (sewa) pendapatanPeribadi(sewa, "Sewa hartanah pelaburan");
}

// ---------- Mingguan ----------
function peribadiMingguan(bulanBaru) {
  KEMAHIRAN.forEach((k) => { const n = lvl(k.id); if (n >= 5 && KELEBIHAN[k.id]) KELEBIHAN[k.id].f(n); });
  semakPengajian();
  bisnesMingguan();
  laburMingguan(bulanBaru);
}

// ---------- Paparan ----------
function vLatihan() {
  const pilih = `<select id="latih-skill">${KEMAHIRAN.filter((k) => lvl(k.id) < 10).map((k) => `<option value="${k.id}">${esc(k.nama)} (${lvl(k.id)})</option>`).join("")}</select>`;
  const G = S.pengajian;
  let h = `<section class="kad"><h3>🎯 Latihan Tambahan</h3><div class="baris">Kemahiran: ${pilih}</div><div class="dana-grid">${LATIHAN.map((L) => `<button onclick="latihTambahan('${L.id}')">${L.ikon} ${L.nama}${labelCd("latih_" + L.id, L.cd)}<br><span class="kecil">${RM(L.kos)} · ${esc(L.teks)}</span></button>`).join("")}</div></section>
  <section class="kad"><h3>🎓 Program Pengajian</h3>${G ? `<p>Sedang belajar: <b>${esc(PENGAJIAN.find((p) => p.id === G.id).nama)}</b> · tamat ${tarikh(G.tamat).teks} (${G.tamat - S.minggu} minggu). +4 XP setiap minggu untuk kemahiran berkaitan.</p>` : `<p class="kecil">Satu program pada satu masa. Tamat pengajian menaikkan 1 tahap setiap kemahiran berkaitan dan pengaruh +3.</p>`}
    ${PENGAJIAN.map((P) => `<div class="baris-s"><span><b>${esc(P.nama)}</b>${(S.ijazah || []).includes(P.id) ? " ✅" : ""}<br><span class="kecil">${RM(P.kos)} · ${P.mgg} minggu · ${P.skill.map((s) => esc(KEMAHIRAN.find((k) => k.id === s).nama)).join(", ")}</span></span>${G || (S.ijazah || []).includes(P.id) ? "" : `<button onclick="daftarPengajian('${P.id}')">Daftar</button>`}</div>`).join("")}</section>
  <section class="kad"><h3>🏅 Kelebihan Kemahiran</h3><p class="kecil">Tahap <b>5</b> dan <b>10</b> membuka kelebihan pasif (berkuat kuasa setiap minggu).</p>
    ${KEMAHIRAN.map((k) => { const n = lvl(k.id), K = KELEBIHAN[k.id]; if (!K) return ""; return `<div class="baris-s"><span><b>${esc(k.nama)}</b> <span class="kecil">tahap ${n}</span><br><span class="kecil">${n >= 5 ? "✅" : "🔒"} T5: ${esc(K.t5)} · ${n >= 10 ? "✅" : "🔒"} T10: ${esc(K.t10)}</span></span></div>`; }).join("")}</section>`;
  return h;
}
function vPerniagaan() {
  const B = bisnesData(), ada = Object.keys(B);
  const anggar = ada.reduce((a, id) => a + untungBisnes(id, true), 0);
  let h = `<section class="kad"><h3>💼 Perniagaan Anda (${ada.length})</h3><p class="kecil">Untung (atau rugi) masuk ke duit sendiri setiap minggu. Anggaran sekarang <b>${RM(anggar)}</b> seminggu. Kemahiran Perniagaan menaikkan untung; "Urus sendiri" menambah 25% untung minggu depan.${(kerajaanNegeri() || kerajaanPusatKita()) ? " ⚠️ Kontrak kerajaan semasa parti berkuasa menaikkan risiko SPRM." : ""}</p>`;
  ada.forEach((id) => {
    const P = PERNIAGAAN.find((x) => x.id === id), b = B[id];
    h += `<div class="baris-s" style="flex-wrap:wrap"><span>${P.ikon} <b>${esc(P.nama)}</b> · tahap ${b.tahap}/3<br><span class="kecil">~${RM(untungBisnes(id, true))}/mgg · jumlah untung ${RM(b.untung)}</span></span>
      <span><button class="kecil" onclick="urusBisnes('${id}')" ${b.urus === S.minggu ? "disabled" : ""}>Urus</button>${b.tahap < 3 ? `<button class="kecil" onclick="naikBisnes('${id}')">Naik taraf ${RM(kosNaik(P, b.tahap))}</button>` : ""}<button class="kecil kedua" onclick="jualBisnes('${id}')">Jual</button></span></div>`;
  });
  h += `</section><section class="kad"><h3>🏗️ Buka Perniagaan Baru</h3>${PERNIAGAAN.filter((P) => !B[P.id]).map((P) => { const kunci = P.syarat && lvl(P.syarat[0]) < P.syarat[1];
    return `<div class="baris-s"><span>${P.ikon} <b>${esc(P.nama)}</b><br><span class="kecil">Modal ${RM(P.modal)} · ~${Math.round(P.kadar * 100)}% setahun (≈ ${RM(Math.round(P.modal * P.kadar / 52))}/mgg) · risiko ${P.risiko >= 0.5 ? "tinggi" : P.risiko >= 0.35 ? "sederhana" : "rendah"}${P.kontrak ? " · untung ×1.6 jika parti berkuasa" : ""}${kunci ? ` · perlu ${P.syarat[0]} tahap ${P.syarat[1]}` : ""}</span></span><button ${kunci ? "disabled" : ""} onclick="bukaBisnes('${P.id}')">Buka</button></div>`; }).join("")}</section>`;
  return h;
}
function vPelaburan() {
  const L = laburData(), nilai = Object.values(L).reduce((a, x) => a + x.nilai, 0), modal = Object.values(L).reduce((a, x) => a + x.modal, 0);
  return `<section class="kad"><h3>📈 Portfolio Pelaburan</h3><p>Nilai semasa: <b>${RM(nilai)}</b> · modal ${RM(modal)} · <b class="${nilai >= modal ? "hijau" : "merah"}">${nilai >= modal ? "+" : ""}${RM(nilai - modal)}</b></p>
    <p class="kecil">Nilai berubah setiap minggu. Jual untuk tunaikan ke duit sendiri. Kemahiran Ekonomi tahap 5/10 menaikkan pulangan.</p>
    ${PELABURAN.map((P) => { const x = L[P.id], kunci = P.syarat && lvl(P.syarat[0]) < P.syarat[1];
      return `<div class="info-kerusi"><div class="baris-s"><span>${P.ikon} <b>${esc(P.nama)}</b><br><span class="kecil">${esc(P.teks)}</span></span><span>${x ? `<b>${RM(x.nilai)}</b><br><span class="kecil ${x.nilai >= x.modal ? "hijau" : "merah"}">${x.nilai >= x.modal ? "+" : ""}${(((x.nilai - x.modal) / Math.max(1, x.modal)) * 100).toFixed(1)}%</span>` : ""}</span></div>
      ${kunci ? `<p class="kecil">🔒 Perlu ${P.syarat[0]} tahap ${P.syarat[1]}</p>` : `<div class="baris"><input id="lb-${P.id}" type="number" min="1000" step="1000" value="10000" style="width:110px"><button class="kecil" onclick="beliLabur('${P.id}')">Labur</button>${x ? `<button class="kecil kedua" onclick="jualLaburSaya('${P.id}')">Jual jumlah ini</button><button class="kecil kedua" onclick="jualLaburSaya('${P.id}',true)">Jual semua</button>` : ""}</div>`}</div>`; }).join("")}</section>`;
}
