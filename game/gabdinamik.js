// ============================================================
// KEAHLIAN GABUNGAN DINAMIK & MESYUARAT GABUNGAN (setiap 2 bulan)
// - Parti komponen boleh DITENDANG keluar dengan undi majoriti parti komponen lain.
// - Parti lain boleh DIJEMPUT masuk dengan persetujuan majoriti komponen (dan parti itu sendiri).
// - Parti pemain boleh KELUAR sendiri jika gabungan tidak sehaluan dengan dasar parti.
// - Undi parti yang berpindah dibawa ke blok barunya (ikut kekuatan & kaum setiap kerusi) sehingga
//   kerusi itu bertanding semula dalam pilihan raya.
// State: S.gabAhli {parti: blok}, S.pindahGab [{p, dari, ke, minggu, ahli}], S.hubGab (0–100), S.mesyGab.
// ============================================================

function gabParti(id) { return S.gabAhli?.[id] ?? PARTI.find((p) => p.id === id)?.gab ?? "BEBAS"; }
function ahliBlok(g) {
  const ids = PARTI.filter((p) => gabParti(p.id) === g).map((p) => p.id);
  if (S.partiBaru?.lulus && S.partiBaru.gab === g && !ids.includes(S.partiBaru.id)) ids.push(S.partiBaru.id);
  return ids;
}
// Ahli blok untuk agihan kerusi: ahli semasa + ahli lama yang keluar selepas keputusan kerusi itu
function ahliBlokPada(g, key) {
  const ids = ahliBlok(g), hm = key ? S.nas?.hasilM?.[key] ?? -1 : -1;
  (S.pindahGab || []).forEach((m) => { if (!m.kerusi && m.dari === g && hm < m.minggu && !ids.includes(m.p)) ids.push(m.p); });
  return ids;
}
const namaBlok = (g) => (BASE_SOKONGAN[g] || g === "LAIN" || g === "BEBAS" || S?.gabBaru?.some((x) => x.id === g) ? g : `${g} (solo)`);
function warnaBlok(g) { if (!WARNA_GAB[g]) WARNA_GAB[g] = PARTI.find((p) => p.id === g)?.warna || "#777"; return WARNA_GAB[g]; }

// Pindah undi parti yang bertukar blok (dipanggil oleh ramalUndi & sokKerusiAsas)
function pindahUndi(u, kaum, key) {
  const P = S.pindahGab; if (!P?.length) return u;
  P.forEach((m) => warnaBlok(m.ke));
  const hm = key ? S.nas?.hasilM?.[key] ?? -1 : -1;
  P.forEach((m) => {
    if (hm >= m.minggu || u[m.dari] == null) return;
    const w = m.ahli.map((id) => { const k = KEKUATAN_PARTI[id] || { kerusi: 0, kaum: "campur" }; return (k.kerusi + 1) * padanKaum(k.kaum, kaum); });
    const tot = w.reduce((a, b) => a + b, 0) || 1, sh = (w[m.ahli.indexOf(m.p)] || 0) / tot;
    const v = u[m.dari] * sh; u[m.dari] -= v; u[m.ke] = (u[m.ke] || 0) + v;
  });
  return u;
}
// Undi pilihan raya lepas dilabel semula ikut blok semasa: bahagian parti yang sudah keluar gabungan
// dipaparkan di bawah nama blok barunya (salinan; data asal tidak diubah, tiada kesan pakatan bertindih).
const pindahUndiAsas = pindahUndi;
function undiBlokKini(u, k) { if (!u || !S.pindahGab?.length) return u; return pindahUndiAsas({ ...u }, k?.kaum || {}, k?.key || null); }
// Senarai blok untuk legenda peta: gabungan utama + blok baru/solo yang wujud sekarang
function blokLegenda() {
  const ada = new Set(Object.values(S.gabAhli || {}));
  return [...new Set([...GAB_UTAMA, ...(S.gabBaru || []).map((x) => x.id), ...ada])].filter((g) => g !== "LAIN" && g !== "BEBAS");
}

function pindahParti(p, ke, sebab) {
  const dari = gabParti(p); if (dari === ke) return;
  S.gabAhli ??= {}; S.pindahGab ??= [];
  const pindah = typeof nasional === "function" && S.nas ? kerusiMilik(p, dari) : [];
  S.pindahGab.push({ p, dari, ke, minggu: S.minggu, ahli: ahliBlok(dari), kerusi: true });
  S.gabAhli[p] = ke; warnaBlok(ke);
  if (pindah.length) {
    const N = nasional(); pindah.forEach((key) => (N.kerusi[key] = ke)); N.versi = (N.versi || 0) + 1;
    const nP = pindah.filter((k) => k[0] === "P").length, nD = pindah.length - nP;
    log(`🪑 ${nP ? nP + " kerusi Parlimen" : ""}${nP && nD ? " dan " : ""}${nD ? nD + " kerusi DUN" : ""} milik ${p} kini dikira sebagai kerusi ${namaBlok(ke)} (dahulu ${namaBlok(dari)}).`, "penting");
  }
  if (typeof _cacheDewan === "object") Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]);
  log(`🔀 ${p} ${ke === p ? `keluar daripada ${dari} dan kini bergerak solo` : `menyertai ${namaBlok(ke)} (dahulu ${namaBlok(dari)})`}${sebab ? " — " + sebab : ""}.`, "penting");
}

