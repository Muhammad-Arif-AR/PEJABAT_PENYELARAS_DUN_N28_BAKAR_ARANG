// ============================================================
// HARTA (Fasa 4): perkara 30, 31, 32.
// - Sewa & hasil: naik taraf 1–3 (+50% / +100%, nilai naik), urus seminggu +25%, bonus kemahiran
//   Ekonomi/Pelaburan/Perniagaan hingga +30%, pengurus harta +15% (auto), sewa naik ~3% setahun.
// - Harta Saya ikut cip kategori (bilangan; kelabu jika 0); kategori kosong → butang Beli.
// - Tanah & Kebun = 115 jenis dalam 6 subkategori (Ternakan & Akuakultur ada kumpulan cip), dengan
//   musim, harga komoditi, risiko (banjir, wabak, pencemaran) dan aktiviti pengaruh.
// State tambahan pada setiap harta: h.tahap (1–3), h.urus (minggu), h.rosak (minggu). S.pengurusHarta (bool)
// ============================================================
const SUB_TANAH = { tanah: "📐 Tanah", ladang: "🌴 Ladang", dusun: "🍈 Dusun & Buah", sayur: "🥬 Sayur & Tanaman", ternakan: "🐄 Ternakan", akuakultur: "🐟 Akuakultur" };
const KUMP_TANAH = {
  ternakan: { lembu: "🐂 Lembu & Kerbau", kambing: "🐐 Kambing & Biri-biri", unggas: "🐔 Ayam & Unggas", kecil: "🐇 Burung & Haiwan Kecil", serangga: "🐝 Serangga" },
  akuakultur: { tawar: "🐟 Ikan Air Tawar", hiasan: "🐠 Ikan Hiasan", laut: "🌊 Ikan Laut & Payau", udang: "🦐 Udang & Krustasea", kerang: "🦪 Kerang & Lain-lain" },
};
// Ciri asas ikut subkategori: ubah (% nilai/mgg), sel (% selenggara/mgg), risiko, aktiviti
const ASAS_SUB = {
  tanah: { ubah: 0.1, sel: 0.01, akt: ["wakaf"] },
  ladang: { ubah: 0.07, sel: 0.02, turun: true, risiko: "banjir", akt: ["pekebun"] },
  dusun: { ubah: 0.07, sel: 0.03, turun: true, akt: ["agihHasil"] },
  sayur: { ubah: 0.05, sel: 0.03, turun: true, risiko: "banjir", akt: ["agihHasil"] },
  ternakan: { ubah: 0.03, sel: 0.06, turun: true, risiko: "wabak", akt: ["lawatTernak"] },
  akuakultur: { ubah: 0.04, sel: 0.05, turun: true, risiko: "banjir", akt: ["jamuanIkan"] },
};
// Sedia ada → subkategori & kumpulan
{
  const lama = { tLot: ["tanah"], komersial: ["tanah"], sawit: ["ladang"], getah: ["ladang"], durian: ["dusun", null, [6, 7, 8]], nanas: ["dusun"], sawah: ["sayur"], lembu: ["ternakan", "lembu"], kolam: ["akuakultur", "tawar"] };
  HARTA.forEach((H) => { const x = lama[H.id]; if (x) { H.sub = x[0]; if (x[1]) H.kump = x[1]; if (x[2]) H.musim = x[2]; if (ASAS_SUB[x[0]].risiko) H.risiko = ASAS_SUB[x[0]].risiko; } });
  const KORBAN = [5, 6];
  // [id, ikon, nama, harga, hasil(%/mgg), sub, kump, tambahan]
  [
    ["tBanglo", "📐", "Lot banglo 0.5 ekar", 180000, 0, "tanah"], ["tKampung", "🏡", "Tanah kampung 1 ekar", 120000, 0, "tanah"],
    ["tJalan", "🛣️", "Tanah tepi jalan utama", 650000, 0, "tanah", null, { ubah: 0.13 }], ["tIndustri", "🏭", "Tanah industri", 1100000, 0.03, "tanah"],
    ["tTani", "🌾", "Tanah pertanian kosong 10 ekar", 300000, 0.03, "tanah"], ["tPantai", "🏖️", "Tanah tepi pantai", 800000, 0, "tanah", null, { ubah: 0.12 }], ["tTinggi", "⛰️", "Tanah tanah tinggi", 500000, 0, "tanah"],
    ["sawit50", "🌴", "Ladang sawit 50 ekar", 2200000, 0.12, "ladang"], ["sawit100", "🌴", "Ladang sawit 100 ekar", 4200000, 0.12, "ladang"], ["getah20", "🌳", "Kebun getah 20 ekar", 700000, 0.08, "ladang"],
    ["matag", "🥥", "Ladang kelapa matag", 350000, 0.1, "ladang"], ["koko", "🍫", "Ladang koko", 280000, 0.09, "ladang"], ["kopi", "☕", "Ladang kopi", 300000, 0.1, "ladang"],
    ["teh", "🍵", "Ladang teh tanah tinggi", 900000, 0.09, "ladang", null, { risiko: null }], ["tebu", "🎋", "Ladang tebu", 250000, 0.08, "ladang"], ["gaharu", "🪵", "Ladang kayu jati / karas (gaharu)", 600000, 0.06, "ladang", null, { ubah: 0.12 }],
    ["musangKing", "👑", "Dusun durian Musang King 10 ekar", 1200000, 0.1, "dusun", null, { musim: [6, 7, 8] }], ["mangga", "🥭", "Dusun mangga", 220000, 0.08, "dusun", null, { musim: [4, 5, 6] }],
    ["rambutan", "🍒", "Dusun rambutan & manggis", 200000, 0.08, "dusun", null, { musim: [6, 7, 8, 12, 1] }], ["dokong", "🟤", "Dusun dokong & langsat", 180000, 0.08, "dusun", null, { musim: [7, 8, 9] }],
    ["jambu", "🍐", "Kebun jambu batu", 120000, 0.09, "dusun"], ["betik", "🍈", "Kebun betik", 90000, 0.1, "dusun"], ["tembikai", "🍉", "Kebun tembikai", 80000, 0.11, "dusun", null, { risiko: "banjir" }],
    ["kelapaPandan", "🥥", "Kebun kelapa pandan", 150000, 0.09, "dusun"], ["buahNaga", "🐉", "Kebun buah naga", 140000, 0.1, "dusun"],
    ["sawah20", "🌾", "Tanah sawah 20 ekar", 700000, 0.05, "sayur"], ["sayurTinggi", "🥬", "Kebun sayur tanah tinggi", 300000, 0.11, "sayur", null, { risiko: null }], ["cili", "🌶️", "Kebun cili fertigasi", 120000, 0.12, "sayur"],
    ["halia", "🫚", "Kebun halia & kunyit", 100000, 0.1, "sayur"], ["jagung", "🌽", "Kebun jagung manis", 80000, 0.1, "sayur"], ["ubi", "🍠", "Kebun ubi kayu", 60000, 0.09, "sayur"],
    ["herba", "🌿", "Kebun herba (misai kucing, tongkat ali)", 110000, 0.1, "sayur"], ["cendawan", "🍄", "Rumah cendawan", 90000, 0.12, "sayur", null, { risiko: null }],
    ["lembu100", "🐄", "Ladang lembu (100 ekor)", 750000, 0.08, "ternakan", "lembu", { akt: ["korban", "lawatTernak"] }],
    ["lembuTenusu", "🥛", "Lembu tenusu 50 ekor", 600000, 0.09, "ternakan", "lembu"], ["wagyu", "🥩", "Lembu Wagyu", 1500000, 0.08, "ternakan", "lembu"],
    ["fidlot", "🐂", "Lembu fidlot 500 ekor", 3500000, 0.08, "ternakan", "lembu"], ["lembuSawit", "🌴", "Integrasi lembu–sawit", 400000, 0.08, "ternakan", "lembu"],
    ["lembuKorban", "🐄", "Lembu korban musiman", 300000, 0.07, "ternakan", "lembu", { musim: KORBAN, akt: ["korban", "lawatTernak"] }],
    ["kerbau", "🐃", "Kerbau 30 ekor", 350000, 0.07, "ternakan", "lembu"], ["kerbauTenusu", "🐃", "Kerbau tenusu", 280000, 0.08, "ternakan", "lembu"],
    ["kambingBiri", "🐐", "Kambing & biri-biri", 120000, 0.09, "ternakan", "kambing", { akt: ["korban", "lawatTernak"] }], ["kambingTenusu", "🐐", "Kambing tenusu", 150000, 0.09, "ternakan", "kambing"],
    ["boer", "🐐", "Kambing Boer", 180000, 0.09, "ternakan", "kambing"], ["jamnapari", "🐐", "Kambing Jamnapari", 160000, 0.09, "ternakan", "kambing"],
    ["kambingKelapa", "🥥", "Integrasi kambing–kelapa", 150000, 0.08, "ternakan", "kambing"], ["kambingKorban", "🐐", "Kambing korban & akikah", 120000, 0.08, "ternakan", "kambing", { musim: KORBAN, akt: ["korban", "lawatTernak"] }],
    ["dorper", "🐑", "Biri-biri Dorper", 170000, 0.08, "ternakan", "kambing"],
    ["ayamPedaging", "🐔", "Ayam pedaging", 140000, 0.1, "ternakan", "unggas"], ["ayamTelur", "🥚", "Ayam telur", 160000, 0.1, "ternakan", "unggas"], ["itik", "🦆", "Itik", 70000, 0.09, "ternakan", "unggas"],
    ["ayamKampung", "🐓", "Ayam kampung", 60000, 0.1, "ternakan", "unggas"], ["ayamTertutup", "🏠", "Ayam pedaging rumah tertutup", 600000, 0.1, "ternakan", "unggas"],
    ["ayamOrganik", "🥚", "Ayam telur organik", 150000, 0.1, "ternakan", "unggas"], ["serama", "🐤", "Ayam serama", 30000, 0.12, "ternakan", "unggas"],
    ["ayamBelanda", "🦃", "Ayam belanda", 80000, 0.09, "ternakan", "unggas"], ["puyuh", "🐦", "Burung puyuh", 40000, 0.11, "ternakan", "unggas"],
    ["itikTelur", "🦆", "Itik penelur", 60000, 0.1, "ternakan", "unggas"], ["itikPeking", "🦆", "Itik peking", 70000, 0.1, "ternakan", "unggas"],
    ["angsa", "🦢", "Angsa", 40000, 0.09, "ternakan", "unggas"], ["burungUnta", "🐦", "Burung unta", 200000, 0.08, "ternakan", "unggas"],
    ["rusa", "🦌", "Ladang rusa", 250000, 0.07, "ternakan", "kecil"], ["walit", "🏚️", "Rumah burung walit", 450000, 0.12, "ternakan", "kecil"],
    ["merpati", "🕊️", "Ternakan merpati", 25000, 0.1, "ternakan", "kecil"], ["arnab", "🐇", "Ternakan arnab", 30000, 0.11, "ternakan", "kecil"], ["kuda", "🐎", "Kuda tunggangan", 300000, 0.05, "ternakan", "kecil"],
    ["kelulutT", "🐝", "Lebah kelulut", 40000, 0.11, "ternakan", "serangga"], ["apis", "🍯", "Lebah madu (Apis)", 50000, 0.11, "ternakan", "serangga"],
    ["sutera", "🐛", "Ulat sutera", 60000, 0.1, "ternakan", "serangga"], ["bsf", "🪰", "Ulat lalat askar hitam (BSF)", 70000, 0.12, "ternakan", "serangga"], ["cacing", "🪱", "Cacing vermikompos", 30000, 0.12, "ternakan", "serangga"],
    ["keli", "🐟", "Ikan keli", 50000, 0.11, "akuakultur", "tawar"], ["bioflok", "🐟", "Keli sistem bioflok", 80000, 0.12, "akuakultur", "tawar"], ["tilapia", "🐟", "Tilapia merah", 70000, 0.1, "akuakultur", "tawar"],
    ["patin", "🐟", "Ikan patin", 80000, 0.1, "akuakultur", "tawar"], ["haruan", "🐟", "Ikan haruan", 70000, 0.1, "akuakultur", "tawar"], ["baung", "🐟", "Ikan baung", 90000, 0.1, "akuakultur", "tawar"],
    ["lampam", "🐟", "Ikan lampam", 60000, 0.09, "akuakultur", "tawar"], ["kelah", "🐟", "Ikan kelah", 250000, 0.1, "akuakultur", "tawar"], ["jelawat", "🐟", "Jelawat (ikan sultan)", 150000, 0.1, "akuakultur", "tawar"],
    ["bawalTawar", "🐟", "Bawal air tawar", 70000, 0.1, "akuakultur", "tawar"], ["akuaponik", "🥬", "Akuaponik (ikan + sayur)", 100000, 0.11, "akuakultur", "tawar"],
    ["kolamPancingK", "🎣", "Kolam pancing komersial", 150000, 0.1, "akuakultur", "tawar", { akt: ["pancing", "jamuanIkan"] }],
    ["udangGalah", "🦐", "Ternakan udang galah", 150000, 0.1, "akuakultur", "udang"], ["udangHarimau", "🦐", "Udang harimau", 300000, 0.11, "akuakultur", "udang", { risiko: "cemar" }],
    ["ketam", "🦀", "Ternakan ketam", 100000, 0.1, "akuakultur", "udang", { risiko: "cemar" }], ["vannamei", "🦐", "Udang putih vannamei", 400000, 0.12, "akuakultur", "udang", { risiko: "cemar" }],
    ["udangKara", "🦞", "Udang kara air tawar", 200000, 0.11, "akuakultur", "udang"], ["ketamNipah", "🦀", "Ketam nipah", 120000, 0.1, "akuakultur", "udang", { risiko: "cemar" }],
    ["hiasan", "🐠", "Ikan hiasan", 60000, 0.12, "akuakultur", "hiasan", { risiko: null }], ["arowana", "🐉", "Ikan arowana", 300000, 0.1, "akuakultur", "hiasan", { risiko: null }],
    ["koi", "🎏", "Ikan koi", 150000, 0.1, "akuakultur", "hiasan", { risiko: null }], ["laga", "🐟", "Ikan laga", 20000, 0.13, "akuakultur", "hiasan", { risiko: null }],
    ["sangkarLaut", "🐡", "Sangkar ikan laut (siakap, kerapu)", 350000, 0.11, "akuakultur", "laut", { risiko: "cemar" }], ["siakapPayau", "🐟", "Siakap kolam air payau", 200000, 0.1, "akuakultur", "laut", { risiko: "cemar" }],
    ["kerapuHarimau", "🐟", "Kerapu harimau", 300000, 0.11, "akuakultur", "laut", { risiko: "cemar" }], ["jenahak", "🐟", "Jenahak (ikan merah)", 280000, 0.1, "akuakultur", "laut", { risiko: "cemar" }],
    ["bawalEmas", "🐟", "Bawal emas", 260000, 0.1, "akuakultur", "laut", { risiko: "cemar" }], ["sangkarDalam", "⚓", "Sangkar ikan laut dalam", 900000, 0.11, "akuakultur", "laut", { risiko: "cemar" }],
    ["siputSedut", "🐚", "Siput sedut", 60000, 0.1, "akuakultur", "kerang", { risiko: "cemar" }], ["kerang", "🦪", "Ternakan kerang", 100000, 0.1, "akuakultur", "kerang", { risiko: "cemar" }],
    ["kupang", "🦪", "Kupang (kerang hijau)", 90000, 0.1, "akuakultur", "kerang", { risiko: "cemar" }], ["tiram", "🦪", "Ternakan tiram", 120000, 0.1, "akuakultur", "kerang", { risiko: "cemar" }],
    ["gamat", "🥒", "Timun laut (gamat)", 200000, 0.1, "akuakultur", "kerang", { risiko: "cemar" }], ["rumpai", "🌿", "Rumpai laut", 80000, 0.1, "akuakultur", "kerang", { risiko: "cemar" }],
    ["hatchery", "🥚", "Hatchery benih ikan", 250000, 0.11, "akuakultur", "kerang"],
  ].forEach(([id, ikon, nama, harga, hasil, sub, kump, x]) => {
    if (HARTA.some((H) => H.id === id)) return;
    const A = ASAS_SUB[sub];
    HARTA.push({ id, kat: "tanah", sub, ...(kump ? { kump } : {}), ikon, nama, harga, ubah: A.ubah, sel: A.sel, ...(hasil ? { hasil } : {}), ...(A.turun && hasil ? { turun: true } : {}), ...(A.risiko ? { risiko: A.risiko } : {}),
      teks: `${SUB_TANAH[sub].slice(3)}${hasil ? "; hasil ikut harga pasaran" : "; nilai tanah naik"}`, akt: [...A.akt], ...(x || {}) });
  });
}
Object.assign(AKT_HARTA, {
  lawatTernak: { ikon: "🧑‍🌾", nama: "Lawatan & program bersama penternak", kos: 600, cd: 4, teks: "Sokongan Melayu & lain-lain, XP Pertanian", k: () => { _kaum({ melayu: 0.12, lain: 0.1 }); xp("pertanian", 6); } },
  jamuanIkan: { ikon: "🔥", nama: "Jamuan ikan bakar untuk penduduk", kos: 1200, cd: 6, teks: "Sokongan semua DM & tular", k: () => { kesanSemua(0.06); _vir(0.5); } },
});

