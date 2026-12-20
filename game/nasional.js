// ============================================================
// PILIHAN RAYA SELURUH MALAYSIA
// - PRU16: Parlimen dan SEMUA DUN dibubarkan serentak pada Okt 2027 (PRU + PRN serentak, ikut jadual dunia sebenar).
// - Selepas itu setiap kerajaan (Persekutuan / negeri) memutuskan sendiri bila mahu bubar,
//   dengan syarat penggal sudah sekurang-kurangnya 3 tahun (bubar automatik apabila cukup 5 tahun).
// - Keputusan setiap 222 kerusi Parlimen dan 600 kerusi DUN disimulasi ikut keputusan lepas,
//   sentimen nasional dan kempen pemain; kerajaan dibentuk ikut bilangan kerusi.
// - Semua pemain boleh turun ke mana-mana DM seluruh Malaysia; jawatan tinggi menarik lebih ramai orang.
// ============================================================
const GAB_UTAMA = ["PH", "BN", "PN", "GPS", "GRS", "WARISAN"];
const WARNA_GAB = { PH: "#d7262e", BN: "#1b2f8f", PN: "#0b8a6f", GPS: "#f28c18", GRS: "#2e9bd6", WARISAN: "#7fd3f5", LAIN: "#9a9a9a", BEBAS: "#9a9a9a" };
// Rakan pilihan untuk membentuk kerajaan, ikut keutamaan
const KAWAN_GAB = { PH: ["BN", "GPS", "GRS", "WARISAN"], BN: ["PH", "GPS", "GRS", "PN"], PN: ["GPS", "GRS", "BN", "WARISAN"], GPS: ["PN", "BN", "PH", "GRS"], GRS: ["PH", "BN", "PN", "GPS"], WARISAN: ["PH", "BN", "GRS"] };
const PENGGAL_MIN = 156, PENGGAL_MAX = 260, TEMPOH_KEMPEN = 8;
// PRU16 + semua PRN serentak (2027): Parlimen dan semua DUN bubar 4 Okt 2027 (minggu 39), mengundi 29 Nov 2027 (minggu 47),
// sebelum tarikh bubar automatik Parlimen ke-15 (19 Dis 2027).
const MINGGU_BUBAR_PRU16 = 39, MINGGU_PRU16 = MINGGU_BUBAR_PRU16 + TEMPOH_KEMPEN;
const NEGERI_TANPA_DUN = ["kuala-lumpur", "putrajaya", "labuan"];
// Aktiviti di kawasan lain (kos termasuk perjalanan). Semua pemain boleh turun ke mana-mana DM di seluruh Malaysia.
const AKSI_LUAR = [
  { id: "ceramah", ikon: "🎤", nama: "Ceramah", kos: 3000, kuasa: 1.6, skill: "pidato", k: 0.12 },
  { id: "ziarah", ikon: "🤝", nama: "Ziarah rumah ke rumah", kos: 1200, kuasa: 0.9, skill: "rangkaian", k: 0.06 },
  { id: "gotong", ikon: "🧹", nama: "Gotong-royong", kos: 2500, kuasa: 1.2, skill: "kepimpinan", k: 0.06 },
  { id: "bantuan", ikon: "🛒", nama: "Agih barangan dapur", kos: 5000, kuasa: 2.0, skill: "kebajikan", k: 0.08 },
  { id: "belia", ikon: "⚽", nama: "Program belia & sukan", kos: 3500, kuasa: 1.4, skill: "belia", k: 0.08 },
  { id: "media", ikon: "📱", nama: "Iklan media sosial setempat", kos: 2000, kuasa: 1.0, skill: "media", k: 0.08 },
];
const KOS_LUAR = Object.fromEntries(AKSI_LUAR.map((a) => [a.id, a.kos]));
const DISKAUN_JELAJAH = 0.01; // program serentak Jelajah (negara/negeri/parlimen/DUN): bayar 1% sahaja, diskaun 99%
const kosJelajah = (kos, n) => Math.max(100, Math.round((kos * n * DISKAUN_JELAJAH) / 100) * 100);
// Pemimpin berjawatan tinggi menarik lebih ramai orang (kesan lebih besar), tetapi semua boleh turun
const tarikanJawatan = () => ({ nasional: 1.3, negeri: 1.15 })[skopKempen()] || 1;

// ---------- Data kerusi ----------
let _KERUSI = null;
function semuaKerusi() {
  if (_KERUSI) return _KERUSI;
  const P = [], D = [];
  MALAYSIA.forEach((n) => n.parlimen.forEach((p) => {
    P.push({ key: `P|${n.id}|${p.kod}`, jenis: "parlimen", nid: n.id, nnama: n.nama, pkod: p.kod, pnama: p.nama, dkod: null, kaum: kaumNorm(p.kaum), undi: p.pru?.undi, pemilih: p.pemilih || 50000, label: `${p.kod} ${p.nama}` });
    (p.dun || []).forEach((d) => D.push({ key: `D|${n.id}|${p.kod}|${d.kod}`, jenis: "dun", nid: n.id, nnama: n.nama, pkod: p.kod, pnama: p.nama, dkod: d.kod, dnama: d.nama, kaum: kaumNorm(d.kaum), undi: d.prn?.undi, pemilih: d.pemilih || 20000, label: `${d.kod} ${d.nama}` }));
  }));
  return (_KERUSI = { P, D, byKey: Object.fromEntries([...P, ...D].map((k) => [k.key, k])) });
}
const kunciKerusiSaya = () => (S.kerusi.dkod ? `D|${S.kerusi.nid}|${S.kerusi.pkod}|${S.kerusi.dkod}` : `P|${S.kerusi.nid}|${S.kerusi.pkod}`);
const kunciParlimenSaya = () => `P|${S.kerusi.nid}|${S.kerusi.pkod}`;

// ---------- Keadaan nasional ----------
function nasional() {
  if (S.nas) return S.nas;
  const t = S.prn > S.minggu ? S.prn : S.minggu + 30;
  const J = (kerajaan) => ({ kerajaan: [...kerajaan], mula: t - PENGGAL_MAX, tarikh: S.minggu >= t - TEMPOH_KEMPEN ? t : null });
  S.nas = { mulaAwal: t - PENGGAL_MAX, pusat: J(KERAJAAN_PUSAT), negeri: {}, swing: {}, luar: {}, luarK: {}, kerusi: {}, hasil: {}, versi: 0, rekod: [] };
  MALAYSIA.forEach((n) => { if (!NEGERI_TANPA_DUN.includes(n.id)) S.nas.negeri[n.id] = J(NEGERI_INFO[n.id].kerajaan); });
  if (jenisKerusi() === "dun") S.nas.negeri[S.kerusi.nid].kerajaan = [...S.kerajaan]; else S.nas.pusat.kerajaan = [...S.kerajaan];
  return S.nas;
}
function juris(id) { const N = nasional(); return id === "pusat" ? N.pusat : N.negeri[id]; }
const idJurisSaya = () => (jenisKerusi() === "dun" ? S.kerusi.nid : "pusat");
const namaJuris = (id) => (id === "pusat" ? "Parlimen (PRU)" : `DUN ${cariNegeri(id)?.nama || id} (PRN)`);
function kerajaanPusat() { return nasional().pusat.kerajaan; }
function kerajaanNegeriDi(nid) { return juris(nid)?.kerajaan || kerajaanPusat(); }
// Tarikh pilihan raya pemain: tarikh pembubaran, atau jangkaan (tamat penggal 5 tahun)
function segerakPRN() {
  if (S.prk) return;
  const J = juris(idJurisSaya());
  S.prn = J.tarikh ?? J.mula + PENGGAL_MAX;
}
const sudahBubar = (id = idJurisSaya()) => juris(id).tarikh != null;
function umurPenggal(id) { return S.minggu - juris(id).mula; }
function dikawalPemain(id) {
  if (id === "pusat") return kabinet() === "pm";
  return !!S.mb && S.kerusi.nid === id;
}