// Kerusi semasa blok `dari` yang dipegang wakil parti p (dipanggil SEBELUM p berpindah).
// Bilangan kerusi p = bahagiannya dalam blok (ikut kekuatan & kaum setiap kerusi, sama seperti agihan Dewan);
// kerusi pemain sendiri (jika wakil rakyat) sentiasa dikira milik partinya.
function kerusiMilik(p, dari) {
  if (!dari || dari === "BEBAS" || dari === "LAIN") return [];
  const K = semuaKerusi(), N = nasional(), hasil = [];
  const milikSaya = new Set();
  if (p === S.parti) {
    if (S.adun || mp()) milikSaya.add(kunciKerusiSaya());
    const K2 = S.tanding?.kedua; if (K2?.menang) milikSaya.add(K2.key);
  }
  const kumpulan = { P: K.P };
  K.D.forEach((k) => (kumpulan["D" + k.nid] ??= []).push(k));
  Object.values(kumpulan).forEach((senarai) => {
    const calon = [];
    senarai.forEach((k) => {
      const w = N.kerusi?.[k.key] || pemenangKerusi(k.undi); if (w !== dari) return;
      const ids = ahliBlokPada(dari, k.key); if (!ids.includes(p)) return;
      const berat = ids.map((id) => { const x = KEKUATAN_PARTI[id] || { kerusi: 0, kaum: "campur" }; return (x.kerusi + 1) * padanKaum(x.kaum, k.kaum); });
      const tot = berat.reduce((a, b) => a + b, 0) || 1;
      calon.push({ key: k.key, sh: milikSaya.has(k.key) ? 2 : berat[ids.indexOf(p)] / tot, b: berat[ids.indexOf(p)] / tot });
    });
    let n = Math.round(calon.reduce((a, c) => a + c.b, 0));
    calon.filter((c) => milikSaya.has(c.key)).forEach(() => (n = Math.max(n, 1)));
    calon.sort((a, b) => b.sh - a.sh).slice(0, n).forEach((c) => hasil.push(c.key));
  });
  return hasil;
}

// Kerajaan: blok baru parti pemain kekal menyokong kerajaan, atau jadi pembangkang
function sokongKerajaanBlok(dari, ke, kekal) {
  const N = nasional(), semua = [N.pusat, ...Object.values(N.negeri || {})];
  semua.forEach((J) => { if (!J?.kerajaan) return; if (kekal && J.kerajaan.includes(dari) && !J.kerajaan.includes(ke)) J.kerajaan.push(ke); if (!kekal) J.kerajaan = J.kerajaan.filter((g) => g !== ke); });
  const J = juris(idJurisSaya()); if (J) S.kerajaan = [...J.kerajaan];
  if (!kekal) {
    if (S.exco) { log(`Anda kehilangan jawatan ${S.mb ? gelaranKetua() : "Exco"} kerana parti menarik sokongan kepada kerajaan.`, "buruk"); S.exco = null; S.mb = false; S.danaNegeri = 0; }
    if (S.kabinet?.jaw) { log("Anda kehilangan jawatan dalam Kabinet kerana parti menarik sokongan kepada kerajaan.", "buruk"); S.kabinet.jaw = null; S.kabinet.kem = []; S.kabinet.dana = 0; S.kabinet.khas = 0; }
  }
}

// ---------- Siapa boleh membuat keputusan gabungan ----------
const pemimpinGab = () => !!(S.presiden || S.gabKerusi?.pusat?.pemain || ["timbalan", "su"].includes(S.jwtGab?.pusat?.jaw));
function hubGab() { return (S.hubGab ??= 60); }
function ubahHub(v) { S.hubGab = clamp(hubGab() + v, 0, 100); }
function kuasaPct(id) { const k = kekuatanGab("pusat").find((x) => x.id === id); return k ? k.pct : 0; }

