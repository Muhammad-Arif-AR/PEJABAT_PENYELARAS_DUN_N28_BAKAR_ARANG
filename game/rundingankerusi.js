// ============================================================
// MAJLIS RUNDINGAN KERUSI (sebelum PRU/PRN, dalam gabungan pemain)
// Fasa 1 · NEGERI: wakil setiap parti komponen membincangkan semua kerusi Parlimen & DUN negeri
//          (contoh Kedah: 15 Parlimen + 36 DUN). Setiap parti membentang data & fakta dan menuntut
//          kerusi dengan tegas. Kerusi yang dipersetujui dimuktamadkan; kerusi buntu dibawa ke Pusat.
// Fasa 2 · PUSAT: Majlis Rundingan Pusat memutuskan kerusi buntu dan meluluskan agihan.
// Fasa 3 · CALON: setiap parti menentukan calon bagi kerusi yang diperoleh (dalam parti sendiri).
// Pemain hadir jika memegang jawatan peringkat itu; jika tidak, pemain boleh melobi pimpinan.
// State: S.rk = { prn, nid, gab, fasa, tamat, k: { key: { s:{parti:skor}, f:{parti:fakta}, pilih, buntu, putus, tegas:{}, data:{} } }, lobi, lobiCalon }
// ============================================================
const KAUM_NAMA = { melayu: "Melayu", cina: "Cina", india: "India", lain: "Bumiputera lain / lain-lain" };
function hadirRK(fasa) {
  if (fasa === "negeri") return !!(ketuaNegeri() || S.presiden || S.lantik?.negeri || S.pjNegeri || S.gabKerusi?.negeri?.pemain || S.jwtGab?.negeri);
  if (fasa === "pusat") return !!(S.presiden || (S.pjPusat && S.pjPusat.sayap === "induk") || S.lantik?.pusat || S.gabKerusi?.pusat?.pemain || S.jwtGab?.pusat);
  return false;
}
function kerusiNegeriRK(nid) { const K = semuaKerusi(); return [...K.P.filter((k) => k.nid === nid), ...K.D.filter((k) => k.nid === nid)]; }
// Kiraan tuntutan setiap parti komponen bagi satu kerusi, dengan data & fakta
const hashRK = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0) / 4294967296; };
function tuntutanKerusi(k, komponen) {
  const N = nasional(), kaum = k.kaum || {}, utama = Object.keys(KAUM_NAMA).sort((a, b) => (kaum[b] || 0) - (kaum[a] || 0))[0];
  const asas = komponen.map((p) => { const K = KEKUATAN_PARTI[p] || { kerusi: 0, kaum: "campur" }; return { p, K, v: Math.sqrt(K.kerusi + 1) * padanKaum(K.kaum, kaum) }; });
  const menang = (N.kerusi?.[k.key] || pemenangKerusi(N.hasil?.[k.key] || k.undi)) === gab();
  // Penyandang: parti komponen yang memegang kerusi (ditentukan secara tetap, berwajaran kekuatan & kaum)
  let penyandang = null;
  if (menang) { const tot = asas.reduce((a, b) => a + b.v, 0); let x = hashRK(k.key + gab()) * tot; for (const a of asas) { x -= a.v; if (x <= 0) { penyandang = a.p; break; } } penyandang ??= asas[0]?.p; }
  const undiG = (N.hasil?.[k.key] || k.undi || {})[gab()];
  const s = {}, f = {};
  asas.forEach(({ p, K, v }) => {
    const jentera = 0.75 + hashRK(k.key + p) * 0.5; // kekuatan jentera & calon tempatan
    s[p] = v * jentera * (p === penyandang ? 1.8 : 1);
    const fakta = [];
    if (p === penyandang) fakta.push(`${p} penyandang kerusi ini`);
    const pk = K.kaum === "campur" ? null : K.kaum;
    if (pk) fakta.push(`pengundi ${KAUM_NAMA[pk]} ${Math.round(kaum[pk] || 0)}% (asas sokongan ${p})`);
    else fakta.push(`${p} parti pelbagai kaum; pengundi ${KAUM_NAMA[utama]} ${Math.round(kaum[utama] || 0)}%`);
    fakta.push(`${K.kerusi} kerusi Dewan Rakyat`);
    fakta.push(`jentera ${p} di sini ${jentera > 1.1 ? "kuat" : jentera < 0.9 ? "lemah" : "sederhana"}`);
    if (undiG != null) fakta.push(`${gab()} meraih ${Math.round(undiG)}% di sini kali lepas`);
    f[p] = fakta;
  });
  return { s, f, penyandang };
}
const urutTuntut = (r) => Object.entries(r.s).sort((a, b) => b[1] - a[1]);
function nilaiKerusi(r) {
  const u = urutTuntut(r);
  r.pilih = u[0]?.[0] || null;
  r.buntu = u.length > 1 && u[1][1] >= u[0][1] * 0.8 && !r.mengalah;
}
function mulaRK() {
  const komponen = komponenGab();
  const dalam = (sec) => S.prn - S.minggu > sec;
  const d = S.prn - S.minggu > 14 ? 2 : 1;
  S.rk = { prn: S.prn, nid: S.kerusi.nid, gab: gab(), fasa: "negeri", tamat: S.minggu + d, d, k: {}, lobi: 0, lobiCalon: 0 };
  kerusiNegeriRK(S.kerusi.nid).forEach((k) => { const t = tuntutanKerusi(k, komponen); const r = { s: t.s, f: t.f, penyandang: t.penyandang, tegas: {}, data: {} }; nilaiKerusi(r); S.rk.k[k.key] = r; });
  const n = Object.values(S.rk.k).filter((r) => r.buntu).length;
  log(`🤝 Majlis Rundingan Kerusi ${gab()} Negeri ${S.kerusi.nnama} bermula: ${Object.keys(S.rk.k).length} kerusi dibincangkan, ${n} kerusi direbut. ${hadirRK("negeri") ? "Anda wakil parti dalam majlis ini." : "Anda boleh melobi pimpinan."} Lihat menu Pilihan Raya.`, "penting");
}
function tamatFasaNegeri() {
  const R = S.rk; let keP = 0, setuju = 0;
  Object.values(R.k).forEach((r) => {
    nilaiKerusi(r);
    const u = urutTuntut(r);
    if (r.buntu && u[0][1] < u[1][1] * 1.1) { r.putus = "pusat"; keP++; } else { r.putus = "negeri"; r.buntu = false; setuju++; }
  });
  R.fasa = "pusat"; R.tamat = S.minggu + R.d;
  log(`🤝 Rundingan kerusi peringkat Negeri selesai: ${setuju} kerusi dipersetujui, ${keP} kerusi buntu dibawa ke Majlis Rundingan Pusat ${gab()}.`, "penting");
}
function tamatFasaPusat() {
  const R = S.rk, putusP = [];
  Object.entries(R.k).forEach(([key, r]) => {
    if (r.putus !== "pusat") return;
    // Pusat: tuntutan + kekuatan nasional parti (pemecah seri)
    Object.keys(r.s).forEach((p) => (r.s[p] *= 1 + (KEKUATAN_PARTI[p]?.kerusi || 0) / 400));
    nilaiKerusi(r); r.buntu = false; putusP.push(key);
  });
  R.fasa = "calon"; R.tamat = S.minggu + R.d;
  const kira = {}; Object.values(R.k).forEach((r) => (kira[r.pilih] = (kira[r.pilih] || 0) + 1));
  const saya = R.k[kunciKerusiSaya()];
  const html = `<p>Majlis Rundingan Pusat ${esc(gab())} meluluskan agihan kerusi Negeri ${esc(S.kerusi.nnama)}:</p><p>${Object.entries(kira).sort((a, b) => b[1] - a[1]).map(([p, n]) => `<b>${esc(p)}</b> ${n} kerusi`).join(" · ")}</p>`
    + (putusP.length ? `<p class="kecil">Diputuskan di Pusat: ${putusP.map((k) => `${esc(semuaKerusi().byKey[k].label)} → <b>${esc(R.k[k].pilih)}</b>`).join(", ")}</p>` : "")
    + (saya ? `<p>${saya.pilih === S.parti ? "✅" : "⚠️"} Kerusi anda <b>${esc(kerusiLabel())}</b> diberikan kepada <b>${esc(saya.pilih)}</b>${saya.pilih === S.parti ? ". Pemilihan calon dalam parti bermula." : ": anda tidak boleh menjadi calon gabungan di sini."}</p>` : "");
  log(`🤝 Agihan kerusi ${gab()} Negeri ${S.kerusi.nnama} dimuktamadkan Pusat: ${Object.entries(kira).map(([p, n]) => `${p} ${n}`).join(", ")}.`, "penting");
  modal("🤝 Keputusan Majlis Rundingan Kerusi", html);
}
function tamatFasaCalon() { S.rk.fasa = "siap"; log(`🗳️ Pemilihan calon dalam ${parti().id} bagi kerusi yang diperoleh selesai. Senarai calon akan diumumkan.`); }
function rkMingguan() {
  if (!adaParti() || S.prk || komponenGab().length < 2 || S.minggu >= S.prn) return;
  const perlu = S.prn - S.minggu <= 16 || sudahBubar();
  if (perlu && (!S.rk || S.rk.prn !== S.prn)) {
    mulaRK();
    if (S.prn - S.minggu <= 9) { tamatFasaNegeri(); tamatFasaPusat(); tamatFasaCalon(); } // pembubaran mengejut: rundingan dipercepat
    return;
  }
  const R = S.rk; if (!R || R.prn !== S.prn || S.minggu < R.tamat) return;
  if (R.fasa === "negeri") tamatFasaNegeri(); else if (R.fasa === "pusat") tamatFasaPusat(); else if (R.fasa === "calon") tamatFasaCalon();
}
// ---------- Tindakan pemain ----------
const kosRK = () => (S.rk?.fasa === "pusat" ? 5000 : 2000);
function rkAktif(key) { const R = S.rk; return R && R.prn === S.prn && (R.fasa === "negeri" || R.fasa === "pusat") && R.k[key]; }
function tegasKerusi(key) {
  const r = rkAktif(key); if (!r || !hadirRK(S.rk.fasa)) return;
  if (S.rk.fasa === "pusat" && r.putus !== "pusat") return toast("Kerusi ini sudah dimuktamadkan di peringkat Negeri.");
  if (!(S.parti in r.s)) return toast("Parti anda tidak menuntut kerusi ini.");
  if ((r.tegas[S.parti] || 0) >= 2) return toast("Anda sudah bertegas dua kali bagi kerusi ini.");
  if (!bayar(kosRK(), "sendiri")) return render();
  r.tegas[S.parti] = (r.tegas[S.parti] || 0) + 1;
  r.s[S.parti] *= 1.15 + lvl("rundingan") * 0.03 + S.pengaruh * 0.002;
  ubahHub(-1.5); xp("rundingan", 8); r.mengalah = false; nilaiKerusi(r);
  log(`✊ Anda bertegas dalam Majlis Rundingan: "${S.parti} mesti bertanding di ${semuaKerusi().byKey[key].label}!" (hubungan dengan komponen −1.5)`);
  simpan(); render();
}
function dataKerusi(key) {
  const r = rkAktif(key); if (!r || !hadirRK(S.rk.fasa) || r.data[S.parti] || !(S.parti in r.s)) return;
  if (!bayar(1000, "sendiri")) return render();
  r.data[S.parti] = true; r.s[S.parti] *= 1.1 + lvl("data") * 0.03;
  xp("data", 10); nilaiKerusi(r);
  log(`📊 Anda membentangkan data & fakta bagi ${semuaKerusi().byKey[key].label}: ${r.f[S.parti].join("; ")}.`);
  simpan(); render();
}
function mengalahKerusi(key) {
  const r = rkAktif(key); if (!r || !hadirRK(S.rk.fasa)) return;
  const lain = urutTuntut(r).find(([p]) => p !== S.parti); if (!lain) return;
  r.s[S.parti] = Math.min(r.s[S.parti], lain[1] * 0.5); r.mengalah = true; nilaiKerusi(r);
  ubahHub(3); tambahPengaruh(0.3);
  log(`🤝 ${S.parti} bertolak ansur: ${semuaKerusi().byKey[key].label} diserahkan kepada ${lain[0]} (hubungan +3).`);
  simpan(); render();
}
function lobiKerusiRK() {
  const R = S.rk, r = rkAktif(kunciKerusiSaya()); if (!r) return toast("Rundingan kerusi tidak aktif.");
  if (!(S.parti in r.s)) return toast("Parti anda tidak menuntut kerusi ini.");
  if (R.lobi >= 3) return toast("Lobi maksimum (3 kali).");
  if (!bayar(3000, "sendiri")) return render();
  R.lobi++; r.s[S.parti] *= 1.06 + lvl("rundingan") * 0.015 + lvl("rangkaian") * 0.01; nilaiKerusi(r);
  xp("rangkaian", 6); xp("rundingan", 4);
  log(`🤝 Anda melobi pimpinan ${S.parti} supaya mempertahankan tuntutan ke atas ${kerusiLabel()} (lobi ${R.lobi}/3).`);
  simpan(); render();
}
function lobiCalonRK() {
  const R = S.rk; if (!R || R.fasa !== "calon") return;
  if (R.k[kunciKerusiSaya()]?.pilih !== S.parti) return toast("Kerusi anda bukan milik parti anda dalam agihan ini.");
  if (R.lobiCalon >= 3) return toast("Lobi maksimum (3 kali).");
  if (!bayar(3000, "sendiri")) return render();
  R.lobiCalon++; xp("rangkaian", 6);
  log(`🙋 Anda melobi pimpinan ${S.parti} untuk dicalonkan di ${kerusiLabel()} (lobi ${R.lobiCalon}/3).`);
  simpan(); render();
}
// ---------- Paparan ----------
function barisKerusiRK(key, r, saya) {
  const k = semuaKerusi().byKey[key], u = urutTuntut(r), tot = u.reduce((a, b) => a + b[1], 0) || 1, R = S.rk;
  const hadir = hadirRK(R.fasa), aktif = (R.fasa === "negeri" || (R.fasa === "pusat" && r.putus === "pusat")) && hadir;
  let h = `<div class="info-kerusi${saya ? " saya" : ""}"><b>${esc(k.label)}</b> <span class="kecil">${k.jenis === "parlimen" ? "Parlimen" : "DUN"}</span> ${r.buntu ? `<span class="lencana">⚔️ direbut</span>` : ""}${r.putus === "pusat" ? ` <span class="lencana">🏛️ ke Pusat</span>` : ""} → <b>${esc(r.pilih)}</b>`;
  h += u.filter(([, v]) => v / tot >= 0.08).map(([p, v]) => `<div class="kecil">• <b>${esc(p)}</b> ${Math.round((v / tot) * 100)}%: ${esc(r.f[p].join("; "))}${v === u[0][1] || v >= u[0][1] * 0.8 ? ` — <i>"${esc(p)} mesti bertanding di sini!"</i>` : ""}${r.tegas[p] ? ` ✊×${r.tegas[p]}` : ""}${r.data[p] ? " 📊" : ""}</div>`).join("");
  if (aktif && S.parti in r.s) h += `<div class="baris"><button class="kecil" onclick="tegasKerusi('${key}')">✊ Tegas tuntut (${RM(kosRK())})</button>${r.data[S.parti] ? "" : `<button class="kecil kedua" onclick="dataKerusi('${key}')">📊 Bentang data (RM1,000)</button>`}${r.pilih === S.parti && r.buntu ? "" : ""}${u.length > 1 && r.pilih === S.parti ? `<button class="kecil kedua" onclick="mengalahKerusi('${key}')">🤝 Bertolak ansur</button>` : ""}</div>`;
  return h + `</div>`;
}
function kadRundinganKerusi() {
  const R = S.rk;
  if (!R || R.prn !== S.prn || !adaParti()) return komponenGab().length >= 2 && S.minggu < S.prn && !S.prk ? `<section class="kad"><h3>🤝 Majlis Rundingan Kerusi ${esc(gab())}</h3><p class="kecil">Rundingan agihan kerusi antara parti komponen bermula kira-kira 16 minggu sebelum hari mengundi (${tarikh(Math.max(S.minggu, S.prn - 16)).teks}), atau sebaik sahaja Parlimen/DUN dibubarkan.</p></section>` : "";
  const nama = { negeri: `Fasa 1: Majlis Rundingan Negeri ${S.kerusi.nnama}`, pusat: `Fasa 2: Majlis Rundingan Pusat ${R.gab}`, calon: `Fasa 3: Pemilihan calon dalam ${parti().id}`, siap: "Selesai" }[R.fasa];
  const kira = {}; Object.values(R.k).forEach((r) => (kira[r.pilih] = (kira[r.pilih] || 0) + 1));
  const kSaya = kunciKerusiSaya(), rSaya = R.k[kSaya];
  let h = `<section class="kad"><h3>🤝 Majlis Rundingan Kerusi ${esc(R.gab)} · Negeri ${esc(S.kerusi.nnama)}</h3><p><b>${esc(nama)}</b>${R.fasa !== "siap" ? ` · tamat ${tarikh(R.tamat).teks}` : ""}</p>
    <p class="kecil">${Object.keys(R.k).length} kerusi (Parlimen & DUN). Agihan semasa: ${Object.entries(kira).sort((a, b) => b[1] - a[1]).map(([p, n]) => `<b>${esc(p)}</b> ${n}`).join(" · ")}</p>
    <p class="kecil">${hadirRK(R.fasa) ? "✅ Anda <b>wakil parti</b> dalam majlis ini: bentang data, bertegas menuntut kerusi atau bertolak ansur (menjaga hubungan)." : R.fasa === "negeri" || R.fasa === "pusat" ? "Anda bukan ahli majlis ini. Anda boleh <b>melobi pimpinan</b> parti untuk mempertahankan kerusi anda." : ""}</p>`;
  if (rSaya && (R.fasa === "negeri" || R.fasa === "pusat") && !hadirRK(R.fasa) && S.parti in rSaya.s) h += `<button onclick="lobiKerusiRK()">🤝 Lobi pimpinan pertahankan ${esc(kerusiLabel())} (RM3,000) · ${R.lobi}/3</button>`;
  if (R.fasa === "calon" || R.fasa === "siap") {
    const milik = Object.entries(R.k).filter(([, r]) => r.pilih === S.parti);
    h += `<h4>Calon ${esc(parti().id)} (${milik.length} kerusi)</h4>`;
    h += milik.map(([key]) => `<div class="baris-s kecil"><span>${esc(semuaKerusi().byKey[key].label)}</span><span>${key === kSaya ? (R.fasa === "siap" ? "ditentukan semasa pembubaran" : "<b>anda / calon lain</b>") : esc(namaWatak(`calon|${S.prn}|${key}`))}</span></div>`).join("");
    if (R.fasa === "calon" && rSaya?.pilih === S.parti && !S.presiden) h += `<button onclick="lobiCalonRK()">🙋 Lobi untuk dicalonkan di ${esc(kerusiLabel())} (RM3,000) · ${R.lobiCalon}/3</button>`;
    if (rSaya && rSaya.pilih !== S.parti) h += `<p class="merah">⚠️ ${esc(kerusiLabel())} diberikan kepada ${esc(rSaya.pilih)}. Anda tidak boleh menjadi calon gabungan di kerusi ini.</p>`;
  }
  if (rSaya) h += `<h4>Kerusi anda</h4>` + barisKerusiRK(kSaya, rSaya, true);
  const lain = Object.entries(R.k).filter(([k]) => k !== kSaya), buntu = lain.filter(([, r]) => r.buntu || r.putus === "pusat");
  h += `<h4>Kerusi direbut / buntu (${buntu.length})</h4>` + (buntu.map(([k, r]) => barisKerusiRK(k, r)).join("") || `<p class="kecil">Tiada.</p>`);
  h += `<details><summary>Semua kerusi (${lain.length})</summary>${lain.map(([k, r]) => barisKerusiRK(k, r)).join("")}</details>`;
  return h + `</section>`;
}
// ---------- Pemilihan calon: ikut agihan kerusi ----------
{
  const _pc = pemilihanCalon;
  pemilihanCalon = function pemilihanCalon__rundingankerusi() {
    const R = S.rk, r = R && R.prn === S.prn ? R.k[kunciKerusiSaya()] : null;
    if (!r || !adaParti() || gab() === "BEBAS") return _pc.apply(this, arguments);
    if (R.fasa !== "siap") { if (R.fasa === "negeri") tamatFasaNegeri(); if (S.rk.fasa === "pusat") tamatFasaPusat(); tamatFasaCalon(); document.querySelectorAll(".modal").forEach((m) => m.remove()); }
    if (r.pilih !== S.parti) {
      S.calon = false;
      log(`Kerusi ${kerusiLabel()} diberikan kepada ${r.pilih} dalam rundingan ${gab()}; anda bukan calon.`, "buruk");
      modal("Pembubaran & Pencalonan", `<p>Hari mengundi ${esc(namaPR())}: <b>${tarikh(S.prn).teks}</b>.</p><p>⚠️ Dalam Majlis Rundingan Kerusi ${esc(gab())}, <b>${esc(kerusiLabel())}</b> diberikan kepada <b>${esc(r.pilih)}</b>. Anda tidak boleh menjadi calon gabungan di sini. Anda boleh membantu kempen rakan komponen, atau bertanding bebas (anda akan dipecat dari parti).</p>`);
      return;
    }
    // Kerusi milik parti sendiri: tiada potongan "berebut kerusi"; lobi calon menambah peluang
    const lama = ahliBlok, bonus = (R.lobiCalon || 0) * 7;
    const _p = S.pengaruh; S.pengaruh = clamp(S.pengaruh + bonus / 0.6, 0, 100);
    ahliBlok = (g) => (g === gab() ? [S.parti] : lama(g));
    try { _pc.apply(this, arguments); } finally { ahliBlok = lama; S.pengaruh = _p; }
  };
}
// ---------- Cangkuk ----------
{
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__rundingankerusi() { _tm.apply(this, arguments); rkMingguan(); };
  const _vp = vPRN;
  vPRN = function vPRN__rundingankerusi() { return kadRundinganKerusi() + _vp(); };
}