// ---------- Sewa & hasil (perkara 30) ----------
const KOS_URUS_PENGURUS = 1500;
const kosNaikHarta = (H, t) => Math.round(H.harga * (t === 1 ? 0.25 : 0.4));
function bonusKemahiranHarta() { return 1 + Math.min(0.3, Math.max(0, lvl("ekonomi") + lvl("pelaburan") + lvl("perniagaan") - 3) / 27 * 0.3); }
function hasilHarta(h, anggar, komoditi = 1) {
  const H = infoHarta(h.id); if (!H?.hasil) return 0;
  let u = H.harga * H.hasil / 100 * [1, 1, 1.5, 2][h.tahap || 1] * bonusKemahiranHarta() * (S.pengurusHarta ? 1.15 : 1) * Math.pow(1.03, Math.max(0, S.minggu - h.w) / 52);
  if (!anggar) {
    if (H.turun) u *= komoditi;
    if (h.urus === S.minggu - 1) u *= 1.25;
    if (H.musim) u *= H.musim.includes(tarikh().bulan) ? 1.6 : 0.7;
    if (h.rosak === S.minggu) u = 0;
  }
  return Math.round(u);
}
function naikTarafHarta(uid) {
  const h = harta().find((x) => x.uid === uid), H = h && infoHarta(h.id); if (!H?.hasil || (h.tahap || 1) >= 3) return;
  const kos = kosNaikHarta(H, h.tahap || 1);
  if (!bayar(kos, "sendiri")) return render();
  h.tahap = (h.tahap || 1) + 1; h.nilai += Math.round(kos * 0.8); xp("pelaburan", 6); xp("ekonomi", 4);
  log(`⬆️ ${H.nama} dinaik taraf ke tahap ${h.tahap} (${RM(kos)}). Sewa/hasil kini ×${[1, 1, 1.5, 2][h.tahap]}.`, "baik"); simpan(); render();
}
function urusHarta(uid) {
  const h = harta().find((x) => x.uid === uid); if (!h) return;
  if (h.urus === S.minggu) return toast("Sudah diurus minggu ini.");
  h.urus = S.minggu; xp("pelaburan", 3); toast("Sewa/hasil minggu depan naik 25%."); simpan(); render();
}
function togolPengurus() {
  S.pengurusHarta = !S.pengurusHarta;
  log(S.pengurusHarta ? `🧑‍💼 Anda mengupah pengurus harta (${RM(KOS_URUS_PENGURUS)} seminggu): sewa & hasil +15%.` : "🧑‍💼 Pengurus harta diberhentikan.");
  simpan(); render();
}
{
  const _hm = hartaMingguan;
  hartaMingguan = function hartaMingguan__harta2() {
    if (!S.harta?.length) return _hm.apply(this, arguments);
    const bln = tarikh().bulan, monsun = [11, 12, 1].includes(bln);
    harta().forEach((h) => {
      const H = infoHarta(h.id); if (!H?.risiko) return;
      const p = H.risiko === "banjir" ? (monsun ? 0.03 : 0.004) : H.risiko === "wabak" ? 0.006 : 0.007;
      if (Math.random() < p) {
        const rugi = H.risiko === "wabak" ? 0.15 : H.risiko === "cemar" ? 0.08 : 0.05;
        h.rosak = S.minggu; h.nilai = Math.round(h.nilai * (1 - rugi));
        log(`${H.risiko === "banjir" ? "🌊 Banjir" : H.risiko === "wabak" ? "🦠 Wabak" : "☣️ Pencemaran air"} menjejaskan ${H.nama}: tiada hasil minggu ini, nilai turun ${Math.round(rugi * 100)}%.`, "buruk");
      }
    });
    const r = _hm.apply(this, arguments);
    if (S.pengurusHarta) pendapatanPeribadi(-KOS_URUS_PENGURUS, "Upah pengurus harta");
    return r;
  };
  ringkasanHarta = function ringkasanHarta__harta2() {
    const L = harta(), anggarSel = L.reduce((a, h) => a + Math.round(infoHarta(h.id).harga * infoHarta(h.id).sel / 100), 0) + (S.pengurusHarta ? KOS_URUS_PENGURUS : 0), anggarHasil = L.reduce((a, h) => a + hasilHarta(h, true), 0);
    const adaHasil = L.some((h) => infoHarta(h.id).hasil);
    return `<section class="kad"><div class="harta-ring"><div><span class="kecil">Nilai harta</span><b>${RM(nilaiHarta())}</b></div><div><span class="kecil">Baki pinjaman</span><b class="merah">${RM(hutangHarta())}</b></div><div><span class="kecil">Selenggara/mgg</span><b class="merah">−${RM(anggarSel)}</b></div><div><span class="kecil">Sewa & hasil/mgg</span><b class="hijau">${RM(anggarHasil)}</b></div></div>
      <p class="kecil">Naikkan sewa & hasil: <b>⬆️ Naik taraf</b> (tahap 2: +50%, tahap 3: +100%), <b>🛠️ Urus</b> setiap minggu (+25% minggu depan), kemahiran Ekonomi/Pelaburan/Perniagaan (bonus sekarang +${Math.round((bonusKemahiranHarta() - 1) * 100)}%, maks +30%), pengurus harta (+15%), dan sewa naik ~3% setahun.</p>
      <div class="baris">${adaHasil || S.pengurusHarta ? `<button class="kecil ${S.pengurusHarta ? "kedua" : ""}" onclick="togolPengurus()">🧑‍💼 ${S.pengurusHarta ? "Berhentikan pengurus harta" : `Upah pengurus harta (${RM(KOS_URUS_PENGURUS)}/mgg, +15%)`}</button>` : ""}
      <button class="kedua kecil" onclick="isytiharHarta()">📄 Isytihar harta secara terbuka${S.isytihar != null && S.minggu - S.isytihar < 52 ? ` (lagi ${52 - (S.minggu - S.isytihar)} mgg)` : ""}</button></div></section>`;
  };
}