// ---------- Usul & undi ----------
// Jenis usul tambahan (cth. pakatan antara gabungan, permohonan parti menyertai) didaftar oleh modul lain:
// USUL_LAIN[jenis] = { teks(u), peluang(u, c), putus(u, lulus) -> teks keputusan (HTML) }
const USUL_LAIN = {};
function teksUsul(u) { return USUL_LAIN[u.jenis]?.teks(u) ?? `${u.jenis === "tendang" ? "menyingkirkan" : "menjemput"} ${u.sasaran}`; }
function calonJemputan() {
  const g = gab(); if (g === "BEBAS") return [];
  return PARTI.filter((p) => gabParti(p.id) !== g && p.id !== S.parti).map((p) => p.id);
}
function asalBlok(id) { const g = gabParti(id); return g === id ? PARTI.find((p) => p.id === id)?.gab || g : g; }
function peluangUndi(u, c) {
  if (USUL_LAIN[u.jenis]) return clamp(USUL_LAIN[u.jenis].peluang(u, c), 0.05, 0.95);
  const kita = u.oleh === S.parti;
  if (u.jenis === "tendang") {
    if (u.sasaran === S.parti) return clamp(0.15 + (45 - hubGab()) * 0.012, 0.05, 0.85);
    return clamp(0.25 + (kita ? S.pengaruh * 0.003 + lvl("rangkaian") * 0.02 + lvl("rundingan") * 0.015 + hubGab() * 0.003 : 0.2) - kuasaPct(u.sasaran) * 0.006 + (u.lobi || 0) * 0.08, 0.05, 0.9);
  }
  return clamp(serasi(asalBlok(u.sasaran), gab()) * 0.7 + 0.1 + (kita ? lvl("rangkaian") * 0.02 + lvl("rundingan") * 0.015 + hubGab() * 0.002 : 0.05) + (u.lobi || 0) * 0.08, 0.05, 0.92);
}
function buatUsul(jenis, sasaran, oleh) {
  const M = S.mesyGab; const u = { id: (S.nextId = (S.nextId || 1) + 1), jenis, sasaran, oleh, lobi: 0 };
  if (M && !M.siap) M.usul.push(u); else (S.usulGabTunggu ??= []).push(u);
  return u;
}
function cadangUsul(jenis) {
  if (!pemimpinGab()) return toast("Hanya Presiden parti atau Pengerusi gabungan Pusat boleh mengemukakan usul ini.");
  const sasaran = $("#usul-" + jenis)?.value; if (!sasaran) return toast("Pilih parti.");
  if (!bayar(5000, "sendiri")) return render();
  buatUsul(jenis, sasaran, S.parti); xp("rundingan", 8);
  log(`📜 ${parti().id} mengemukakan usul ${jenis === "tendang" ? "menyingkirkan" : "menjemput"} ${sasaran} ${jenis === "tendang" ? "daripada" : "ke dalam"} ${gab()}${S.mesyGab && !S.mesyGab.siap ? " dalam mesyuarat gabungan sekarang" : " pada mesyuarat gabungan akan datang"}.`);
  simpan(); render();
}
function lobiUsulGab(id) {
  const u = S.mesyGab?.usul.find((x) => x.id === id); if (!u || u.hasil) return;
  if ((u.lobi || 0) >= 3) return toast("Lobi maksimum untuk usul ini.");
  if (!bayar(8000, "sendiri")) return render();
  u.lobi = (u.lobi || 0) + 1; xp("rundingan", 6); xp("rangkaian", 4);
  toast(`Lobi ${u.lobi}/3: peluang undi setuju naik.`); simpan(); render();
}
function undiUsul(id, setuju) {
  const M = S.mesyGab, u = M?.usul.find((x) => x.id === id); if (!u || u.hasil) return;
  const pengundi = ahliBlok(gab()).filter((c) => !(u.jenis === "tendang" && c === u.sasaran));
  const undi = pengundi.map((c) => ({ c, ya: c === S.parti ? setuju : Math.random() < peluangUndi(u, c) }));
  const ya = undi.filter((x) => x.ya).length, lulus = ya > pengundi.length / 2;
  u.hasil = `${ya}/${pengundi.length} setuju`; u.lulus = lulus;
  const senarai = undi.map((x) => `${x.c}: ${x.ya ? "✅" : "❌"}`).join(" · ");
  // Hubungan: membantah usul yang lulus / menyokong usul yang gagal menjejaskan hubungan
  if (u.oleh !== S.parti && setuju !== lulus) ubahHub(-4); else ubahHub(1);
  let teks = "";
  if (USUL_LAIN[u.jenis]) teks = USUL_LAIN[u.jenis].putus(u, lulus) || (lulus ? "" : `Usul <b>ditolak</b> majoriti komponen.`);
  else if (lulus && u.jenis === "tendang") {
    if (u.sasaran === S.parti) { keluarSolo(false, "disingkirkan oleh undi majoriti komponen"); teks = `Parti anda <b>disingkirkan</b> daripada gabungan.`; }
    else { pindahParti(u.sasaran, u.sasaran, `disingkirkan oleh undi majoriti ${gab()}`); teks = `<b>${u.sasaran}</b> disingkirkan daripada ${gab()}.`; if (u.oleh === S.parti) tambahPengaruh(3); }
  } else if (lulus) {
    const terima = Math.random() < clamp(0.3 + serasi(asalBlok(u.sasaran), gab()) * 0.6 + (gabParti(u.sasaran) === u.sasaran ? 0.2 : 0), 0.05, 0.95);
    if (terima) { pindahParti(u.sasaran, gab(), "menerima jemputan"); teks = `<b>${u.sasaran}</b> menerima jemputan dan menyertai ${gab()}.`; if (u.oleh === S.parti) tambahPengaruh(3); }
    else { teks = `Komponen bersetuju, tetapi <b>${u.sasaran}</b> menolak jemputan.`; log(`✉️ ${u.sasaran} menolak jemputan menyertai ${gab()}.`, "buruk"); }
  } else { teks = `Usul <b>ditolak</b> majoriti komponen.`; if (u.oleh === S.parti) tambahPengaruh(-1.5); }
  log(`🗳️ Usul ${teksUsul(u)}: ${u.hasil} → ${lulus ? "LULUS" : "DITOLAK"}.`, lulus ? "baik" : "buruk");
  modal("🗳️ Undian Gabungan", `<p>Usul <b>${esc(teksUsul(u))}</b>: <b>${u.hasil}</b> (${lulus ? "LULUS" : "DITOLAK"}).</p><p class="kecil">${esc(senarai)}</p><p>${teks}</p>`);
  semakSiapGab(); simpan(); render();
}