// ---------- Ramalan undi setiap kerusi ----------
function pengundiBlok(u, g) { return u[g] != null ? g : RAKAN[g] && u[RAKAN[g]] != null ? RAKAN[g] : g; }
function ramalUndi(k, tanpaLuar) {
  const N = nasional();
  const asal = N.hasil[k.key] || k.undi;
  const u = {};
  if (asal && Object.keys(asal).length) Object.entries(asal).forEach(([g, v]) => (u[g] = v));
  else ["PH", "BN", "PN"].forEach((g) => (u[g] = model(g, k.kaum)));
  Object.keys(u).forEach((g) => (u[g] = Math.max(0.5, u[g] + (N.swing[g] || 0))));
  pindahUndi(u, k.kaum, k.key);
  const g = gab();
  if (g !== "BEBAS") {
    const b = pengundiBlok(u, g);
    if (u[b] == null) u[b] = model(g, k.kaum) * 0.4; // tidak bertanding kali lepas: kurang kuat
    if (!tanpaLuar && N.luarK[k.key]) u[b] = (u[b] || 0) + N.luarK[k.key];
    // Kerusi sendiri: guna sokongan sebenar pemain
    if (k.key === kunciKerusiSaya()) u[b] = sokPurata();
    else if (jenisKerusi() === "dun" && k.key === kunciParlimenSaya()) {
      const sp = cariKerusi(S.kerusi.nid, S.kerusi.pkod).p.pemilih || 1;
      u[b] = (u[b] || 0) + bonusRumah() * Math.min(1, (S.kerusi.pemilih || 0) / sp);
    }
  }
  const tot = Object.values(u).reduce((a, b) => a + b, 0) || 1;
  Object.keys(u).forEach((x) => (u[x] = (u[x] / tot) * 100));
  return u;
}
function bonusRumah() { let t = 0, p = 0; DM.forEach((d, i) => { t += d.pemilih * (S.bonus[i] || 0); p += d.pemilih; }); return p ? t / p : 0; }
function ramalKerusi(senarai) {
  const kiraan = {}, menang = {};
  senarai.forEach((k) => { const g = pemenangKerusi(ramalUndi(k)); menang[k.key] = g; kiraan[g] = (kiraan[g] || 0) + 1; });
  return { kiraan, menang, jumlah: senarai.length };
}
function bentukKerajaan(kiraan, jumlah) {
  const perlu = Math.floor(jumlah / 2) + 1;
  const urut = Object.entries(kiraan).filter(([g]) => g !== "LAIN" && g !== "BEBAS").sort((a, b) => b[1] - a[1]);
  if (!urut.length) return [];
  const k = [urut[0][0]]; let n = urut[0][1];
  for (const p of KAWAN_GAB[urut[0][0]] || []) { if (n >= perlu) break; if (kiraan[p]) { k.push(p); n += kiraan[p]; } }
  for (const [p, v] of urut) { if (n >= perlu) break; if (!k.includes(p)) { k.push(p); n += v; } }
  return k;
}
const senaraiJuris = (id) => (id === "pusat" ? semuaKerusi().P : semuaKerusi().D.filter((k) => k.nid === id));
// Kerusi yang sedang dipegang (keputusan terkini, bukan ramalan)
function kerusiSemasa(senarai) {
  const N = nasional(), kiraan = {}, menang = {};
  senarai.forEach((k) => { const g = N.kerusi[k.key] || pemenangKerusi(k.undi) || "LAIN"; menang[k.key] = g; kiraan[g] = (kiraan[g] || 0) + 1; });
  return { kiraan, menang, jumlah: senarai.length };
}
// Gabungan yang memenangi majoriti mudah mesti membentuk kerajaan
function semakKerajaan(senyap) {
  const N = nasional();
  ["pusat", ...Object.keys(N.negeri)].forEach((id) => {
    if (N.runding?.[id]) return;
    const J = juris(id), r = kerusiSemasa(senaraiJuris(id)), perlu = Math.floor(r.jumlah / 2) + 1;
    const maj = Object.entries(r.kiraan).find(([g, v]) => v >= perlu && g !== "LAIN" && g !== "BEBAS");
    if (maj && J.kerajaan[0] !== maj[0]) {
      J.kerajaan = bentukKerajaan(r.kiraan, r.jumlah);
      if (!senyap) log(`🏛️ ${maj[0]} memegang ${maj[1]}/${r.jumlah} kerusi ${id === "pusat" ? "Dewan Rakyat" : "DUN " + cariNegeri(id).nama}: kerajaan kini ${J.kerajaan.join(" + ")}.`, "penting");
    }
  });
  const J = juris(idJurisSaya());
  if (J && !N.runding?.[idJurisSaya()] && J.kerajaan.join() !== S.kerajaan.join()) S.kerajaan = [...J.kerajaan];
  Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]);
}

// ---------- Pilihan raya ----------
// keputusanSaya: { key, menang } bagi kerusi pemain (keputusan sebenar malam pengiraan)
function jalankanPilihanRaya(id, keputusanSaya) {
  const N = nasional(), senarai = senaraiJuris(id), kiraan = {};
  senarai.forEach((k) => {
    const u = ramalUndi(k);
    Object.keys(u).forEach((g) => (u[g] = Math.max(0.3, u[g] + rnd(-3.5, 3.5))));
    const tot = Object.values(u).reduce((a, b) => a + b, 0);
    Object.keys(u).forEach((g) => (u[g] = +((u[g] / tot) * 100).toFixed(1)));
    let w = pemenangKerusi(u);
    if (keputusanSaya && k.key === keputusanSaya.key) w = keputusanSaya.menang;
    N.hasil[k.key] = u; N.kerusi[k.key] = w; (N.hasilM ??= {})[k.key] = S.minggu; kiraan[w] = (kiraan[w] || 0) + 1;
    delete N.luarK[k.key];
  });
  const J = juris(id); J.mula = S.minggu; J.tarikh = null;
  N.versi++;
  if (id === "pusat") Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]); else delete _cacheDewan["n_" + id];
  const rek = { w: S.minggu, id, kiraan, jumlah: senarai.length, kerajaan: [], langkah: [] };
  N.rekod.unshift(rek); N.rekod = N.rekod.slice(0, 40);
  mulaRunding(id, rek);
  return rek;
}