// ---------- Paparan (perkara 31, 32) ----------
function cipHarta(kunci, KAT, kira, klik) {
  const kats = Object.keys(KAT);
  if (!kats.includes(SUBTAB[kunci])) SUBTAB[kunci] = kats[0];
  return `<div class="baris">${kats.map((k) => { const n = kira(k); return `<button class="chip ${k === SUBTAB[kunci] ? "aktif" : ""} ${n === 0 ? "kosong" : ""}" onclick="SUBTAB['${kunci}']='${k}';${klik || ""}render()">${KAT[k]} (${n})</button>`; }).join("")}</div>`;
}
function barisHartaSaya(h) {
  const H = infoHarta(h.id), t = h.tahap || 1;
  return `<details class="harta-i"><summary><span>${H.ikon} <b>${esc(H.nama)}</b>${H.mewah ? ` <span class="lencana">mewah</span>` : ""}${H.hasil ? ` <span class="kecil">T${t}</span>` : ""}${h.tunggak ? ` <b class="merah">⚠️ tertunggak ${h.tunggak}</b>` : ""}</span><span class="kecil">${RM(h.nilai)} ▾</span></summary>
    <div class="kecil">Beli ${RM(H.harga)} · sejak ${tarikh(h.w).teks}${h.pinjam ? ` · pinjaman baki ${RM(h.pinjam.baki)}, ansuran ${RM(h.pinjam.ans)}/mgg` : " · milik penuh"}${H.hasil ? ` · <b>sewa/hasil semasa ~${RM(hasilHarta(h, true))}/mgg</b> (tahap ${t}/3)` : ""}${H.musim ? ` · musim: bulan ${H.musim.join(", ")}` : ""}${H.risiko ? ` · risiko ${H.risiko === "cemar" ? "pencemaran" : H.risiko}` : ""}</div>
    ${H.hasil ? `<div class="baris"><button class="kecil" ${h.urus === S.minggu ? "disabled" : ""} onclick="urusHarta(${h.uid})">🛠️ Urus (+25%)</button>${t < 3 ? `<button class="kecil" onclick="naikTarafHarta(${h.uid})">⬆️ Naik taraf ${RM(kosNaikHarta(H, t))}</button>` : ""}</div>` : ""}
    <div class="baris">${H.akt.map((a) => { const A = AKT_HARTA[a]; if (!A) return ""; return `<button class="kecil" onclick="aktHarta(${h.uid},'${a}')">${A.ikon} ${esc(A.nama)}${A.cd ? labelCd(`ah_${h.uid}_${a}`, A.cd) : ""} · ${A.kos ? RM(A.kos) : "percuma"}<br><span class="kecil">${esc(A.teks)}</span></button>`; }).join("")}</div>
    <div class="baris">${h.pinjam ? `<button class="kecil kedua" onclick="jelasPinjam(${h.uid})">🏦 Jelaskan pinjaman (${RM(h.pinjam.baki * 0.9)})</button>` : ""}<button class="kecil kedua" onclick="jualHarta(${h.uid})">💰 Jual (${RM(h.nilai * 0.95)})</button></div></details>`;
}
vHartaSaya = function vHartaSaya__harta2() {
  const L = harta();
  const kira = (k) => L.filter((h) => infoHarta(h.id).kat === k).length;
  if (!Object.keys(KAT_HARTA).includes(SUBTAB._hs)) SUBTAB._hs = Object.keys(KAT_HARTA).find((k) => kira(k)) || "kenderaan";
  const xs = L.filter((h) => infoHarta(h.id).kat === SUBTAB._hs);
  return ringkasanHarta() + `<section class="kad">${cipHarta("_hs", KAT_HARTA, kira)}
    ${xs.length ? xs.map(barisHartaSaya).join("") : `<p class="kecil">Tiada harta dalam kategori ini.</p><button onclick="SUBTAB.harta='beli';SUBTAB._hk='${SUBTAB._hs}';render()">🛒 Beli ${KAT_HARTA[SUBTAB._hs]}</button>`}</section>`;
};
vHartaBeli = function vHartaBeli__harta2() {
  const kats = Object.keys(KAT_HARTA);
  if (!kats.includes(SUBTAB._hk)) SUBTAB._hk = kats[0];
  let tapis = (H) => H.kat === SUBTAB._hk;
  let cip2 = "";
  if (SUBTAB._hk === "tanah") {
    cip2 = cipHarta("_hsub", SUB_TANAH, (s) => HARTA.filter((H) => H.sub === s && !milikHarta(H.id)).length, "SUBTAB._hkump=null;");
    const K = KUMP_TANAH[SUBTAB._hsub];
    if (K) { cip2 += cipHarta("_hkump", K, (g) => HARTA.filter((H) => H.sub === SUBTAB._hsub && H.kump === g && !milikHarta(H.id)).length); tapis = (H) => H.sub === SUBTAB._hsub && H.kump === SUBTAB._hkump; }
    else tapis = (H) => H.sub === SUBTAB._hsub;
  }
  const senarai = HARTA.filter((H) => tapis(H) && !milikHarta(H.id)), dimiliki = HARTA.filter((H) => tapis(H) && milikHarta(H.id)).length;
  const bulan = tarikh().bulan;
  return `<section class="kad"><p class="kecil">Beli tunai atau pinjaman bank (deposit 10%, faedah ${KADAR_PINJAM * 100}% setahun; kenderaan 5 tahun, rumah/tanah 10 tahun). Setiap jenis hanya boleh dimiliki <b>satu</b>; muncul semula selepas dijual. Aset <b>mewah</b> menaikkan pengaruh elit tetapi rakyat mungkin mempersoal. Tanah & Kebun: ${HARTA.filter((H) => H.kat === "tanah").length} jenis.</p>
    ${cipHarta("_hk", KAT_HARTA, (k) => HARTA.filter((H) => H.kat === k && !milikHarta(H.id)).length)}${cip2}</section>
    <section class="kad">${senarai.length ? senarai.map((H) => `<details class="harta-i"><summary><span>${H.ikon} <b>${esc(H.nama)}</b>${H.mewah ? ` <span class="lencana">mewah</span>` : ""}${H.musim?.includes(bulan) ? ` <span class="lencana">musim</span>` : ""}</span><span class="kecil"><b>${RM(H.harga)}</b> ▾</span></summary>
      <div class="kecil">${esc(H.teks)} · selenggara ~${RM(H.harga * H.sel / 100)}/mgg${H.hasil ? ` · hasil ~${RM(H.harga * H.hasil / 100)}/mgg (boleh naik taraf hingga ×2)` : ""} · nilai ${H.ubah >= 0 ? "naik" : "susut"}${H.musim ? ` · musim bulan ${H.musim.join(", ")}` : ""}${H.risiko ? ` · risiko ${H.risiko === "cemar" ? "pencemaran" : H.risiko}` : ""} · aktiviti: ${H.akt.map((a) => AKT_HARTA[a]?.nama).filter(Boolean).join(", ") || "—"}</div>
      <div class="baris"><button class="kecil" onclick="beliHarta('${H.id}','tunai')">Beli tunai</button>${H.harga >= 20000 ? `<button class="kecil kedua" onclick="beliHarta('${H.id}','pinjam')">Pinjaman (deposit ${RM(H.harga * 0.1)})</button>` : ""}</div></details>`).join("") : `<p class="kecil">Semua harta dalam kategori ini sudah anda miliki.</p>`}
    ${dimiliki ? `<p class="kecil">✅ ${dimiliki} harta dalam kategori ini sudah dimiliki: lihat <a href="#" onclick="SUBTAB.harta='saya';SUBTAB._hs='${SUBTAB._hk}';render();return false">📦 Harta Saya</a>.</p>` : ""}</section>`;
};