// ---------- Keluar / masuk gabungan ----------
function keluarSolo(sukarela, sebab, kekal) {
  const dari = gab();
  if (S.partiBaru?.lulus && parti() === S.partiBaru) { S.partiBaru.gab = "BEBAS"; log(`🚪 ${S.partiBaru.id} keluar daripada ${dari}.`, "penting"); }
  else pindahParti(S.parti, S.parti, sebab);
  S.gabKerusi = {}; S.hubGab = 50;
  sokongKerajaanBlok(dari, gab(), !!kekal);
  if (sukarela) { tambahPengaruh(S.presiden ? 4 : 2); S.viral = clamp(S.viral + 3, -50, 50); }
  if (S.mesyGab) S.mesyGab = null;
}
function keluarGabungan() {
  const g = gab(); if (g === "BEBAS" || ahliBlok(g).length < 2) return;
  if (!S.presiden) {
    if (!bayar(3000, "sendiri")) return render();
    const p = clamp(10 + S.pengaruh * 0.6 + lvl("pidato") * 3 + (50 - hubGab()) * 0.5, 5, 85);
    if (Math.random() * 100 < p) { log(`📣 Desakan anda berjaya: pimpinan ${parti().id} memutuskan untuk keluar daripada ${g}.`, "baik penting"); return tanyaKeluar(g, true); }
    log(`❌ Pimpinan ${parti().id} menolak desakan anda untuk keluar daripada ${g}.`, "buruk"); tambahPengaruh(-1); simpan(); return render();
  }
  tanyaKeluar(g, false);
}
function tanyaKeluar(g, desakan) {
  const dlmKerajaan = kerajaanNegeri() || kerajaanPusatKita();
  modal(`🚪 Keluar daripada ${g}?`, `<p>${desakan ? "Pimpinan parti bersetuju dengan desakan anda. " : ""}${esc(parti().id)} akan keluar daripada <b>${esc(g)}</b> dan bergerak solo.</p>
    <ul class="kecil"><li>Undi penyokong ${esc(parti().id)} dibawa ke blok baru; kerusi yang dipegang wakil ${esc(parti().id)} kini dikira sebagai kerusi ${esc(parti().id)}.</li><li>Jawatan Pengerusi gabungan (jika ada) gugur.</li>${dlmKerajaan ? "<li>Parti anda dalam kerajaan: pilih sama ada kekal menyokong kerajaan atau menjadi pembangkang.</li>" : ""}</ul>`,
    dlmKerajaan ? [["Keluar, kekal sokong kerajaan", () => { keluarSolo(true, "tidak sehaluan dengan dasar parti", true); simpan(); render(); }], ["Keluar & jadi pembangkang", () => { keluarSolo(true, "tidak sehaluan dengan dasar parti", false); simpan(); render(); }], ["Batal", null]]
      : [["Ya, keluar", () => { keluarSolo(true, "tidak sehaluan dengan dasar parti", false); simpan(); render(); }], ["Batal", null]]);
}
// ---------- Mandat runding gabungan ----------
// Presiden DAN ahli jawatankuasa pusat parti layak berunding untuk menyertai / menubuhkan gabungan,
// tetapi cadangan itu mesti dibawa ke Mesyuarat Pimpinan parti dahulu. Jika lulus, pemain diberi mandat
// berunding selama 8 minggu. State: S.cadGab {jenis: "sertai"|"tubuh", g, w, oleh, hasil, lulus, luput}
function jawRundingGab() {
  if (!adaParti()) return null;
  if (S.presiden) return "Presiden";
  if (S.pjPusat) return namaJawatanPusat(S.pjPusat) || "Ahli Jawatankuasa Pusat";
  if (S.lantik?.pusat) return "Ahli Jawatankuasa Pusat (lantikan)";
  return null;
}
const layakRundingGab = () => !!jawRundingGab();
const KOS_CADANG_GAB = 2000;
function mandatGab(jenis, g) { const C = S.cadGab; return !!(C && C.lulus && C.jenis === jenis && (jenis === "tubuh" || C.g === g) && S.minggu <= C.luput); }
const teksCadGab = (C) => (C.jenis === "tubuh" ? "berunding menubuhkan gabungan baharu" : `berunding menyertai ${C.g}`);
const namaMesyPimpinan = () => `Mesyuarat Pimpinan Pusat ${parti().id}`;
function cadangRundingGab(jenis, g) {
  if (!layakRundingGab()) return toast("Hanya Presiden atau ahli jawatankuasa pusat parti boleh mencadangkan rundingan gabungan.");
  const C = S.cadGab;
  if (C && !C.hasil) return toast("Cadangan rundingan gabungan sedang menunggu keputusan mesyuarat pimpinan.");
  if (C?.lulus && S.minggu <= C.luput) return toast(`Anda sudah ada mandat ${teksCadGab(C)} (sah hingga ${tarikh(C.luput).teks}).`);
  if (!bayar(KOS_CADANG_GAB, "sendiri")) return render();
  S.cadGab = { jenis, g: g || null, w: S.minggu, oleh: jawRundingGab() };
  log(`📋 Anda (${S.cadGab.oleh}) mengemukakan cadangan ${teksCadGab(S.cadGab)} untuk dibincang dalam ${namaMesyPimpinan()} minggu depan.`, "penting");
  modal("📋 Cadangan Dibawa ke Mesyuarat", `<p>Cadangan <b>${esc(teksCadGab(S.cadGab))}</b> akan dibentangkan dalam <b>${esc(namaMesyPimpinan())}</b> minggu depan.</p><p class="kecil">Jika diluluskan, anda diberi mandat berunding selama 8 minggu. Peluang lulus kini ~${Math.round(peluangCadGab() * 100)}%.</p>`);
  simpan(); render();
}
function peluangCadGab() {
  const C = S.cadGab || {};
  if (S.presiden) return 0.9;
  const sr = C.jenis === "sertai" && C.g ? (serasi(asalBlok(S.parti), C.g) - 0.4) * 0.4 : 0;
  return clamp(0.25 + S.pengaruh * 0.004 + (lvl("rundingan") - 1) * 0.03 + (lvl("pidato") - 1) * 0.02 + (S.pjPusat?.sayap === "induk" ? 0.1 : 0) + sr, 0.1, 0.9);
}
function bentangCadGab() {
  const C = S.cadGab; if (!C || C.hasil) return;
  if (S.minggu <= C.w) return toast("Mesyuarat pimpinan bersidang minggu depan.");
  const pel = peluangCadGab(), lulus = Math.random() < pel;
  C.hasil = lulus ? "lulus" : "tolak"; C.lulus = lulus; C.luput = S.minggu + 8;
  xp("rundingan", 6); xp("pidato", 4);
  rekodMesy(namaMesyPimpinan(), `Cadangan ${teksCadGab(C)} (dibawa oleh ${C.oleh})`, lulus ? "Diluluskan: mandat berunding 8 minggu" : "Ditolak");
  if (lulus) { tambahPengaruh(1); log(`✅ ${namaMesyPimpinan()} meluluskan cadangan ${teksCadGab(C)}. Anda diberi mandat berunding hingga ${tarikh(C.luput).teks}.`, "baik penting"); }
  else { tambahPengaruh(-0.5); log(`❌ ${namaMesyPimpinan()} menolak cadangan ${teksCadGab(C)}.`, "buruk"); }
  modal(lulus ? "✅ Mandat Diberi" : "❌ Cadangan Ditolak", lulus
    ? `<p>Mesyuarat bersetuju. Anda kini boleh ${esc(teksCadGab(C))} (sah hingga ${tarikh(C.luput).teks}).</p><p class="kecil">Pergi ke menu Politik → Gabungan untuk memulakan rundingan.</p>`
    : `<p>Majoriti pimpinan tidak bersetuju dengan cadangan ${esc(teksCadGab(C))}.</p><p class="kecil">Anda boleh mengemukakan semula kemudian.</p>`);
  simpan(); render();
}
function kadCadGab() {
  const C = S.cadGab; if (!C || !adaParti()) return "";
  if (C.hasil && !(C.lulus && S.minggu <= C.luput)) return "";
  if (!C.hasil) return `<div class="info-kerusi"><b>📋 ${esc(namaMesyPimpinan())}</b> <span class="lencana">${S.minggu > C.w ? "Perlu dibentang" : "Minggu depan"}</span><p>Cadangan: <b>${esc(teksCadGab(C))}</b> <span class="kecil">(dibawa oleh anda, ${esc(C.oleh)})</span></p>
    <p class="kecil">Peluang diluluskan ~${Math.round(peluangCadGab() * 100)}% (pengaruh, kemahiran rundingan & pidato${C.jenis === "sertai" ? ", keserasian gabungan" : ""}).</p>
    <button ${S.minggu > C.w ? "" : "disabled"} onclick="bentangCadGab()">🗳️ Bentang & undi dalam mesyuarat</button></div>`;
  return `<div class="info-kerusi"><b>✅ Mandat berunding</b> <span class="lencana">sah hingga ${tarikh(C.luput).teks}</span><p class="kecil">Anda diberi mandat ${esc(teksCadGab(C))}.</p></div>`;
}