// ---------- Rundingan pembentukan kerajaan ----------
// Gabungan paling banyak kerusi diberi peluang pertama. Jika belum majoriti, ia memilih gabungan lain untuk diajak bergabung
// (setiap jemputan boleh diterima atau ditolak). Jika gagal, giliran berpindah kepada gabungan kedua terbesar, dan seterusnya.
const SERASI = {
  "PH|BN": 0.75, "PH|GPS": 0.6, "PH|GRS": 0.65, "PH|WARISAN": 0.7, "PH|PN": 0.04, "PH|LAIN": 0.5,
  "PN|BN": 0.45, "PN|GPS": 0.5, "PN|GRS": 0.4, "PN|WARISAN": 0.15, "PN|LAIN": 0.45,
  "BN|GPS": 0.75, "BN|GRS": 0.7, "BN|WARISAN": 0.4, "BN|LAIN": 0.5,
  "GPS|GRS": 0.6, "GPS|WARISAN": 0.3, "GPS|LAIN": 0.5, "GRS|WARISAN": 0.3, "GRS|LAIN": 0.55, "WARISAN|LAIN": 0.5,
};
const serasi = (a, b) => SERASI[a + "|" + b] ?? SERASI[b + "|" + a] ?? 0.3;
const MAKS_GILIRAN = 3;
// Pemain membuat keputusan rundingan bagi gabungannya: Presiden parti / Pengerusi gabungan (Pusat), atau Ketua / Pengerusi negeri (DUN negeri sendiri)
function pemainRunding(id) {
  if (gab() === "BEBAS") return false;
  if (id === "pusat") return !!(S.presiden || S.gabKerusi?.pusat?.pemain);
  return id === S.kerusi.nid && !!(S.presiden || ketuaNegeri() || S.gabKerusi?.negeri?.pemain);
}
function peluangTerima(id, F, c, R) {
  const perlu = Math.floor(R.jumlah / 2) + 1, ada = kerusiGabung(R), penting = ada + (R.kiraan[c] || 0) >= perlu ? 0.1 : 0;
  const sr = serasi(F, c);
  let p = 0.05 + sr * 0.85 + penting * Math.min(1, sr * 2); // musuh tradisi (cth. PH–PN) jarang bersetuju
  if (F === gab() && pemainRunding(id)) p += 0.02 * (lvl("rundingan") - 1) + 0.01 * (lvl("rangkaian") - 1);
  return clamp(p, 0.03, 0.95);
}
const kerusiGabung = (R) => R.gabung.reduce((a, g) => a + (R.kiraan[g] || 0), 0);
function calonRakan(R) {
  return Object.keys(R.kiraan).filter((g) => g !== "BEBAS" && !R.gabung.includes(g) && !R.tolak.includes(g) && R.kiraan[g] > 0)
    .sort((a, b) => serasi(R.gabung[0], b) - serasi(R.gabung[0], a) || R.kiraan[b] - R.kiraan[a]);
}
function mulaRunding(id, rek) {
  const N = nasional(), J = juris(id);
  const urut = Object.entries(rek.kiraan).filter(([g]) => g !== "LAIN" && g !== "BEBAS").sort((a, b) => b[1] - a[1]).map(([g]) => g);
  if (!urut.length) { J.kerajaan = []; return; }
  (N.runding ??= {})[id] = { kiraan: rek.kiraan, jumlah: rek.jumlah, urut, f: 0, gabung: [urut[0]], tolak: [], jemput: null, tamat: S.minggu + 2, auto: false, rekW: rek.w, terbaik: [urut[0]] };
  J.kerajaan = [];
  if (id === idJurisSaya()) S.kerajaan = [];
  langkahRunding(id);
}
function nota(id, t) { const R = nasional().runding?.[id]; const rek = nasional().rekod.find((x) => x.id === id && x.w === R?.rekW); if (rek) rek.langkah.push(t); }
function langkahRunding(id) {
  const N = nasional(), R = N.runding?.[id]; if (!R) return;
  const perlu = Math.floor(R.jumlah / 2) + 1;
  for (let guard = 0; guard < 40; guard++) {
    const F = R.urut[R.f];
    if (kerusiGabung(R) >= perlu) return selesaiRunding(id, R.gabung, false);
    if (R.jemput) return; // menunggu jawapan pemain
    if (!R.auto && F === gab() && pemainRunding(id)) return; // giliran pemain memilih rakan
    const c = calonRakan(R)[0];
    if (!c) { pindahGiliran(id); if (!N.runding?.[id]) return; continue; }
    if (!R.auto && c === gab() && pemainRunding(id)) { R.jemput = F; return; }
    const p = peluangTerima(id, F, c, R);
    if (Math.random() < p) { R.gabung.push(c); nota(id, `✅ ${c} menerima pelawaan ${F}`); }
    else { R.tolak.push(c); nota(id, `❌ ${c} menolak pelawaan ${F}`); }
  }
}
function pindahGiliran(id) {
  const N = nasional(), R = N.runding[id], F = R.urut[R.f];
  if (kerusiGabung(R) > R.terbaik.reduce((a, g) => a + (R.kiraan[g] || 0), 0)) R.terbaik = [...R.gabung];
  nota(id, `⛔ ${F} gagal mendapat majoriti (${kerusiGabung(R)} kerusi)`);
  R.f++;
  if (R.f >= Math.min(MAKS_GILIRAN, R.urut.length)) return selesaiRunding(id, R.terbaik, true);
  R.gabung = [R.urut[R.f]]; R.tolak = []; R.jemput = null;
  nota(id, `🔁 Giliran ${R.urut[R.f]} membentuk kerajaan`);
}
function selesaiRunding(id, gabs, minoriti) {
  const N = nasional(), R = N.runding[id], J = juris(id), saya = id === idJurisSaya();
  J.kerajaan = [...gabs];
  const rek = N.rekod.find((x) => x.id === id && x.w === R.rekW); if (rek) { rek.kerajaan = [...gabs]; rek.minoriti = minoriti; }
  delete N.runding[id];
  Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]);
  const n = gabs.reduce((a, g) => a + (R.kiraan[g] || 0), 0);
  const teks = `🏛️ ${namaJuris(id).replace(/ \((PRU|PRN)\)/, "")}: kerajaan ${minoriti ? "minoriti " : ""}dibentuk oleh ${gabs.join(" + ")} (${n}/${R.jumlah} kerusi).`;
  if (saya) {
    const lama = S.kerajaan.join();
    S.kerajaan = [...gabs];
    if (!_dalamPilihanRaya) { log(teks, "penting"); if (lama !== S.kerajaan.join()) kesanKerajaanBaru(); }
  } else if (!_dalamPilihanRaya) log(teks, "penting");
}
let _dalamPilihanRaya = false;
// Selepas kerajaan terbentuk (lewat, melalui rundingan): kemas kini peruntukan / Exco / kabinet pemain
function kesanKerajaanBaru() {
  if (!S.adun) return;
  S.peruntukan = Math.max(S.peruntukan, peruntukanWakil());
  if (!kerajaanNegeri()) return;
  if (jenisKerusi() === "dun") {
    const peluang = clamp(20 + S.pengaruh * 0.4 + lvl("rangkaian") * 3 + (S.presiden || ketuaNegeri() ? 15 : 0), 5, 90);
    if (!S.exco && Math.random() * 100 < peluang) {
      const pool = PORTFOLIO_NEGERI.filter((p) => !["Kewangan", "Tanah", "Pelaburan"].includes(p));
      S.exco = []; while (S.exco.length < 3) { const p = pick(pool); if (!S.exco.includes(p)) S.exco.push(p); }
      S.danaNegeri = danaPortfolio();
      modal("🎖️ Lantikan Exco", `<p>Kerajaan baharu dibentuk dan ${gelaranKetua()} melantik anda sebagai <b>EXCO</b>: <b>${S.exco.join(", ")}</b>.</p>`);
    }
  } else setTimeout(() => { if (!tawaranKabinet("Pembentukan kabinet baharu")) { log("🏛️ Kabinet baharu diumumkan. Anda tidak tersenarai."); render(); } }, 800);
}
// ---- Tindakan pemain ----
function jemputGab(id, c) {
  const R = nasional().runding?.[id]; if (!R || R.urut[R.f] !== gab() || !pemainRunding(id)) return;
  const kos = id === "pusat" ? 20000 : 8000;
  if (!bayar(kos, "sendiri")) return render();
  xp("rundingan", 12); xp("rangkaian", 6);
  const p = peluangTerima(id, gab(), c, R);
  if (Math.random() < p) { R.gabung.push(c); nota(id, `✅ ${c} menerima pelawaan ${gab()}`); toast(`${c} bersetuju bergabung!`); log(`🤝 ${c} bersetuju menyertai kerajaan pimpinan ${gab()}.`, "baik"); }
  else { R.tolak.push(c); nota(id, `❌ ${c} menolak pelawaan ${gab()}`); toast(`${c} menolak pelawaan.`); log(`❌ ${c} menolak pelawaan ${gab()} untuk membentuk kerajaan.`, "buruk"); }
  langkahRunding(id); simpan(); render();
}
function serahGiliran(id) {
  const R = nasional().runding?.[id]; if (!R || R.urut[R.f] !== gab()) return;
  log(`🏳️ ${gab()} menyerahkan giliran membentuk kerajaan.`);
  pindahGiliran(id); langkahRunding(id); simpan(); render();
}
function jawabJemputan(id, terima) {
  const R = nasional().runding?.[id]; if (!R?.jemput) return;
  const F = R.jemput; R.jemput = null;
  if (terima) { R.gabung.push(gab()); nota(id, `✅ ${gab()} menerima pelawaan ${F}`); log(`🤝 ${gab()} bersetuju menyertai kerajaan pimpinan ${F}.`, "baik"); }
  else { R.tolak.push(gab()); nota(id, `❌ ${gab()} menolak pelawaan ${F}`); log(`🙅 ${gab()} menolak pelawaan ${F}.`); }
  langkahRunding(id); simpan(); render();
}
// Mingguan: rundingan yang tidak dilayan pemain diteruskan secara automatik
function rundinganMingguan() {
  const N = nasional();
  Object.keys(N.runding || {}).forEach((id) => { const R = N.runding[id]; if (S.minggu >= R.tamat) { R.auto = true; R.jemput = null; langkahRunding(id); } });
}
function adaRundingSaya() { const N = nasional(); return Object.keys(N.runding || {}).filter((id) => { const R = N.runding[id]; return R.jemput || (R.urut[R.f] === gab() && pemainRunding(id) && !R.auto); }); }
function kadRunding() {
  const N = nasional(), ids = Object.keys(N.runding || {});
  if (!ids.length) return "";
  return ids.map((id) => {
    const R = N.runding[id], F = R.urut[R.f], perlu = Math.floor(R.jumlah / 2) + 1, ada = kerusiGabung(R);
    let h = `<section class="kad runding"><h3>🤝 Rundingan Pembentukan Kerajaan · ${esc(namaJuris(id))}</h3>
      ${ringkasKiraan(R.kiraan, R.jumlah)}
      <p>Giliran: <b style="color:${WARNA_GAB[F]}">${F}</b> (gabungan ke-${R.f + 1} terbesar) · gabungan semasa <b>${R.gabung.join(" + ")}</b> = <b>${ada}</b> / perlu <b>${perlu}</b></p>
      <div class="bar-undi">${R.gabung.map((g) => `<span style="width:${((R.kiraan[g] || 0) / R.jumlah) * 100}%;background:${WARNA_GAB[g] || "#999"}"></span>`).join("")}<span style="width:0.5%;background:#000;margin-left:${Math.max(0, (perlu - ada) / R.jumlah * 100 - 0.5)}%"></span></div>
      <p class="kecil">Tempoh rundingan sehingga ${tarikh(R.tamat).teks}; selepas itu keputusan dibuat tanpa anda.${R.tolak.length ? ` Menolak: ${R.tolak.join(", ")}.` : ""}</p>`;
    if (R.jemput) h += `<div class="info-kerusi"><b>📩 ${R.jemput}</b> mengajak <b>${gab()}</b> (${R.kiraan[gab()] || 0} kerusi) menyertai kerajaan.<div class="baris"><button onclick="jawabJemputan('${id}',true)">Terima & sertai kerajaan</button><button class="kedua" onclick="jawabJemputan('${id}',false)">Tolak, kekal pembangkang</button></div></div>`;
    else if (F === gab() && pemainRunding(id) && !R.auto) {
      const kos = id === "pusat" ? 20000 : 8000;
      h += `<p class="kecil">Anda mengetuai rundingan ${gab()}. Pilih gabungan untuk diajak bergabung (kos rundingan ${RM(kos)} setiap pelawaan). Peluang bergantung pada keserasian gabungan, kepentingan kerusi mereka dan kemahiran Rundingan anda.</p>`;
      h += calonRakan(R).map((c) => `<div class="baris-s"><span>${petak(c, c)} <b>${c}</b> · ${R.kiraan[c]} kerusi${ada + R.kiraan[c] >= perlu ? " · <span class='hijau'>cukup majoriti</span>" : ""}</span><button class="kecil" onclick="jemputGab('${id}','${c}')">Ajak (~${Math.round(peluangTerima(id, gab(), c, R) * 100)}%)</button></div>`).join("") || `<p class="kecil">Tiada lagi gabungan untuk diajak.</p>`;
      h += `<div class="baris"><button class="kedua" onclick="serahGiliran('${id}')">🏳️ Serah giliran kepada gabungan seterusnya</button></div>`;
    } else h += `<p class="kecil">${F} sedang berunding dengan gabungan lain.</p>`;
    return h + `</section>`;
  }).join("");
}
function teksKeputusan(r) {
  const k = Object.entries(r.kiraan).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<b style="color:${WARNA_GAB[g] || "#555"}">${g} ${n}</b>`).join(" · ");
  const proses = r.langkah?.length ? `<br><span class="kecil">${r.langkah.map(esc).join(" · ")}</span>` : "";
  return `<p>🗳️ <b>${esc(namaJuris(r.id))}</b> (${r.jumlah} kerusi, majoriti ${Math.floor(r.jumlah / 2) + 1}): ${k}<br>➡️ Kerajaan: <b>${r.kerajaan.join(" + ") || (nasional().runding?.[r.id] ? "🤝 rundingan sedang berlangsung" : "tergantung")}</b>${r.minoriti ? " (minoriti)" : ""}${proses}</p>`;
}
let _keputusanLain = [];
// Dipanggil setiap minggu sebelum semakan PRN pemain
function pilihanRayaMingguan() {
  const N = nasional();
  // Sentimen nasional bergerak perlahan
  GAB_UTAMA.forEach((g) => (N.swing[g] = clamp((N.swing[g] || 0) * 0.985 + rnd(-0.22, 0.22), -10, 10)));
  // Kesan kempen luar susut perlahan
  for (const o of [N.luar, N.luarK]) Object.keys(o).forEach((k) => { o[k] *= 0.985; if (Math.abs(o[k]) < 0.05) delete o[k]; });
  semakPembubaran();
  _keputusanLain = [];
  ["pusat", ...Object.keys(N.negeri)].forEach((id) => {
    const J = juris(id);
    if (J.tarikh == null || J.tarikh !== S.minggu) return;
    if (id === idJurisSaya() && !S.prk) return; // pilihan raya pemain: malam pengiraan
    _dalamPilihanRaya = true; const r = jalankanPilihanRaya(id); _dalamPilihanRaya = false;
    _keputusanLain.push(r);
    log(`🗳️ Keputusan ${namaJuris(id)}: ${r.kerajaan.length ? "kerajaan dibentuk oleh " + r.kerajaan.join(" + ") : "rundingan pembentukan kerajaan bermula"}.`, "penting");
  });
  segerakPRN();
}
function tunjukKeputusanLain() {
  if (!_keputusanLain.length) return;
  if (!TETAPAN.keputusanLain && !adaRundingSaya().length) { _keputusanLain = []; return; }
  modal("📺 Keputusan Pilihan Raya", _keputusanLain.map(teksKeputusan).join("") + (adaRundingSaya().length ? `<p>🤝 <b>Anda perlu membuat keputusan rundingan pembentukan kerajaan</b> di menu Kerajaan.</p>` : ""));
  _keputusanLain = [];
}
function semakPembubaran() {
  const N = nasional();
  const bubar = (id, sebab) => {
    const J = juris(id); J.tarikh = S.minggu + TEMPOH_KEMPEN;
    log(`🏛️ ${id === "pusat" ? "Parlimen" : "DUN " + cariNegeri(id).nama} dibubarkan ${sebab}. Hari mengundi: ${tarikh(J.tarikh).teks}.`, "penting");
  };
  const ids = ["pusat", ...Object.keys(N.negeri)];
  let pusatBubar = false;
  ids.forEach((id) => {
    const J = juris(id); if (J.tarikh != null) return;
    const umur = umurPenggal(id);
    if (umur >= PENGGAL_MAX - TEMPOH_KEMPEN) { bubar(id, "kerana penggal tamat (5 tahun)"); if (id === "pusat") pusatBubar = true; return; }
    if (umur < PENGGAL_MIN || dikawalPemain(id)) return;
    if (N.mulaAwal != null && J.mula === N.mulaAwal) return; // penggal pertama: semua bubar serentak (PRU16 + PRN)
    const p = 0.008 + (umur - PENGGAL_MIN) * 0.0006;
    if (Math.random() < p) { bubar(id, "atas nasihat " + (id === "pusat" ? "Perdana Menteri" : "Menteri Besar / Ketua Menteri")); if (id === "pusat") pusatBubar = true; }
  });
  // Apabila Parlimen dibubar, negeri yang sudah 3 tahun boleh ikut serentak
  if (pusatBubar) Object.keys(N.negeri).forEach((id) => {
    const J = juris(id);
    if (J.tarikh == null && umurPenggal(id) >= PENGGAL_MIN && !dikawalPemain(id) && Math.random() < 0.5) { J.tarikh = N.pusat.tarikh; log(`🏛️ DUN ${cariNegeri(id).nama} dibubarkan serentak dengan Parlimen.`); }
  });
}
// PM / MB pemain membubarkan sendiri
function bubarSendiri(id) {
  if (!dikawalPemain(id)) return;
  if (umurPenggal(id) < PENGGAL_MIN) return toast(`Belum cukup 3 tahun. Boleh bubar selepas ${tarikh(juris(id).mula + PENGGAL_MIN).teks}.`);
  modal("Bubar " + (id === "pusat" ? "Parlimen" : "DUN") + "?", `<p>Pilihan raya akan diadakan dalam ${TEMPOH_KEMPEN + 1} minggu. Semua kerusi dipertandingkan semula.</p>`, [["Ya, bubar", () => {
    juris(id).tarikh = S.minggu + TEMPOH_KEMPEN + 1;
    if (id === "pusat") Object.keys(nasional().negeri).forEach((n) => { const J = juris(n); if (n === S.kerusi.nid && jenisKerusi() === "dun") return; if (J.tarikh == null && umurPenggal(n) >= PENGGAL_MIN && Math.random() < 0.5) J.tarikh = juris(id).tarikh; });
    log(`🏛️ Anda membubarkan ${id === "pusat" ? "Parlimen" : "DUN"}. Hari mengundi: ${tarikh(juris(id).tarikh).teks}.`, "penting");
    segerakPRN(); simpan(); render();
  }], ["Batal", null]]);
}
function kadPembubaran(id = idJurisSaya()) {
  const J = juris(id), umur = umurPenggal(id);
  let h = `<section class="kad"><h3>🗓️ Penggal ${id === "pusat" ? "Parlimen" : "DUN " + esc(S.kerusi.nnama)}</h3>
    <p class="kecil">Penggal bermula ${tarikh(Math.max(0, J.mula)).teks}. Kerajaan boleh membubarkan selepas <b>3 tahun</b> (${tarikh(J.mula + PENGGAL_MIN).teks}); bubar automatik apabila cukup 5 tahun (${tarikh(J.mula + PENGGAL_MAX - TEMPOH_KEMPEN).teks}).</p>
    <p>${J.tarikh != null ? `🏛️ <b>Sudah dibubarkan.</b> Hari mengundi: <b>${tarikh(J.tarikh).teks}</b>` : `Belum dibubarkan · umur penggal ${Math.max(0, umur)} minggu`}</p>`;
  if (dikawalPemain(id) && J.tarikh == null) h += `<button ${umur < PENGGAL_MIN ? "disabled" : ""} onclick="bubarSendiri('${id}')">🏛️ Bubar ${id === "pusat" ? "Parlimen" : "DUN"}${umur < PENGGAL_MIN ? ` (selepas ${PENGGAL_MIN - umur} minggu)` : ""}</button>`;
  return h + `</section>`;
}

// ---------- Skop kempen pemain ----------
function skopKempen() {
  if (S.presiden || S.pjPusat || S.lantik?.pusat || kabinet() || S.gabKerusi?.pusat?.pemain) return "nasional";
  if (ketuaNegeri() || S.pjNegeri || S.lantik?.negeri || S.mb || S.exco || S.gabKerusi?.negeri?.pemain) return "negeri";
  return "kawasan";
}
function bolehTurun() { return true; }

// ---------- DM kerusi lain ----------
function dmKerusi(k) {
  const data = DM_DATA[k.nid]; if (!data) return null;
  let senarai = data[k.pkod + "|" + (k.dkod || "-")];
  // Paparan Parlimen di negeri ber-DUN: gabung DM semua DUN dalam Parlimen itu
  if (!senarai && !k.dkod) senarai = Object.keys(data).filter((x) => x.startsWith(k.pkod + "|")).flatMap((x) => data[x]);
  if (!senarai?.length) return [];
  const w = senarai.map(([kod]) => 0.7 + hash(kod) * 0.6), tw = w.reduce((a, b) => a + b, 0) || 1;
  return senarai.map(([kod, nama, pusat], i) => {
    const v = {}; ["melayu", "cina", "india", "lain"].forEach((x) => (v[x] = k.kaum[x] * (0.55 + hash(kod + x) * 0.9)));
    const kaum = kaumNorm(v); Object.keys(kaum).forEach((x) => (kaum[x] = Math.round(kaum[x])));
    return { kod, nama, pusat, pemilih: Math.round(k.pemilih * w[i] / tw), kaum };
  });
}
const kunciDM = (k, d) => `${k.nid}|${k.pkod}|${k.dkod || "-"}|${d.kod}`;
// Cache ramalan tanpa kempen bagi satu kitaran paparan (dikosongkan selepas tugasan semasa)
let _cacheUT = null;
function ramalTanpaKempen(k) {
  if (!_cacheUT) { _cacheUT = new Map(); queueMicrotask(() => (_cacheUT = null)); }
  let u = _cacheUT.get(k.key); if (!u) { u = ramalUndi(k, true); _cacheUT.set(k.key, u); }
  return u;
}
function sokDMLuar(k, d, u) {
  const g = gab(); if (g === "BEBAS") return 5;
  // Selari dengan ramalan kerusi: guna ramalan penuh (termasuk kesan kempen), dan agihkan ikut DM
  // (DM yang lebih banyak dijelajah lebih tinggi daripada purata kerusi).
  // Asas: ramalan kerusi TANPA kesan kempen, dilaraskan ikut kaum DM. Kemudian tambah kempen DM ini sahaja.
  // (Dahulu purata kempen kerusi ditolak, menyebabkan DM nampak turun bila DM lain dikempen
  //  atau bila DM yang sama ditekan berulang kali selepas mencapai had.)
  const ut = ramalTanpaKempen(k), b = pengundiBlok(ut, g), asas = ut[b] || 0;
  const N = nasional(), luarDM = N.luar[kunciDM(k, d)] || 0;
  return clamp(asas + (model(g, d.kaum) - model(g, k.kaum)) * 0.8 + luarDM * (100 - asas) / 100, 2, 100);
}
// Kerusi jelajah: DUN dipilih, atau Parlimen jika tiada DUN
function kerusiJelajah() {
  const N = nasional(), j = (S.jelajah ??= { nid: S.kerusi.nid, pkod: S.kerusi.pkod, dkod: S.kerusi.dkod, dm: 0 });
  const K = semuaKerusi();
  const dk = j.skop === "parlimen" ? null : j.dkod;
  return K.byKey[dk ? `D|${j.nid}|${j.pkod}|${dk}` : `P|${j.nid}|${j.pkod}`];
}
// ---------- Skop jelajah: seluruh Malaysia / negeri / Parlimen / DUN ----------
const SKOP_JELAJAH = [["negara", "🇲🇾 Seluruh Malaysia"], ["negeri", "🏛️ Negeri"], ["parlimen", "Parlimen"], ["dun", "DUN"]];
function tukarSkop(id) {
  const j = S.jelajah, p = cariNegeri(j.nid).parlimen.find((x) => x.kod === j.pkod);
  if (id === "dun" && !p?.dun.length) return toast("Kawasan ini tiada DUN (Wilayah Persekutuan). Pilih Parlimen.");
  if (id === "dun" && !j.dkod) j.dkod = p.dun[0].kod;
  j.skop = id; j.dm = 0; render();
}
// Unit kerusi bagi skop luas: DUN (atau Parlimen bagi Wilayah tanpa DUN)
function negeriSkop(j) { return j.skop === "negara" ? MALAYSIA.map((n) => n.id) : [j.nid]; }
function unitSkop(j) {
  const K = semuaKerusi(), nids = negeriSkop(j);
  return nids.flatMap((nid) => (NEGERI_TANPA_DUN.includes(nid) ? K.P : K.D).filter((k) => k.nid === nid));
}
// Semua DM dalam skop (kawasan sendiri dikecualikan). null jika data DM belum dimuat.
function dmSkop(j) {
  const saya = kunciKerusiSaya(), out = [];
  for (const k of unitSkop(j)) {
    if (k.key === saya) continue;
    const d = dmKerusi(k); if (!d) return null;
    d.forEach((x) => out.push({ k, d: x }));
  }
  return out;
}
const kerusiMilikGab = (senarai) => senarai.filter((k) => { const u = ramalUndi(k); return pemenangKerusi(u) === pengundiBlok(u, gab()); }).length;
const kerusiSemasaGab = (senarai) => { const m = kerusiSemasa(senarai).menang; return senarai.filter((k) => m[k.key] === gab()).length; };
// Kesan satu aktiviti pada satu DM luar (dan kerusi DUN / Parlimen yang mengandunginya)
function terapLuar(k, d, v) {
  const N = nasional(), kd = kunciDM(k, d);
  const lama = N.luar[kd] || 0; N.luar[kd] = clamp(lama + v, -60, 60);
  v = N.luar[kd] - lama; // hanya kesan yang benar-benar masuk (DM yang sudah mencapai had tidak menambah ramalan kerusi)
  if (!v) return 0;
  N.luarK[k.key] = (N.luarK[k.key] || 0) + v * (d.pemilih / (k.pemilih || 1));
  if (k.dkod) { const pk = `P|${k.nid}|${k.pkod}`, pp = semuaKerusi().byKey[pk]; N.luarK[pk] = (N.luarK[pk] || 0) + v * d.pemilih / (pp?.pemilih || k.pemilih * 4); }
  return v;
}
// Program serentak bagi skop semasa (seluruh Malaysia / negeri / Parlimen / DUN)
function kempenSkop(jenis) {
  const j = S.jelajah, A = AKSI_LUAR.find((x) => x.id === jenis), src = $("#src-luar").value;
  let senarai, label, kunci, ukur;
  if (j.skop === "negara" || j.skop === "negeri") {
    senarai = dmSkop(j); kunci = j.skop === "negara" ? "negara" : "n|" + j.nid;
    label = j.skop === "negara" ? "seluruh Malaysia" : "Negeri " + cariNegeri(j.nid).nama;
    const K = semuaKerusi(), nids = negeriSkop(j), P = K.P.filter((k) => nids.includes(k.nid)), D = K.D.filter((k) => nids.includes(k.nid));
    ukur = () => `Parlimen ${kerusiMilikGab(P)}/${P.length}${D.length ? `, DUN ${kerusiMilikGab(D)}/${D.length}` : ""}`;
  } else {
    const k = kerusiJelajah();
    if (k.key === kunciKerusiSaya()) return toast("Ini kawasan anda sendiri: guna menu Kawasan → Kawasan Saya.");
    senarai = (dmKerusi(k) || []).map((d) => ({ k, d })); kunci = k.key; label = `${k.label} (${k.nnama})`;
    ukur = () => `${(ramalUndi(k)[pengundiBlok(ramalUndi(k), gab())] || 0).toFixed(1)}%`;
  }
  if (!senarai?.length) return toast("Data DM belum dimuat.");
  const kos = kosJelajah(A.kos, senarai.length);
  if (!bayar(kos, src)) return render();
  const c = kali("luarS" + jenis + kunci) * (1 - 0.06 * (lvl("stamina") - 1));
  const v = (A.kuasa * naik(A.skill, A.k) * naik("stamina", 0.03) * tarikanJawatan()) / (1 + c);
  const sebelum = ukur();
  senarai.forEach(({ k, d }) => terapLuar(k, d, v));
  S.pengaruh = clamp(S.pengaruh + Math.min(6, 0.08 * senarai.length), 0, 100);
  xp(A.skill, Math.min(40, 4 + senarai.length * 0.05)); xp("stamina", 3); xp("rangkaian", 3);
  log(`${A.ikon} ${A.nama} serentak di ${senarai.length.toLocaleString()} DM ${label} untuk ${gab()} (${RM(kos)}): ramalan ${sebelum} → ${ukur()}.`, "baik");
  simpan(); render();
}
function vJelajahLuas(j) {
  const nids = negeriSkop(j);
  const belum = nids.filter((nid) => !DM_DATA[nid]);
  if (belum.length) {
    Promise.all(belum.map((nid) => muatDM(nid).catch(() => null))).then(render);
    return `<section class="kad"><p class="kecil">⏳ Memuat data DM ${belum.length} negeri…</p></section>`;
  }
  const K = semuaKerusi(), P = K.P.filter((k) => nids.includes(k.nid)), D = K.D.filter((k) => nids.includes(k.nid));
  const rp = ramalKerusi(P), rd = D.length ? ramalKerusi(D) : null, g = gab();
  const sp = kerusiSemasa(P), sd = D.length ? kerusiSemasa(D) : null;
  const tajuk = j.skop === "negara" ? "🇲🇾 Seluruh Malaysia" : `🏛️ Negeri ${esc(cariNegeri(j.nid).nama)}`;
  let h = `<section class="kad"><h2>${tajuk}</h2>
    <h3>🏛️ Kerusi semasa Parlimen · ${P.length} kerusi</h3>${ringkasKiraan(sp.kiraan, sp.jumlah)}
    ${sd ? `<h3>🏛️ Kerusi semasa DUN · ${D.length} kerusi</h3>${ringkasKiraan(sd.kiraan, sd.jumlah)}` : ""}
    <p class="kecil">Kerusi yang dimenangi pada pilihan raya terkini. ${g} kini memegang <b>${kerusiSemasaGab(P)}</b> kerusi Parlimen${sd ? ` dan <b>${kerusiSemasaGab(D)}</b> DUN` : ""}.</p>
    <h3>🔮 Ramalan Parlimen jika PRU hari ini</h3>${ringkasKiraan(rp.kiraan, rp.jumlah)}
    ${rd ? `<h3>🔮 Ramalan DUN jika PRN hari ini</h3>${ringkasKiraan(rd.kiraan, rd.jumlah)}` : ""}
    <p class="kecil">${j.skop === "negara" ? `Kerajaan Persekutuan: <b>${kerajaanPusat().join(" + ")}</b>` : NEGERI_TANPA_DUN.includes(j.nid) ? "Wilayah Persekutuan" : `Kerajaan Negeri: <b>${juris(j.nid).kerajaan.join(" + ")}</b>`} · ${g} dijangka menang <b>${kerusiMilikGab(P)}</b> kerusi Parlimen${rd ? ` dan <b>${kerusiMilikGab(D)}</b> DUN` : ""}.</p></section>`;
  // Kerusi paling sengit untuk gabungan pemain
  const unit = unitSkop(j).map((k) => { const u = ramalUndi(k), b = pengundiBlok(u, g), saya = u[b] || 0, lawan = Math.max(0, ...Object.entries(u).filter(([x]) => x !== b).map(([, v]) => v)); return { k, saya, lawan, beza: saya - lawan, sy: kerusiSemasa([k]).menang[k.key] }; });
  const sengit = unit.filter((x) => x.k.key !== kunciKerusiSaya()).sort((a, b) => Math.abs(a.beza) - Math.abs(b.beza)).slice(0, 10);
  h += `<section class="kad"><h3>🎯 Kerusi paling sengit untuk ${g}</h3><p class="kecil">Tekan untuk jelajah kerusi itu.</p>${sengit.map((x) => `<div class="baris-s" style="cursor:pointer" onclick="S.jelajah={nid:'${x.k.nid}',pkod:'${x.k.pkod}',dkod:${x.k.dkod ? `'${x.k.dkod}'` : "null"},dm:0,skop:'${x.k.dkod ? "dun" : "parlimen"}'};render()"><span>${esc(x.k.label)} <span class="kecil">${esc(x.k.nnama)} · penyandang <b style="color:${WARNA_GAB[x.sy] || "#555"}">${x.sy}</b></span></span><b class="${x.beza >= 0 ? "hijau" : "merah"}">${x.beza >= 0 ? "+" : ""}${x.beza.toFixed(1)}%</b></div>`).join("")}</section>`;
  // Program serentak
  const dms = dmSkop(j) || [], tot = dms.reduce((a, x) => a + x.d.pemilih, 0) || 1;
  const cacheU = new Map(), purata = dms.reduce((a, { k, d }) => { if (!cacheU.has(k.key)) cacheU.set(k.key, ramalUndi(k)); return a + sokDMLuar(k, d, cacheU.get(k.key)) * d.pemilih; }, 0) / tot;
  h += `<section class="kad"><h3>🌐 Program serentak · ${dms.length.toLocaleString()} DM</h3>
    <div class="dm-b">${bar(purata, purata >= 50 ? "#1a9c5b" : "#d9534f")}<b class="${purata >= 50 ? "hijau" : "merah"}">${purata.toFixed(1)}%</b></div>
    <p class="kecil">Jalankan aktiviti di semua DM ${j.skop === "negara" ? "seluruh Malaysia" : "dalam negeri ini"} sekali gus (~${tot.toLocaleString()} pemilih), satu bayaran. Kawasan anda sendiri dikecualikan (guna Kawasan Saya).</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-luar")}</div>
    <div class="aksi-luar">${AKSI_LUAR.map((A) => `<button onclick="kempenSkop('${A.id}')">${A.ikon} ${A.nama}<span>${RM(kosJelajah(A.kos, dms.length))}</span></button>`).join("")}</div></section>`;
  return h;
}
function kempenLuar(jenis, i, serentak) {
  const k = kerusiJelajah(), dms = dmKerusi(k), d = dms?.[i];
  if (!d) return;
  if (k.key === kunciKerusiSaya()) return toast("Ini kawasan anda sendiri: guna menu Kawasan → Kawasan Saya.");
  if (!serentak) { const src = $("#src-luar").value; if (!bayar(KOS_LUAR[jenis], src)) return render(); }
  const c = kali("luar" + jenis + kunciDM(k, d)) * (1 - 0.06 * (lvl("stamina") - 1));
  const A = AKSI_LUAR.find((x) => x.id === jenis);
  const v = (A.kuasa * naik(A.skill, A.k) * naik("stamina", 0.03) * tarikanJawatan()) / (1 + c);
  const dv = terapLuar(k, d, v);
  S.pengaruh = clamp(S.pengaruh + (serentak ? 0.08 : 0.25), 0, 100);
  xp(A.skill, serentak ? 3 : 8); xp("stamina", serentak ? 1 : 4); xp("rangkaian", serentak ? 1 : 3);
  if (serentak) return;
  log(dv > 0 ? `${A.ikon} ${A.nama} di ${d.nama}, ${k.label} (${k.nnama}) untuk membantu ${gab()} (+${(dv * (100 - (ramalTanpaKempen(k)[pengundiBlok(ramalTanpaKempen(k), gab())] || 0)) / 100).toFixed(1)}%).` : `${A.ikon} ${A.nama} di ${d.nama}: kesan kempen di DM ini sudah maksimum; pilih DM lain.`);
  simpan(); render();
}

// ---------- Paparan: bar sokongan ----------
function barUndi(u) {
  const e = Object.entries(u).sort((a, b) => b[1] - a[1]);
  return `<div class="bar-undi">${e.map(([g, v]) => `<span style="width:${v}%;background:${WARNA_GAB[g] || "#999"}" title="${g} ${v.toFixed(1)}%"></span>`).join("")}</div>
    <div class="kecil">${e.map(([g, v]) => `<b style="color:${WARNA_GAB[g] || "#555"}">${g}</b> ${v.toFixed(1)}%`).join(" · ")}</div>`;
}
function petak(g, tajuk, klik) { return `<span class="petak" style="background:${WARNA_GAB[g] || "#999"}" title="${esc(tajuk)}"${klik ? ` onclick="${klik}"` : ""}></span>`; }
function ringkasKiraan(kiraan, jumlah) {
  return `<div class="bar-undi">${Object.entries(kiraan).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<span style="width:${(n / jumlah) * 100}%;background:${WARNA_GAB[g] || "#999"}"></span>`).join("")}</div>
    <div class="kecil">${Object.entries(kiraan).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<b style="color:${WARNA_GAB[g] || "#555"}">${g}</b> ${n}`).join(" · ")} <span>(majoriti ${Math.floor(jumlah / 2) + 1})</span></div>`;
}

// ---------- Paparan: Jelajah ----------
function pilihNegeriJelajah(nid) { const p = cariNegeri(nid).parlimen[0], sk = S.jelajah?.skop; S.jelajah = { nid, pkod: p.kod, dkod: p.dun[0]?.kod || null, dm: 0, skop: sk === "dun" && !p.dun.length ? "parlimen" : sk }; render(); }
function vJelajah() {
  const j = (S.jelajah ??= { nid: S.kerusi.nid, pkod: S.kerusi.pkod, dkod: S.kerusi.dkod, dm: 0 });
  j.skop ??= j.dkod ? "dun" : "parlimen";
  const n = cariNegeri(j.nid), p = n.parlimen.find((x) => x.kod === j.pkod) || n.parlimen[0];
  if (p.kod !== j.pkod) { j.pkod = p.kod; j.dkod = p.dun[0]?.kod || null; }
  if (j.dkod && !p.dun.some((d) => d.kod === j.dkod)) j.dkod = p.dun[0]?.kod || null;
  if (j.skop === "dun" && !j.dkod) j.skop = "parlimen";
  const k = kerusiJelajah(), skop = skopKempen();
  let h = `<section class="kad"><h3>🔎 Jelajah Kawasan Seluruh Malaysia</h3>
    <p class="kecil">✅ Anda boleh turun berkempen dan menjalankan program di <b>mana-mana DM di seluruh Malaysia</b>.${skop !== "kawasan" ? ` Sebagai pemimpin peringkat <b>${skop === "nasional" ? "Pusat" : "Negeri"}</b>, program anda menarik lebih ramai orang (kesan +${Math.round((tarikanJawatan() - 1) * 100)}%).` : " Jawatan parti / kerajaan yang lebih tinggi akan menarik lebih ramai orang."}</p>
    <div class="togol skop">${SKOP_JELAJAH.map(([id, nm]) => `<button class="${j.skop === id ? "aktif" : ""}" onclick="tukarSkop('${id}')">${nm}</button>`).join("")}</div>
    ${j.skop === "negara" ? "" : `<label class="kecil">Negeri</label><select class="penuh" onchange="pilihNegeriJelajah(this.value)">${MALAYSIA.map((x) => `<option value="${x.id}" ${x.id === j.nid ? "selected" : ""}>${esc(x.nama)}</option>`).join("")}</select>
    `}${j.skop === "parlimen" || j.skop === "dun" ? `<label class="kecil">Parlimen</label><select class="penuh" onchange="S.jelajah.pkod=this.value;S.jelajah.dkod=cariNegeri(S.jelajah.nid).parlimen.find(x=>x.kod===this.value).dun[0]?.kod||null;S.jelajah.dm=0;render()">${n.parlimen.map((x) => `<option value="${x.kod}" ${x.kod === p.kod ? "selected" : ""}>${esc(x.kod)} ${esc(x.nama)}</option>`).join("")}</select>
    ` : ""}${j.skop === "dun" && p.dun.length ? `<label class="kecil">DUN</label><select class="penuh" onchange="S.jelajah.dkod=this.value;S.jelajah.dm=0;render()">${p.dun.map((x) => `<option value="${x.kod}" ${x.kod === j.dkod ? "selected" : ""}>${esc(x.kod)} ${esc(x.nama)}</option>`).join("")}</select>` : ""}
  </section>`;
  if (j.skop === "negara" || j.skop === "negeri") return h + vJelajahLuas(j);
  // Kerusi
  const u = ramalUndi(k), menang = pemenangKerusi(u), pk = semuaKerusi().byKey[`P|${j.nid}|${p.kod}`];
  const lepas = nasional().hasil[k.key] ? "keputusan terkini dalam permainan" : k.undi ? `keputusan ${(k.jenis === "dun" ? p.dun.find((d) => d.kod === k.dkod)?.prn : p.pru)?.tahun || "lepas"}` : "tiada data";
  h += `<section class="kad"><h2>${esc(k.label)} <span class="kecil">${esc(k.nnama)}</span></h2>
    <p class="kecil">${k.pemilih.toLocaleString()} pemilih · Melayu ${k.kaum.melayu.toFixed(0)}% · Cina ${k.kaum.cina.toFixed(0)}% · India ${k.kaum.india.toFixed(0)}% · Lain ${k.kaum.lain.toFixed(0)}% · asas: ${lepas}</p>
    ${(() => { const sy = kerusiSemasa([k]).menang[k.key], hs = undiBlokKini(nasional().hasil[k.key] || k.undi, k); return `<h3>🏛️ Penyandang semasa: <span style="color:${WARNA_GAB[sy] || "#555"}">${sy}</span></h3>${hs ? `<p class="kecil">Keputusan pilihan raya terkini (${lepas})${hs !== (nasional().hasil[k.key] || k.undi) ? ", dikira ikut gabungan semasa kerana ada parti yang telah bertukar blok" : ""}:</p>${barUndi(hs)}` : ""}`; })()}
    <h3>🔮 Ramalan undi sekarang · dijangka menang: <span style="color:${WARNA_GAB[menang]}">${menang}</span></h3>${barUndi(u)}
    ${k.jenis === "dun" && pk ? `<p class="kecil">Parlimen ${esc(pk.label)}: penyandang <b style="color:${WARNA_GAB[kerusiSemasa([pk]).menang[pk.key]] || "#555"}">${kerusiSemasa([pk]).menang[pk.key]}</b> · dijangka <b style="color:${WARNA_GAB[pemenangKerusi(ramalUndi(pk))]}">${pemenangKerusi(ramalUndi(pk))}</b></p>` : ""}
    <p class="kecil">Kerajaan ${NEGERI_TANPA_DUN.includes(j.nid) ? "Persekutuan" : "Negeri " + esc(n.nama)}: <b>${kerajaanNegeriDi(j.nid).join(" + ")}</b>${nasional().luarK[k.key] ? ` · kesan kempen anda di sini: +${nasional().luarK[k.key].toFixed(2)}%` : ""}</p></section>`;
  if (k.key === kunciKerusiSaya()) return h + `<section class="kad"><p>🏠 Ini kawasan anda sendiri. Guna sub-tab <b>Kawasan Saya</b> (ketik petak DM).</p></section>`;
  // DM
  const dms = dmKerusi(k);
  if (dms && !dms.length) return h + `<section class="kad"><p class="kecil">Tiada data DM untuk kerusi ini.</p></section>`;
  if (!dms) { muatDM(j.nid).then(render).catch(() => toast("Data DM gagal dimuat.")); return h + `<section class="kad"><p class="kecil">⏳ Memuat data DM ${esc(n.nama)}…</p></section>`; }
  const u2 = ramalUndi(k), semua = j.dm === -1, i = clamp(j.dm || 0, 0, dms.length - 1), d = dms[i], s = sokDMLuar(k, d, u2);
  const purata = dms.reduce((a, x) => a + sokDMLuar(k, x, u2) * x.pemilih, 0) / (dms.reduce((a, x) => a + x.pemilih, 0) || 1);
  h += `<section class="kad"><h3>Peta sokongan DM (${gab()})</h3><div class="chips"><button class="chip semua ${semua ? "pilih" : ""}" onclick="S.jelajah.dm=-1;render()">🌐 Semua DM (${dms.length}) <b>${purata.toFixed(0)}%</b></button>${dms.map((x, m) => { const v = sokDMLuar(k, x, u2); return `<button class="chip ${v >= 50 ? "c-hijau" : "c-merah"} ${m === i && !semua ? "pilih" : ""}" onclick="S.jelajah.dm=${m};render()">${esc(x.nama)} <b>${v.toFixed(0)}%</b></button>`; }).join("")}</div></section>
  ${semua ? `<section class="kad"><h2>🌐 Semua ${dms.length} DM · ${esc(k.label)}</h2>
    <div class="dm-b">${bar(purata, purata >= 50 ? "#1a9c5b" : "#d9534f")}<b class="${purata >= 50 ? "hijau" : "merah"}">${purata.toFixed(1)}%</b></div>
    <p class="kecil">Program serentak di kesemua DM sekali gus, satu bayaran (kos termasuk perjalanan). ~${dms.reduce((a, x) => a + x.pemilih, 0).toLocaleString()} pemilih.</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-luar")}</div>
    <div class="aksi-luar">${AKSI_LUAR.map((A) => `<button onclick="kempenSkop('${A.id}')">${A.ikon} ${A.nama}<span>${RM(kosJelajah(A.kos, dms.length))}</span></button>`).join("")}</div>
  </section>` : `<section class="kad"><h2>${esc(d.nama)} <span class="kecil">${esc(d.kod)}</span></h2>
    <div class="dm-b">${bar(s, s >= 50 ? "#1a9c5b" : "#d9534f")}<b class="${s >= 50 ? "hijau" : "merah"}">${s.toFixed(1)}%</b></div>
    <p class="kecil">Pusat mengundi: ${esc(d.pusat || "-")} · ~${d.pemilih.toLocaleString()} pemilih* · Melayu ${d.kaum.melayu}% · Cina ${d.kaum.cina}% · India ${d.kaum.india}% · Lain ${d.kaum.lain}%*</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-luar")}</div>
    <div class="aksi-luar">${AKSI_LUAR.map((A) => `<button onclick="kempenLuar('${A.id}',${i})">${A.ikon} ${A.nama}<span>${RM(A.kos)}</span></button>`).join("")}</div>
    <p class="kecil">Kos termasuk perjalanan. Aktiviti yang sama berulang di DM yang sama semakin kurang berkesan; cuba aktiviti lain. Kempen di luar kawasan membantu ${gab()} menang kerusi DUN dan Parlimen di sini, dan menaikkan pengaruh anda dalam parti.</p>
  </section>`}`;
  return h;
}

// ---------- Paparan: Peta Malaysia ----------
// Susunan petak negeri ikut kedudukan geografi kasar
const PETA_WILAYAH = [
  ["Utara", ["perlis", "kedah", "pulau-pinang", "perak"]],
  ["Pantai Timur", ["kelantan", "terengganu", "pahang"]],
  ["Tengah", ["selangor", "kuala-lumpur", "putrajaya", "negeri-sembilan"]],
  ["Selatan", ["melaka", "johor"]],
  ["Borneo", ["sabah", "sarawak", "labuan"]],
];
function vPeta() {
  const mod = (S.petaMod ??= "kita");
  const togol = `<div class="togol"><button class="${mod === "kita" ? "aktif" : ""}" onclick="S.petaMod='kita';render()">🎯 Kekuatan kita</button><button class="${mod === "semasa" ? "aktif" : ""}" onclick="S.petaMod='semasa';render()">🏛️ Kerusi semasa</button><button class="${mod === "ramal" ? "aktif" : ""}" onclick="S.petaMod='ramal';render()">🔮 Ramalan</button></div>`;
  if (mod === "kita") return `<section class="kad"><h3>🗺️ Peta Malaysia</h3>${togol}</section>` + petaKekuatan();
  const K = semuaKerusi(), N = nasional(), ramal = mod === "ramal";
  const kiraP = (s) => (ramal ? ramalKerusi(s) : kerusiSemasa(s));
  const rp = kiraP(K.P);
  const pilih = (S.petaNegeri ??= S.kerusi.nid);
  const jadi = bentukKerajaan(rp.kiraan, rp.jumlah);
  let h = `<section class="kad"><h3>🗺️ Peta Kekuatan Parti Seluruh Malaysia</h3>
    ${togol}
    <p class="kecil">${ramal ? "Ramalan jika pilihan raya diadakan sekarang (sentimen nasional + kempen). Bukan keputusan sebenar." : "Kerusi yang dimenangi pada pilihan raya terkini. Kerajaan dibentuk berdasarkan kerusi ini."} Setiap petak = satu kerusi Parlimen.</p>
    <h3>Dewan Rakyat · ${rp.jumlah} kerusi</h3>${ringkasKiraan(rp.kiraan, rp.jumlah)}
    <p class="kecil">${ramal ? `Kerajaan sekarang: <b>${kerajaanPusat().join(" + ")}</b> · jika PRU hari ini: <b>${jadi.join(" + ")}</b>` : `Kerajaan Persekutuan: <b>${kerajaanPusat().join(" + ")}</b>`}</p></section>`;
  PETA_WILAYAH.forEach(([wil, senarai]) => {
    h += `<div class="peta-wil">${wil}</div><div class="peta">`;
    senarai.forEach((nid) => {
      const n = cariNegeri(nid); if (!n) return;
      const s = K.P.filter((k) => k.nid === nid), r = kiraP(s);
      const urut = Object.entries(r.kiraan).sort((a, b) => b[1] - a[1]), utama = urut[0]?.[0];
      const kj = NEGERI_TANPA_DUN.includes(nid) ? "Wilayah" : juris(nid).kerajaan.join("+");
      h += `<div class="peta-n ${nid === pilih ? "pilih" : ""}" style="border-top-color:${WARNA_GAB[utama] || "#999"}" onclick="S.petaNegeri='${nid}';render()">
        <div class="peta-k"><b>${esc(n.nama.replace("W.P. ", ""))}</b><span>${s.length}</span></div>
        <div class="peta-p">${s.map((k) => petak(r.menang[k.key], k.label)).join("")}</div>
        <div class="peta-r">${urut.slice(0, 3).map(([g, v]) => `<span style="color:${WARNA_GAB[g] || "#555"}">${g} ${v}</span>`).join(" ")}</div>
        <div class="peta-g">🏛️ ${esc(kj)}</div></div>`;
    });
    h += `</div>`;
  });
  h += `<div class="kad kecil">${blokLegenda().map((g) => (warnaBlok(g), `${petak(g, namaBlok(g))} ${esc(namaBlok(g))}`)).join(" &nbsp; ")} &nbsp; ${petak("LAIN", "Lain")} Lain/Bebas</div>`;
  // Negeri dipilih
  const n = cariNegeri(pilih);
  if (!NEGERI_TANPA_DUN.includes(pilih)) {
    const sd = K.D.filter((k) => k.nid === pilih), rd = kiraP(sd), J = juris(pilih);
    h += `<section class="kad"><h3>DUN ${esc(n.nama)} · ${sd.length} kerusi</h3>${ringkasKiraan(rd.kiraan, rd.jumlah)}
      <p class="kecil">Kerajaan negeri: <b>${J.kerajaan.join(" + ")}</b>${ramal ? ` · jika PRN hari ini: <b>${bentukKerajaan(rd.kiraan, rd.jumlah).join(" + ")}</b>` : ""}<br>${J.tarikh != null ? `🏛️ DUN dibubarkan · mengundi ${tarikh(J.tarikh).teks}` : `Penggal sejak ${tarikh(Math.max(0, J.mula)).teks} · boleh dibubar mulai ${tarikh(J.mula + PENGGAL_MIN).teks}`}</p>
      <div class="peta-p">${sd.map((k) => petak(rd.menang[k.key], k.label, `S.jelajah={nid:'${k.nid}',pkod:'${k.pkod}',dkod:'${k.dkod}',dm:0};SUBTAB.kawasan='jelajah';render()`)).join("")}</div></section>`;
  }
  const sp = K.P.filter((k) => k.nid === pilih);
  h += `<section class="kad"><h3>Kerusi Parlimen ${esc(n.nama)} (${sp.length})</h3>${sp.map((k) => { const u = ramal ? ramalUndi(k) : undiBlokKini(N.hasil[k.key] || k.undi || {}, k), w = ramal ? pemenangKerusi(u) : kerusiSemasa([k]).menang[k.key]; return `<div class="baris-s" style="cursor:pointer" onclick="S.jelajah={nid:'${k.nid}',pkod:'${k.pkod}',dkod:null,dm:0};SUBTAB.kawasan='jelajah';render()"><span>${petak(w, w)} ${esc(k.label)}</span><b style="color:${WARNA_GAB[w]}">${w}${u[w] != null && u[w] >= Math.max(...Object.values(u)) ? " " + u[w].toFixed(0) + "%" : ""}</b></div>`; }).join("")}</section>`;
  if (N.rekod.length) h += `<section class="kad"><h3>📜 Rekod Pilihan Raya</h3>${N.rekod.slice(0, 12).map((r) => `<div class="kecil">${tarikh(r.w).teks}: ${teksKeputusan(r)}</div>`).join("")}</section>`;
  h += `<section class="kad"><h3>🗓️ Status Penggal</h3>${["pusat", ...Object.keys(N.negeri)].map((id) => { const J = juris(id); return `<div class="baris-s"><span>${esc(namaJuris(id))} · <b>${J.kerajaan.join(" + ")}</b></span><span class="kecil">${J.tarikh != null ? `🏛️ dibubar · undi ${tarikh(J.tarikh).teks}` : `boleh bubar ${tarikh(J.mula + PENGGAL_MIN).teks}`}</span></div>`; }).join("")}</section>`;
  return h;
}
