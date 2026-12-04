// ============================================================
// PILIHAN RAYA SELURUH MALAYSIA
// - Awal permainan: Parlimen dan SEMUA DUN dibubarkan serentak (PRU + PRN serentak).
// - Selepas itu setiap kerajaan (Persekutuan / negeri) memutuskan sendiri bila mahu bubar,
//   dengan syarat penggal sudah sekurang-kurangnya 3 tahun (bubar automatik apabila cukup 5 tahun).
// - Keputusan setiap 222 kerusi Parlimen dan 600 kerusi DUN disimulasi ikut keputusan lepas,
//   sentimen nasional dan kempen pemain; kerajaan dibentuk ikut bilangan kerusi.
// - Pemain berjawatan tinggi boleh turun ke mana-mana DM (Pusat: seluruh Malaysia, Negeri: negeri sendiri).
// ============================================================
const GAB_UTAMA = ["PH", "BN", "PN", "GPS", "GRS", "WARISAN"];
const WARNA_GAB = { PH: "#d7262e", BN: "#1b2f8f", PN: "#0b8a6f", GPS: "#f28c18", GRS: "#2e9bd6", WARISAN: "#7fd3f5", LAIN: "#9a9a9a", BEBAS: "#9a9a9a" };
// Rakan pilihan untuk membentuk kerajaan, ikut keutamaan
const KAWAN_GAB = { PH: ["BN", "GPS", "GRS", "WARISAN"], BN: ["PH", "GPS", "GRS", "PN"], PN: ["GPS", "GRS", "BN", "WARISAN"], GPS: ["PN", "BN", "PH", "GRS"], GRS: ["PH", "BN", "PN", "GPS"], WARISAN: ["PH", "BN", "GRS"] };
const PENGGAL_MIN = 156, PENGGAL_MAX = 260, TEMPOH_KEMPEN = 8;
const NEGERI_TANPA_DUN = ["kuala-lumpur", "putrajaya", "labuan"];
const KOS_LUAR = { ceramah: 3000, ziarah: 1200 };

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
  const J = (kerajaan) => ({ kerajaan: [...kerajaan], mula: t - PENGGAL_MAX, tarikh: t });
  S.nas = { pusat: J(KERAJAAN_PUSAT), negeri: {}, swing: {}, luar: {}, luarK: {}, kerusi: {}, hasil: {}, versi: 0, rekod: [] };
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
    const J = juris(id), r = kerusiSemasa(senaraiJuris(id)), perlu = Math.floor(r.jumlah / 2) + 1;
    const maj = Object.entries(r.kiraan).find(([g, v]) => v >= perlu && g !== "LAIN" && g !== "BEBAS");
    if (maj && J.kerajaan[0] !== maj[0]) {
      J.kerajaan = bentukKerajaan(r.kiraan, r.jumlah);
      if (!senyap) log(`🏛️ ${maj[0]} memegang ${maj[1]}/${r.jumlah} kerusi ${id === "pusat" ? "Dewan Rakyat" : "DUN " + cariNegeri(id).nama}: kerajaan kini ${J.kerajaan.join(" + ")}.`, "penting");
    }
  });
  const J = juris(idJurisSaya());
  if (J && J.kerajaan.join() !== S.kerajaan.join()) S.kerajaan = [...J.kerajaan];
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
    N.hasil[k.key] = u; N.kerusi[k.key] = w; kiraan[w] = (kiraan[w] || 0) + 1;
    delete N.luarK[k.key];
  });
  const kerajaan = bentukKerajaan(kiraan, senarai.length);
  const J = juris(id); J.kerajaan = kerajaan; J.mula = S.minggu; J.tarikh = null;
  N.versi++;
  if (id === "pusat") Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]); else delete _cacheDewan["n_" + id];
  const rek = { w: S.minggu, id, kiraan, jumlah: senarai.length, kerajaan };
  N.rekod.unshift(rek); N.rekod = N.rekod.slice(0, 40);
  // Kerajaan yang dilihat pemain
  if (id === idJurisSaya()) S.kerajaan = [...kerajaan];
  return rek;
}
function teksKeputusan(r) {
  const k = Object.entries(r.kiraan).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<b style="color:${WARNA_GAB[g] || "#555"}">${g} ${n}</b>`).join(" · ");
  return `<p>🗳️ <b>${esc(namaJuris(r.id))}</b> (${r.jumlah} kerusi, majoriti ${Math.floor(r.jumlah / 2) + 1}): ${k}<br>➡️ Kerajaan: <b>${r.kerajaan.join(" + ") || "tergantung"}</b></p>`;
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
    const r = jalankanPilihanRaya(id);
    _keputusanLain.push(r);
    log(`🗳️ Keputusan ${namaJuris(id)}: kerajaan dibentuk oleh ${r.kerajaan.join(" + ")}.`, "penting");
  });
  segerakPRN();
}
function tunjukKeputusanLain() {
  if (!_keputusanLain.length) return;
  modal("📺 Keputusan Pilihan Raya", _keputusanLain.map(teksKeputusan).join(""));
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
function kadPembubaran() {
  const id = idJurisSaya(), J = juris(id), umur = umurPenggal(id);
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
function bolehTurun(nid) { const s = skopKempen(); return s === "nasional" || (s === "negeri" && nid === S.kerusi.nid); }

// ---------- DM kerusi lain ----------
function dmKerusi(k) {
  const senarai = DM_DATA[k.nid]?.[k.pkod + "|" + (k.dkod || "-")];
  if (!senarai) return null;
  const w = senarai.map(([kod]) => 0.7 + hash(kod) * 0.6), tw = w.reduce((a, b) => a + b, 0) || 1;
  return senarai.map(([kod, nama, pusat], i) => {
    const v = {}; ["melayu", "cina", "india", "lain"].forEach((x) => (v[x] = k.kaum[x] * (0.55 + hash(kod + x) * 0.9)));
    const kaum = kaumNorm(v); Object.keys(kaum).forEach((x) => (kaum[x] = Math.round(kaum[x])));
    return { kod, nama, pusat, pemilih: Math.round(k.pemilih * w[i] / tw), kaum };
  });
}
const kunciDM = (k, d) => `${k.nid}|${k.pkod}|${k.dkod || "-"}|${d.kod}`;
function sokDMLuar(k, d, u) {
  const g = gab(); if (g === "BEBAS") return 5;
  u ??= ramalUndi(k, true);
  return clamp((u[pengundiBlok(u, g)] || 0) + (model(g, d.kaum) - model(g, k.kaum)) * 0.8 + (nasional().luar[kunciDM(k, d)] || 0), 2, 97);
}
// Kerusi jelajah: DUN dipilih, atau Parlimen jika tiada DUN
function kerusiJelajah() {
  const N = nasional(), j = (S.jelajah ??= { nid: S.kerusi.nid, pkod: S.kerusi.pkod, dkod: S.kerusi.dkod, dm: 0 });
  const K = semuaKerusi();
  return K.byKey[j.dkod ? `D|${j.nid}|${j.pkod}|${j.dkod}` : `P|${j.nid}|${j.pkod}`];
}
function kempenLuar(jenis, i) {
  const k = kerusiJelajah(), dms = dmKerusi(k), d = dms?.[i];
  if (!d) return;
  if (!bolehTurun(k.nid)) return toast("Jawatan anda belum cukup tinggi untuk berkempen di sini.");
  if (k.key === kunciKerusiSaya()) return toast("Ini kawasan anda sendiri: guna tab Kawasan Saya / DM.");
  const src = $("#src-luar").value;
  if (!bayar(KOS_LUAR[jenis], src)) return render();
  const c = kali("luar" + kunciDM(k, d)) * (1 - 0.06 * (lvl("stamina") - 1));
  const v = (jenis === "ceramah" ? 1.6 * naik("pidato", 0.12) : 0.9 * naik("rangkaian", 0.06) * naik("kebajikan", 0.06)) / (1 + c);
  const N = nasional(), kd = kunciDM(k, d);
  N.luar[kd] = clamp((N.luar[kd] || 0) + v, -30, 30);
  // Kesan kepada kerusi DUN dan Parlimen yang mengandungi DM ini
  const w = d.pemilih / (k.pemilih || 1);
  N.luarK[k.key] = (N.luarK[k.key] || 0) + v * w;
  if (k.dkod) { const pk = `P|${k.nid}|${k.pkod}`, pp = semuaKerusi().byKey[pk]; N.luarK[pk] = (N.luarK[pk] || 0) + v * d.pemilih / (pp?.pemilih || k.pemilih * 4); }
  S.pengaruh = clamp(S.pengaruh + 0.25, 0, 100);
  xp(jenis === "ceramah" ? "pidato" : "kebajikan", 8); xp("stamina", 4); xp("rangkaian", 4);
  log(`${jenis === "ceramah" ? "🎤 Ceramah" : "🤝 Ziarah"} di ${d.nama}, ${k.label} (${k.nnama}) untuk membantu ${gab()} (+${v.toFixed(1)}%).`);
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
function pilihNegeriJelajah(nid) { const p = cariNegeri(nid).parlimen[0]; S.jelajah = { nid, pkod: p.kod, dkod: p.dun[0]?.kod || null, dm: 0 }; render(); }
function vJelajah() {
  const j = (S.jelajah ??= { nid: S.kerusi.nid, pkod: S.kerusi.pkod, dkod: S.kerusi.dkod, dm: 0 });
  const n = cariNegeri(j.nid), p = n.parlimen.find((x) => x.kod === j.pkod) || n.parlimen[0];
  if (p.kod !== j.pkod) { j.pkod = p.kod; j.dkod = p.dun[0]?.kod || null; }
  if (j.dkod && !p.dun.some((d) => d.kod === j.dkod)) j.dkod = p.dun[0]?.kod || null;
  const k = kerusiJelajah(), skop = skopKempen(), boleh = bolehTurun(j.nid);
  let h = `<section class="kad"><h3>🔎 Jelajah Kawasan Seluruh Malaysia</h3>
    <p class="kecil">${skop === "nasional" ? "✅ Jawatan peringkat <b>Pusat</b>: anda boleh turun berkempen di <b>mana-mana DM di seluruh Malaysia</b>." : skop === "negeri" ? `✅ Jawatan peringkat <b>Negeri</b>: anda boleh turun berkempen di mana-mana DM dalam <b>${esc(S.kerusi.nnama)}</b>. Kawasan lain hanya boleh dilihat.` : "👀 Anda boleh melihat sokongan di mana-mana kawasan. Untuk turun berkempen di luar kawasan sendiri, perlukan jawatan peringkat Negeri (negeri sendiri) atau Pusat (seluruh Malaysia)."}</p>
    <label class="kecil">Negeri</label><select class="penuh" onchange="pilihNegeriJelajah(this.value)">${MALAYSIA.map((x) => `<option value="${x.id}" ${x.id === j.nid ? "selected" : ""}>${esc(x.nama)}</option>`).join("")}</select>
    <label class="kecil">Parlimen</label><select class="penuh" onchange="S.jelajah.pkod=this.value;S.jelajah.dkod=cariNegeri(S.jelajah.nid).parlimen.find(x=>x.kod===this.value).dun[0]?.kod||null;S.jelajah.dm=0;render()">${n.parlimen.map((x) => `<option value="${x.kod}" ${x.kod === p.kod ? "selected" : ""}>${esc(x.kod)} ${esc(x.nama)}</option>`).join("")}</select>
    ${p.dun.length ? `<label class="kecil">DUN</label><select class="penuh" onchange="S.jelajah.dkod=this.value||null;S.jelajah.dm=0;render()"><option value="">— Paparan Parlimen ${esc(p.kod)} —</option>${p.dun.map((x) => `<option value="${x.kod}" ${x.kod === j.dkod ? "selected" : ""}>${esc(x.kod)} ${esc(x.nama)}</option>`).join("")}</select>` : ""}
  </section>`;
  // Kerusi
  const u = ramalUndi(k), menang = pemenangKerusi(u), pk = semuaKerusi().byKey[`P|${j.nid}|${p.kod}`];
  const lepas = nasional().hasil[k.key] ? "keputusan terkini dalam permainan" : k.undi ? `keputusan ${(k.jenis === "dun" ? p.dun.find((d) => d.kod === k.dkod)?.prn : p.pru)?.tahun || "lepas"}` : "tiada data";
  h += `<section class="kad"><h2>${esc(k.label)} <span class="kecil">${esc(k.nnama)}</span></h2>
    <p class="kecil">${k.pemilih.toLocaleString()} pemilih · Melayu ${k.kaum.melayu.toFixed(0)}% · Cina ${k.kaum.cina.toFixed(0)}% · India ${k.kaum.india.toFixed(0)}% · Lain ${k.kaum.lain.toFixed(0)}% · asas: ${lepas}</p>
    <h3>Ramalan undi sekarang · dijangka menang: <span style="color:${WARNA_GAB[menang]}">${menang}</span></h3>${barUndi(u)}
    ${k.jenis === "dun" && pk ? `<p class="kecil">Parlimen ${esc(pk.label)}: dijangka <b style="color:${WARNA_GAB[pemenangKerusi(ramalUndi(pk))]}">${pemenangKerusi(ramalUndi(pk))}</b></p>` : ""}
    <p class="kecil">Kerajaan ${NEGERI_TANPA_DUN.includes(j.nid) ? "Persekutuan" : "Negeri " + esc(n.nama)}: <b>${kerajaanNegeriDi(j.nid).join(" + ")}</b>${nasional().luarK[k.key] ? ` · kesan kempen anda di sini: +${nasional().luarK[k.key].toFixed(2)}%` : ""}</p></section>`;
  if (k.key === kunciKerusiSaya()) return h + `<section class="kad"><p>🏠 Ini kawasan anda sendiri. Guna sub-tab <b>Kawasan Saya</b> dan tab <b>DM</b>.</p></section>`;
  // DM
  const dms = dmKerusi(k);
  if (!dms) { muatDM(j.nid).then(render).catch(() => toast("Data DM gagal dimuat.")); return h + `<section class="kad"><p class="kecil">⏳ Memuat data DM ${esc(n.nama)}…</p></section>`; }
  const u2 = ramalUndi(k, true), i = clamp(j.dm || 0, 0, dms.length - 1), d = dms[i], s = sokDMLuar(k, d, u2);
  h += `<section class="kad"><h3>Peta sokongan DM (${gab()})</h3><div class="chips">${dms.map((x, m) => { const v = sokDMLuar(k, x, u2); return `<button class="chip ${v >= 50 ? "c-hijau" : "c-merah"} ${m === i ? "pilih" : ""}" onclick="S.jelajah.dm=${m};render()">${esc(x.nama)} <b>${v.toFixed(0)}%</b></button>`; }).join("")}</div></section>
  <section class="kad"><h2>${esc(d.nama)} <span class="kecil">${esc(d.kod)}</span></h2>
    <div class="dm-b">${bar(s, s >= 50 ? "#1a9c5b" : "#d9534f")}<b class="${s >= 50 ? "hijau" : "merah"}">${s.toFixed(1)}%</b></div>
    <p class="kecil">Pusat mengundi: ${esc(d.pusat || "-")} · ~${d.pemilih.toLocaleString()} pemilih* · Melayu ${d.kaum.melayu}% · Cina ${d.kaum.cina}% · India ${d.kaum.india}% · Lain ${d.kaum.lain}%*</p>
    ${boleh ? `<div class="baris">Bayar guna: ${pilihSumber("src-luar")}</div><div class="baris"><button onclick="kempenLuar('ceramah',${i})">🎤 Ceramah ${RM(KOS_LUAR.ceramah)}</button><button onclick="kempenLuar('ziarah',${i})">🤝 Ziarah ${RM(KOS_LUAR.ziarah)}</button></div><p class="kecil">Kos termasuk perjalanan. Kempen di luar kawasan membantu ${gab()} menang kerusi DUN dan Parlimen di sini, dan menaikkan pengaruh anda dalam parti.</p>` : `<p class="kecil">🔒 Hanya boleh dilihat. Perlu jawatan ${j.nid === S.kerusi.nid ? "peringkat Negeri atau Pusat" : "peringkat Pusat"} untuk turun berkempen di sini.</p>`}
  </section>`;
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
  const K = semuaKerusi(), N = nasional(), ramal = (S.petaMod ??= "semasa") === "ramal";
  const kiraP = (s) => (ramal ? ramalKerusi(s) : kerusiSemasa(s));
  const rp = kiraP(K.P);
  const pilih = (S.petaNegeri ??= S.kerusi.nid);
  const jadi = bentukKerajaan(rp.kiraan, rp.jumlah);
  let h = `<section class="kad"><h3>🗺️ Peta Kekuatan Parti Seluruh Malaysia</h3>
    <div class="togol"><button class="${ramal ? "" : "aktif"}" onclick="S.petaMod='semasa';render()">🏛️ Kerusi semasa</button><button class="${ramal ? "aktif" : ""}" onclick="S.petaMod='ramal';render()">🔮 Ramalan hari ini</button></div>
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
  h += `<div class="kad kecil">${GAB_UTAMA.map((g) => `${petak(g, g)} ${g}`).join(" &nbsp; ")} &nbsp; ${petak("LAIN", "Lain")} Lain/Bebas</div>`;
  // Negeri dipilih
  const n = cariNegeri(pilih);
  if (!NEGERI_TANPA_DUN.includes(pilih)) {
    const sd = K.D.filter((k) => k.nid === pilih), rd = kiraP(sd), J = juris(pilih);
    h += `<section class="kad"><h3>DUN ${esc(n.nama)} · ${sd.length} kerusi</h3>${ringkasKiraan(rd.kiraan, rd.jumlah)}
      <p class="kecil">Kerajaan negeri: <b>${J.kerajaan.join(" + ")}</b>${ramal ? ` · jika PRN hari ini: <b>${bentukKerajaan(rd.kiraan, rd.jumlah).join(" + ")}</b>` : ""}<br>${J.tarikh != null ? `🏛️ DUN dibubarkan · mengundi ${tarikh(J.tarikh).teks}` : `Penggal sejak ${tarikh(Math.max(0, J.mula)).teks} · boleh dibubar mulai ${tarikh(J.mula + PENGGAL_MIN).teks}`}</p>
      <div class="peta-p">${sd.map((k) => petak(rd.menang[k.key], k.label, `S.jelajah={nid:'${k.nid}',pkod:'${k.pkod}',dkod:'${k.dkod}',dm:0};SUBTAB.kawasan='jelajah';render()`)).join("")}</div></section>`;
  }
  const sp = K.P.filter((k) => k.nid === pilih);
  h += `<section class="kad"><h3>Kerusi Parlimen ${esc(n.nama)} (${sp.length})</h3>${sp.map((k) => { const u = ramal ? ramalUndi(k) : N.hasil[k.key] || k.undi || {}, w = ramal ? pemenangKerusi(u) : kerusiSemasa([k]).menang[k.key]; return `<div class="baris-s" style="cursor:pointer" onclick="S.jelajah={nid:'${k.nid}',pkod:'${k.pkod}',dkod:null,dm:0};SUBTAB.kawasan='jelajah';render()"><span>${petak(w, w)} ${esc(k.label)}</span><b style="color:${WARNA_GAB[w]}">${w}${u[w] != null ? " " + u[w].toFixed(0) + "%" : ""}</b></div>`; }).join("")}</section>`;
  if (N.rekod.length) h += `<section class="kad"><h3>📜 Rekod Pilihan Raya</h3>${N.rekod.slice(0, 12).map((r) => `<div class="kecil">${tarikh(r.w).teks}: ${teksKeputusan(r)}</div>`).join("")}</section>`;
  h += `<section class="kad"><h3>🗓️ Status Penggal</h3>${["pusat", ...Object.keys(N.negeri)].map((id) => { const J = juris(id); return `<div class="baris-s"><span>${esc(namaJuris(id))} · <b>${J.kerajaan.join(" + ")}</b></span><span class="kecil">${J.tarikh != null ? `🏛️ dibubar · undi ${tarikh(J.tarikh).teks}` : `boleh bubar ${tarikh(J.mula + PENGGAL_MIN).teks}`}</span></div>`; }).join("")}</section>`;
  return h;
}