function mohonSertai(g) {
  if (!mandatGab("sertai", g)) return cadangRundingGab("sertai", g);
  if (!bayar(5000, "sendiri")) return render();
  S.cadGab = null;
  const pengundi = ahliBlok(g), sr = serasi(asalBlok(S.parti), g);
  const ya = pengundi.filter(() => Math.random() < clamp(sr * 0.7 + 0.1 + lvl("rundingan") * 0.02 + S.pengaruh * 0.002, 0.05, 0.92)).length;
  if (ya > pengundi.length / 2) {
    pindahParti(S.parti, g, `diterima dengan undi ${ya}/${pengundi.length} komponen`); S.gabKerusi = {}; S.hubGab = 55;
    sokongKerajaanBlok(S.parti, g, false); const J = juris(idJurisSaya()); if (J) S.kerajaan = [...J.kerajaan];
    modal("🤝 Diterima", `<p>${esc(parti().id)} diterima menyertai <b>${esc(g)}</b> (${ya}/${pengundi.length} komponen bersetuju).</p>`);
  } else { log(`❌ Permohonan ${S.parti} menyertai ${g} ditolak (${ya}/${pengundi.length}).`, "buruk"); modal("❌ Ditolak", `<p>Hanya ${ya}/${pengundi.length} komponen ${esc(g)} bersetuju.</p>`); }
  simpan(); render();
}

// ---------- Mesyuarat gabungan setiap 2 bulan ----------
const AGENDA_GAB = [
  { t: "Agihan kerusi untuk pilihan raya akan datang", p: [
    { t: "Tuntut lebih banyak kerusi untuk parti kita", kesan: { pengaruh: 2 }, hub: -6 },
    { t: "Bertolak ansur ikut kekuatan semasa", kesan: { pengaruh: 0.5 }, hub: 4 },
    { t: "Cadang formula kerusi berasaskan data", kesan: { pengaruh: 1 }, hub: 2, skill: "data" }] },
  { t: "Manifesto & dasar bersama gabungan", p: [
    { t: "Pertahankan dasar teras parti kita", kesan: { pengaruh: 1.5, kaum: { melayu: 0.3 } }, hub: -4 },
    { t: "Sokong dasar sederhana untuk semua kaum", kesan: { kaum: { cina: 0.3, india: 0.3 } }, hub: 3 },
    { t: "Gabung kedua-duanya (kompromi)", kesan: { pengaruh: 0.5 }, hub: 2, skill: "rundingan" }] },
  { t: "Calon Perdana Menteri / Menteri Besar gabungan", p: [
    { t: "Calonkan pemimpin parti kita", kesan: { pengaruh: 2.5 }, hub: -5 },
    { t: "Sokong calon parti terkuat", kesan: { pengaruh: 0.5 }, hub: 5 },
    { t: "Tangguh hingga selepas pilihan raya", kesan: {}, hub: 1 }] },
  { t: "Pertelingkahan kenyataan media antara komponen", p: [
    { t: "Tuntut permohonan maaf terbuka", kesan: { pengaruh: 1, viral: 1 }, hub: -5 },
    { t: "Selesaikan secara tertutup", kesan: { integ: 1 }, hub: 4 },
    { t: "Wujudkan jawatankuasa komunikasi bersama", kesan: { viral: 1 }, hub: 3, skill: "media" }] },
  { t: "Dana kempen bersama gabungan", p: [
    { t: "Sumbang RM50,000 daripada tabung parti", kesan: { tabung: -50000, pengaruh: 1 }, hub: 6 },
    { t: "Setiap parti tanggung kos sendiri", kesan: {}, hub: -1 },
    { t: "Kumpul dana bersama melalui majlis makan malam", kesan: { tabung: 20000 }, hub: 3, skill: "dana" }] },
  { t: "Kerjasama jentera pilihan raya", p: [
    { t: "Kongsi jentera & data pengundi", kesan: { jentera: 1 }, hub: 5 },
    { t: "Jentera berasingan setiap parti", kesan: {}, hub: -2 },
    { t: "Latihan PACA bersama", kesan: { jentera: 1, pengaruh: 0.5 }, hub: 3, skill: "strategi" }] },
  { t: "Isu parti lain dalam gabungan berbaik dengan lawan", p: [
    { t: "Beri amaran keras", kesan: { pengaruh: 1 }, hub: -4 },
    { t: "Abaikan, fokus pada rakyat", kesan: { kaum: { melayu: 0.1, cina: 0.1, india: 0.1, lain: 0.1 } }, hub: 1 },
    { t: "Adakan rundingan pendamai", kesan: { pengaruh: 0.5 }, hub: 4, skill: "rundingan" }] },
  { t: "Program turun padang bersama komponen", p: [
    { t: "Anjurkan jelajah bersama (RM20,000)", kos: 20000, kesan: { kaum: { melayu: 0.3, cina: 0.3, india: 0.3, lain: 0.3 }, pengaruh: 1 }, hub: 5 },
    { t: "Biar setiap parti buat sendiri", kesan: {}, hub: -1 }] },
];
function bulananGab(bulanBaru) {
  if (!bulanBaru) return;
  const t = tarikh(), g = gab();
  if (g === "BEBAS" || ahliBlok(g).length < 2 || t.bulan % 2) return;
  if (S.mesyGab && !S.mesyGab.siap) { rekodMesy(`Majlis Presiden ${g}`, agM(S.mesyGab, AGENDA_GAB)?.t || "", "", false); ubahHub(-6); tambahPengaruh(-1); log("🤝 Anda tidak menyelesaikan mesyuarat gabungan lepas (hubungan gabungan −6).", "buruk"); }
  mulaMesyGab(false);
  if (!wakilGab()) autoMesyGab();
}
// Pemain mewakili parti dalam mesyuarat gabungan jika memegang jawatan kanan / Pengerusi gabungan
function wakilGab() { return !!(pemimpinGab() || S.jwtGab?.pusat || S.jwtGab?.negeri || S.pjPusat || ketuaNegeri() || S.lantik?.pusat || S.gabKerusi?.negeri?.pemain || S.gabKerusi?.kawasan?.pemain); }
// Mesyuarat tanpa pemain: pimpinan parti membuat keputusan sendiri
function autoMesyGab() {
  const M = S.mesyGab; if (!M) return;
  const p = agM(M, AGENDA_GAB).p[rint(0, agM(M, AGENDA_GAB).p.length - 1)];
  ubahHub(p.hub || 0); M.agendaSiap = true; M.keputusan = p.t + " (diputuskan pimpinan parti)";
  M.usul.forEach((u) => {
    if (u.hasil) return;
    const pengundi = ahliBlok(gab()).filter((c) => !(u.jenis === "tendang" && c === u.sasaran));
    const ya = pengundi.filter((c) => (c === S.parti ? u.sasaran !== S.parti && Math.random() < 0.5 : Math.random() < peluangUndi(u, c))).length;
    u.lulus = ya > pengundi.length / 2; u.hasil = `${ya}/${pengundi.length} setuju`;
    if (USUL_LAIN[u.jenis]) USUL_LAIN[u.jenis].putus(u, u.lulus);
    else if (u.lulus && u.jenis === "tendang") { if (u.sasaran === S.parti) keluarSolo(false, "disingkirkan oleh undi majoriti komponen"); else pindahParti(u.sasaran, u.sasaran, `disingkirkan oleh undi majoriti ${gab()}`); }
    else if (u.lulus && Math.random() < clamp(0.3 + serasi(asalBlok(u.sasaran), gab()) * 0.6, 0.05, 0.95)) pindahParti(u.sasaran, gab(), "menerima jemputan");
  });
  if (S.mesyGab) { S.mesyGab.siap = true; log(`🤝 Mesyuarat Majlis Presiden ${gab()} diadakan oleh pimpinan parti: "${agM(M, AGENDA_GAB).t}" → ${p.t}.`); }
}
function mulaMesyGab(khas) {
  const g = gab(), t = tarikh();
  const lepas = S.mesyGab?.a; let a; do { a = rint(0, AGENDA_GAB.length - 1); } while (a === lepas);
  S.mesyGab = { kunci: `${t.tahun}-${t.bulan}`, g, a, usul: [], siap: false, agendaSiap: false, khas };
  (S.usulGabTunggu || []).forEach((u) => S.mesyGab.usul.push(u)); S.usulGabTunggu = [];
  // Usul daripada parti komponen lain (AI)
  const lain = ahliBlok(g).filter((c) => c !== S.parti);
  if (lain.length && Math.random() < 0.3) { const c = calonJemputan().sort((x, y) => serasi(asalBlok(y), g) - serasi(asalBlok(x), g))[rint(0, 2)]; if (c) buatUsul("jemput", c, lain[rint(0, lain.length - 1)]); }
  if (lain.length > 1 && Math.random() < 0.12) { const s = lain[rint(0, lain.length - 1)], o = lain.find((x) => x !== s); buatUsul("tendang", s, o); }
  if (hubGab() < 30 && lain.length && Math.random() < 0.35) buatUsul("tendang", S.parti, lain[0]);
  log(`🤝 Mesyuarat ${khas ? "khas " : ""}Majlis Presiden ${g}: "${agM(S.mesyGab, AGENDA_GAB).t}"${S.mesyGab.usul.length ? ` + ${S.mesyGab.usul.length} usul` : ""}. Lihat menu Politik → Gabungan.`, "penting");
}
function mesyKhasGab() {
  if (!pemimpinGab()) return toast("Hanya Presiden atau Pengerusi gabungan Pusat boleh memanggil mesyuarat khas.");
  if (S.mesyGab && !S.mesyGab.siap) return toast("Mesyuarat gabungan sedang berjalan.");
  if (!bayar(20000, "sendiri")) return render();
  mulaMesyGab(true); simpan(); render();
}
function pilihAgendaGab(n) {
  const M = S.mesyGab; if (!M || M.agendaSiap) return;
  const p = agM(M, AGENDA_GAB).p[n], k = p.kesan || {};
  if (k.tabung < 0 && adaTabungParti() && (S.tabung[unitTabung()] || 0) < -k.tabung) return toast(`${namaUnit(unitTabung())} tidak cukup.`);
  if (p.kos && !bayar(p.kos, "sendiri")) return render();
  terapKesan(k, pemimpinGab() ? 1.5 : 1); ubahHub(p.hub || 0); xp("rundingan", 6); if (p.skill) xp(p.skill, 6);
  M.agendaSiap = true; M.keputusan = p.t; rekodMesy(`Majlis Presiden ${gab()}`, agM(M, AGENDA_GAB).t, p.t);
  log(`🤝 Mesyuarat ${gab()}: "${agM(M, AGENDA_GAB).t}" → ${p.t} (hubungan gabungan ${p.hub > 0 ? "+" : ""}${p.hub || 0}).`);
  semakSiapGab(); simpan(); render();
}
// Mesyuarat gabungan terbatal jika parti pemain sudah tiada dalam gabungan itu (ditendang/keluar/gabungan bubar)
function bersihMesyGab() {
  const M = S?.mesyGab; if (!M) return false;
  const g = gab(), sah = g !== "BEBAS" && ahliBlok(g).length >= 2 && (!M.g || M.g === g);
  if (sah) return false;
  if (!M.siap) log(`🤝 Mesyuarat Majlis Presiden ${M.g || "gabungan"} dibatalkan bagi ${parti().id}: parti anda bukan lagi komponen gabungan itu.`);
  S.mesyGab = null; return true;
}
function semakSiapGab() { const M = S.mesyGab; if (M && M.agendaSiap && M.usul.every((u) => u.hasil)) M.siap = true; }

function kadGabDinamik() {
  bersihMesyGab(); const g = gab();
  let h = `<section class="kad"><h3>🔀 Keahlian Gabungan</h3>`;
  if (g === "BEBAS" || ahliBlok(g).length < 2) {
    h += `<p>${esc(parti().id)} kini <b>tidak menyertai mana-mana gabungan</b>.</p>`;
    if (!S.partiBaru?.lulus || parti() !== S.partiBaru) {
      h += `<p class="kecil">Presiden atau ahli jawatankuasa pusat boleh mencadangkan rundingan menyertai gabungan. Cadangan dibawa ke ${esc(namaMesyPimpinan())} dahulu (RM${KOS_CADANG_GAB.toLocaleString("en")}); jika lulus, anda berunding dan komponen gabungan itu mengundi (RM5,000).</p>${kadCadGab()}
        ${layakRundingGab() ? "" : `<p class="kecil merah">Anda perlu memegang jawatan dalam jawatankuasa pusat parti untuk mencadangkan rundingan.</p>`}
        <div class="baris">${["PN", "PH", "BN", "GPS", "GRS", "WARISAN"].filter((x) => ahliBlok(x).length).map((x) => `<button class="kedua" ${layakRundingGab() ? "" : "disabled"} onclick="mohonSertai('${x}')">${mandatGab("sertai", x) ? "🤝 Runding sertai" : "📋 Cadang sertai"} ${x} (${ahliBlok(x).join(", ")})</button>`).join("")}</div>`;
    }
    return h + `</section>`;
  }
  const H = hubGab(), lain = ahliBlok(g).filter((c) => c !== S.parti);
  h += `<p>Komponen ${esc(g)}: ${ahliBlok(g).map((c) => `<b style="color:${c === S.parti ? "var(--utama)" : "inherit"}">${esc(c)}</b> <span class="kecil">(${kuasaPct(c).toFixed(0)}%)</span>`).join(" · ")}</p>
    <p>Hubungan ${esc(parti().id)} dengan komponen: <b class="${H >= 50 ? "hijau" : H < 30 ? "merah" : ""}">${H.toFixed(0)}/100</b> <span class="kecil">${H < 30 ? "⚠️ rendah: komponen lain mungkin mengemukakan usul menyingkirkan parti anda" : "Bertolak ansur dalam mesyuarat menaikkan hubungan."}</span></p>`;
  const M = S.mesyGab;
  if (M && !M.siap) {
    const ag = agM(M, AGENDA_GAB);
    h += `<div class="info-kerusi"><b>📅 Mesyuarat ${M.khas ? "khas " : ""}Majlis Presiden ${esc(g)}</b> <span class="lencana">Perlu diselesaikan</span><p><b>Agenda:</b> ${esc(ag.t)}</p>`;
    if (M.agendaSiap) h += `<p class="hijau">✅ Keputusan: ${esc(M.keputusan)}</p>`;
    else h += ag.p.map((p, n) => `<button class="pilihan" onclick="pilihAgendaGab(${n})">${esc(p.t)}${p.kos ? ` <span class="kecil">(${RM(p.kos)})</span>` : ""}<br><span class="kecil">${esc(teksKesan(p.kesan)) || "tiada kesan besar"} · hubungan ${p.hub > 0 ? "+" : ""}${p.hub || 0}</span></button>`).join("");
    M.usul.forEach((u) => {
      h += `<div class="baris-s" style="flex-wrap:wrap"><span>📜 Usul <b>${esc(teksUsul(u))}</b>${u.jenis === "jemput" || u.jenis === "mohon" ? ` <span class="kecil">(kini ${esc(namaBlok(gabParti(u.sasaran)))})</span>` : ""}<br><span class="kecil">Dikemukakan oleh ${esc(u.oleh)}${u.nota ? ` (${esc(u.nota)})` : ""}${u.hasil ? ` · keputusan: ${u.hasil}, ${u.lulus ? "LULUS" : "DITOLAK"}` : ` · ${u.sasaran === S.parti ? "⚠️ sasaran ialah parti ANDA" : `peluang setuju setiap komponen ~${Math.round(peluangUndi(u) * 100)}%`}`}</span></span>
        ${u.hasil ? "" : `<span><button onclick="undiUsul(${u.id},true)">✅ Setuju</button><button class="kedua" onclick="undiUsul(${u.id},false)">❌ Bantah</button>${u.oleh === S.parti ? `<button class="kedua" onclick="lobiUsulGab(${u.id})">🤝 Lobi (RM8,000)</button>` : ""}</span>`}</div>`;
    });
    h += `</div>`;
  } else {
    const t = tarikh(); h += `<p class="kecil">📅 Mesyuarat Majlis Presiden ${esc(g)} diadakan <b>setiap 2 bulan</b> (bulan genap). Seterusnya: awal ${["", "Februari", "Februari", "April", "April", "Jun", "Jun", "Ogos", "Ogos", "Oktober", "Oktober", "Disember", "Disember"][t.bulan] || "bulan genap"}${t.bulan === 12 ? " (tahun depan: Februari)" : ""}.</p>`;
  }
  const calon = calonJemputan();
  const tunggu = (S.usulGabTunggu || []).length ? `<p class="kecil">📜 Usul menunggu mesyuarat akan datang: ${S.usulGabTunggu.map((u) => esc(teksUsul(u))).join(", ")}</p>` : "";
  if (pemimpinGab()) h += `<details class="lipat"><summary>📜 Usul gabungan & mesyuarat khas</summary>
    <div class="baris">Singkir: <select id="usul-tendang">${lain.map((c) => `<option>${c}</option>`).join("")}</select><button onclick="cadangUsul('tendang')">📜 Usul singkir (RM5,000)</button></div>
    <div class="baris">Jemput: <select id="usul-jemput">${calon.map((c) => `<option value="${c}">${c} (${namaBlok(gabParti(c))})</option>`).join("")}</select><button onclick="cadangUsul('jemput')">📜 Usul jemput (RM5,000)</button></div>
    <div class="baris"><button class="kedua" onclick="mesyKhasGab()">📅 Panggil mesyuarat khas (RM20,000)</button></div></details>`;
  else h += `<p class="kecil">ℹ️ Usul menjemput / menyingkir parti dan mesyuarat khas hanya boleh dibuat oleh Presiden / Pengerusi, Timbalan Pengerusi atau Setiausaha Agung gabungan. Anda akan dimaklumkan dalam log apabila ada usul baharu.</p>`;
  h += `${tunggu}<div class="baris"><button class="kedua" onclick="keluarGabungan()">🚪 ${S.presiden ? `Keluar daripada ${esc(g)}` : `Desak pimpinan keluar daripada ${esc(g)} (RM3,000)`}</button></div>
    <p class="kecil">Usul diputuskan dengan undi majoriti parti komponen (setiap parti satu undi). Parti yang dijemput juga mesti bersetuju. Parti yang berpindah membawa undi penyokongnya ke blok baru.</p></section>`;
  return h;
}

// Simpanan lama: parti yang sudah berpindah sebelum kerusi ikut dipindah — pindahkan kerusinya sekali sahaja
function migrasiKerusiGab() {
  if (!S?.pindahGab?.length || !S.nas || typeof semuaKerusi !== "function") return;
  const lama = S.pindahGab.filter((m) => !m.kerusi); if (!lama.length) return;
  const N = nasional(); let n = 0;
  lama.forEach((m) => {
    const keys = kerusiMilik(m.p, m.dari).filter((key) => (N.hasilM?.[key] ?? -1) < m.minggu);
    const ke = gabParti(m.p); keys.forEach((key) => (N.kerusi[key] = ke)); n += keys.length;
    m.kerusi = true;
  });
  if (n) { N.versi = (N.versi || 0) + 1; if (typeof _cacheDewan === "object") Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]); log(`🪑 ${n} kerusi dikemas kini mengikut gabungan semasa parti wakilnya.`); }
}
{
  const _r = render;
  render = function render__gabdinamik() { try { migrasiKerusiGab(); } catch (e) { console.warn(e); } return _r.apply(this, arguments); };
}
