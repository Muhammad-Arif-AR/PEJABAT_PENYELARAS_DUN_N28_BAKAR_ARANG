// ============================================================
// 1. MESYUARAT BULANAN SETIAP PERINGKAT: setiap badan yang pemain anggotai (induk/dewan/lajnah
//    di Kawasan, Negeri, Pusat, dan gabungan Kawasan→Pusat) bermesyuarat setiap bulan.
// 2. PEMBANGKANG MENEKAN KERAJAAN: dedah kesilapan kerajaan (bila-bila masa ada kesilapan) dan
//    desak pembubaran (hanya selepas penggal 3 tahun).
// 3. PEMBENTUKAN KERAJAAN NEGERI: pimpinan negeri mencadang rakan, Pusat membuat keputusan akhir
//    (dengan sebab yang dimaklumkan kepada pemain).
// ============================================================

// ---------- 1. Mesyuarat bulanan setiap peringkat ----------
const NAMA_LV = (lv) => (lv === "kawasan" ? S.kerusi.pnama : lv === "negeri" ? `Negeri ${S.kerusi.nnama}` : "Pusat");
const GANDA_LV = { cawangan: 0.8, kawasan: 1, negeri: 1.3, pusat: 1.6 };
function forumSaya() {
  const F = [], ada = new Set();
  if (!adaParti() || !templat()) return F;
  const utama = `kawasan|${S.pj?.sayap || "induk"}`; // diliputi Mesyuarat Bulanan sedia ada
  const tambah = (kunci, nama, lv, jenis, pengerusi) => { if (kunci === utama || ada.has(kunci)) return; ada.add(kunci); F.push({ kunci, nama, lv, jenis, pengerusi: !!pengerusi }); };
  const induk = sayap("induk"), p = parti().id;
  const namaSy = (sid, lv) => (sid === "induk" ? (lv === "pusat" ? `Jawatankuasa Kerja ${p} Pusat` : lv === "negeri" ? `Badan Perhubungan ${p} ${NAMA_LV(lv)}` : `Jawatankuasa ${induk.nama} ${S.kerusi.pnama}`) : typeof namaDewan === "function" ? namaDewan(sid, lv) : sid);
  // Kawasan: ketua sayap ialah ahli ex-officio mesyuarat induk; lantikan Kawasan juga ahli
  if (S.pj && S.pj.sayap !== "induk" && (S.pj.jaw === "ketua" || S.lantik?.kawasan)) tambah("kawasan|induk", `Mesyuarat ${namaSy("induk", "kawasan")}`, "kawasan", "parti", false);
  if (!S.pj && S.lantik?.kawasan) tambah("kawasan|induk", `Mesyuarat ${namaSy("induk", "kawasan")}`, "kawasan", "parti", false);
  // Jawatan Dewan (setiap peringkat)
  Object.values(jl().dewanLv || {}).forEach((r) => tambah(`${r.lv}|${r.s}`, `Mesyuarat ${namaSy(r.s, r.lv)}`, r.lv, "parti", false));
  // Lajnah / Biro
  Object.values(S.jl?.lajnah || {}).forEach((r) => r && tambah(`lajnah|${r.lv}|${r.l}`, `Mesyuarat ${r.nama}`, r.lv, "parti", /^Pengerusi|^Ketua/.test(r.nama)));
  // Cawangan
  if (S.jl?.caw) tambah("cawangan", `Mesyuarat Jawatankuasa Cawangan`, "cawangan", "parti", S.jl.caw.jaw === "ketua");
  // Negeri
  if (S.pjNegeri) tambah(`negeri|${S.pjNegeri.sayap}`, `Mesyuarat ${namaSy(S.pjNegeri.sayap, "negeri")}`, "negeri", "parti", S.pjNegeri.jaw === "ketua");
  if (ketuaNegeri() || S.lantik?.negeri || S.pjNegeri?.jaw === "ketua") tambah("negeri|induk", `Mesyuarat ${namaSy("induk", "negeri")}`, "negeri", "parti", ketuaNegeri());
  // Pusat
  if (S.pjPusat) tambah(`pusat|${S.pjPusat.sayap}`, `Mesyuarat ${namaSy(S.pjPusat.sayap, "pusat")}`, "pusat", "parti", S.pjPusat.jaw === "ketua");
  if (S.presiden || S.lantik?.pusat || S.pjPusat?.jaw === "ketua") tambah("pusat|induk", `Mesyuarat ${namaSy("induk", "pusat")}`, "pusat", "parti", S.presiden);
  // Gabungan Kawasan → Pusat
  if (komponenGab().length >= 2) ["kawasan", "negeri", "pusat"].forEach((lv) => {
    const pem = S.gabKerusi?.[lv]?.pemain, jg = S.jwtGab?.[lv];
    if (pem || jg) tambah(`gab|${lv}`, `Mesyuarat Jawatankuasa ${gab()} ${NAMA_LV(lv)}`, lv, "gab", pem);
  });
  return F;
}
function mesy2() { return (S.mesy2 ??= {}); }
function agendaBaru(f) {
  const pool = f.jenis === "gab" ? AGENDA_GAB : AGENDA_PARTI, lepas = mesy2()[f.kunci]?.a;
  let a; do { a = rint(0, pool.length - 1); } while (pool.length > 1 && a === lepas);
  mesy2()[f.kunci] = { a, siap: false, bulan: `${tarikh().tahun}-${tarikh().bulan}` };
}
function mesy2Bulanan() {
  const F = forumSaya(), M = mesy2();
  F.forEach((f) => {
    const m = M[f.kunci];
    if (m && !m.siap) { rekodMesy(f.nama, agM(m, f.jenis === "gab" ? AGENDA_GAB : AGENDA_PARTI)?.t || "", "", false); tambahPengaruh(-0.5); log(`📋 Anda tidak menghadiri ${f.nama} bulan lepas (pengaruh −0.5).`, "buruk"); }
    agendaBaru(f);
  });
  Object.keys(M).forEach((k) => { if (!F.some((f) => f.kunci === k)) delete M[k]; });
  if (F.length) log(`📋 ${F.length} mesyuarat bulanan lain menunggu anda (${F.map((f) => f.nama).join("; ")}). Lihat menu Politik → Mesyuarat.`);
}
function pilihAgenda2(kunci, n) {
  const f = forumSaya().find((x) => x.kunci === kunci), m = mesy2()[kunci]; if (!f || !m || m.siap) return;
  const ag = agM(m, f.jenis === "gab" ? AGENDA_GAB : AGENDA_PARTI), p = ag.p[n], k = p.kesan || {};
  if (k.tabung < 0 && adaTabungParti() && (S.tabung[unitTabung()] || 0) < -k.tabung) return toast(`${namaUnit(unitTabung())} tidak cukup.`);
  if (p.kos && !bayar(p.kos, "sendiri")) return render();
  const g = (GANDA_LV[f.lv] || 1) * (f.pengerusi ? 1.5 : 1);
  terapKesan(k, g);
  if (p.hub) ubahHub(p.hub);
  if (p.skill) xp(p.skill, 8);
  tambahPengaruh(0.3 * (GANDA_LV[f.lv] || 1)); xp("rangkaian", 4); xp("kepimpinan", 2);
  m.siap = true; m.keputusan = p.t; rekodMesy(f.nama, ag.t, p.t);
  log(`📋 ${f.nama}: "${ag.t}" → ${p.t}.`, "baik");
  simpan(); render();
}
function kadMesyuaratLain() {
  const F = forumSaya(); if (!F.length) return "";
  const M = mesy2();
  return F.map((f) => {
    if (!M[f.kunci]) agendaBaru(f);
    const m = M[f.kunci], ag = agM(m, f.jenis === "gab" ? AGENDA_GAB : AGENDA_PARTI);
    if (m.siap) return "";
    let h = `<section class="kad"><h3>📋 ${esc(f.nama)}</h3><p class="kecil">Mesyuarat bulanan peringkat ${esc(f.lv)}. ${f.pengerusi ? "Anda <b>pengerusi</b> (kesan 1.5×). " : ""}Kesan ${GANDA_LV[f.lv] > 1 ? `${GANDA_LV[f.lv]}× (peringkat lebih tinggi)` : "biasa"}${f.jenis === "gab" ? " · menjejaskan hubungan dengan komponen" : ""}.</p><p><b>Agenda:</b> ${esc(ag.t)}</p>`;
    if (m.siap) h += `<p class="hijau">✅ Keputusan: ${esc(m.keputusan)}</p>`;
    else h += ag.p.map((p, n) => `<button class="pilihan" onclick="pilihAgenda2('${f.kunci}',${n})">${esc(p.t)}${p.kos ? ` <span class="kecil">(${RM(p.kos)})</span>` : ""}<br><span class="kecil">${esc(teksKesan(p.kesan)) || "tiada kesan besar"}${p.hub ? ` · hubungan ${p.hub > 0 ? "+" : ""}${p.hub}` : ""}</span></button>`).join("");
    return h + `</section>`;
  }).join("");
}
const mesy2Tertunggak = () => forumSaya().filter((f) => mesy2()[f.kunci] && !mesy2()[f.kunci].siap);

// ---------- 2. Pembangkang menekan kerajaan ----------
const SILAP_KERAJAAN = [
  "Kerajaan gagal menangani banjir, mangsa terkandas berhari-hari", "Projek mega lewat siap dan kos melambung", "Laporan Ketua Audit Negara dedah pembaziran besar",
  "Menteri / Exco membuat kenyataan menghina rakyat", "Dasar baharu ditarik balik selepas bantahan rakyat (U-turn)", "Pemimpin kerajaan disiasat SPRM",
  "Harga barang naik, bantuan kerajaan lewat disalurkan", "Tender projek diberi tanpa rundingan terbuka", "Bekalan air terputus seminggu tanpa penjelasan",
  "Pemberian tanah kerajaan kepada syarikat kroni didedahkan", "Bajet dibentangkan tanpa peruntukan untuk luar bandar", "Kerajaan mungkir janji manifesto utama",
];
function jurisPembangkang() {
  if (!adaParti()) return [];
  const L = [];
  if (S.adun && !kerajaanNegeri()) L.push(idJurisSaya());
  if (S.presiden && !kerajaanPusat().includes(gab()) && !L.includes("pusat")) L.push("pusat");
  return L.filter((id) => juris(id) && juris(id).kerajaan?.length);
}
function tekanData(id) { S.tekan ??= {}; return (S.tekan[id] ??= { lemah: 0, silap: null }); }
function pembangkangMingguan() {
  jurisPembangkang().forEach((id) => {
    const T = tekanData(id);
    T.lemah = Math.max(0, T.lemah - 0.5);
    if (T.silap && S.minggu > T.silap.sampai) T.silap = null;
    if (!T.silap && Math.random() < 0.08) {
      T.silap = { t: pick(SILAP_KERAJAAN), w: S.minggu, sampai: S.minggu + 4 };
      log(`⚠️ Kesilapan kerajaan (${namaJuris(id)}): ${T.silap.t}. Pembangkang boleh menekan kerajaan dalam menu Kerajaan.`, "penting");
    }
  });
}
function dedahSilap(id) {
  const T = tekanData(id); if (!T.silap) return;
  if (!bayar(3000, "sendiri")) return render();
  const v = 8 + lvl("pidato") * 1.2 + lvl("media") * 0.8 + S.pengaruh * 0.05;
  T.lemah = clamp(T.lemah + v, 0, 100);
  const N = nasional(); juris(id).kerajaan.forEach((g) => { if (GAB_UTAMA.includes(g)) N.swing[g] = clamp((N.swing[g] || 0) - 0.3, -10, 10); });
  tambahPengaruh(1); S.viral = clamp(S.viral + 2, -50, 50); xp("pidato", 8); xp("media", 6);
  log(`📣 Anda mendedahkan "${T.silap.t}" dan menekan kerajaan (${namaJuris(id)}). Kerajaan semakin lemah (${Math.round(T.lemah)}/100).`, "baik");
  T.silap = null; simpan(); render();
}
const peluangBubar = (id) => clamp(4 + tekanData(id).lemah * 0.55 + S.pengaruh * 0.12 + lvl("pidato") * 1.5 + lvl("rundingan") * 1.5, 3, 65);
function desakBubar(id) {
  const J = juris(id); if (!J || J.tarikh != null) return;
  if (umurPenggal(id) < PENGGAL_MIN) return toast("Desakan bubar hanya selepas penggal 3 tahun.");
  if (sejukLagi("desakBubar_" + id, 6)) return render();
  if (!bayar(10000, "sendiri")) { delete S.cd["desakBubar_" + id]; return render(); }
  const p = peluangBubar(id), T = tekanData(id);
  xp("pidato", 10); xp("rundingan", 8);
  if (Math.random() * 100 < p) {
    J.tarikh = S.minggu + TEMPOH_KEMPEN + 1;
    if (id === idJurisSaya()) segerakPRN();
    log(`🏛️ Desakan pembangkang berjaya! ${id === "pusat" ? "Parlimen" : "DUN " + cariNegeri(id).nama} dibubarkan. Hari mengundi: ${tarikh(J.tarikh).teks}.`, "baik penting");
    modal("🏛️ Pembubaran", `<p>Tekanan berterusan pembangkang berjaya: kerajaan bersetuju membubarkan <b>${id === "pusat" ? "Parlimen" : "DUN " + esc(cariNegeri(id).nama)}</b>.</p><p>Hari mengundi: <b>${tarikh(J.tarikh).teks}</b>.</p>`);
    T.lemah = 0;
  } else { T.lemah = clamp(T.lemah + 3, 0, 100); log(`❌ Kerajaan (${namaJuris(id)}) menolak desakan untuk bubar (peluang ${Math.round(p)}%).`, "buruk"); }
  simpan(); render();
}
function kadPembangkang(hanya) {
  const L = jurisPembangkang().filter((id) => !hanya || (hanya === "pusat") === (id === "pusat")); if (!L.length) return "";
  return L.map((id) => {
    const J = juris(id), T = tekanData(id), umur = umurPenggal(id), boleh = umur >= PENGGAL_MIN;
    let h = `<section class="kad"><h3>📣 Pembangkang: Tekan Kerajaan · ${esc(namaJuris(id))}</h3><p class="kecil">Kerajaan: <b>${esc(J.kerajaan.join(" + "))}</b> · penggal ${Math.floor(umur / 52)} tahun ${umur % 52} minggu · kelemahan kerajaan <b>${Math.round(T.lemah)}/100</b></p>`;
    if (J.tarikh != null) return h + `<p>🗳️ Sudah dibubarkan. Hari mengundi ${tarikh(J.tarikh).teks}.</p></section>`;
    h += T.silap ? `<div class="info-kerusi"><b>⚠️ Kesilapan kerajaan:</b> ${esc(T.silap.t)}<br><span class="kecil">Peluang menekan sehingga ${tarikh(T.silap.sampai).teks}.</span><div class="baris"><button onclick="dedahSilap('${id}')">📣 Dedah & tekan kerajaan (RM3,000)</button></div></div>`
      : `<p class="kecil">Tiada kesilapan kerajaan buat masa ini. Pembangkang hanya boleh menekan untuk melemahkan kerajaan apabila kerajaan melakukan kesilapan.</p>`;
    h += boleh ? `<div class="baris"><button class="kedua" onclick="desakBubar('${id}')">🏛️ Desak kerajaan bubar ${id === "pusat" ? "Parlimen" : "DUN"} (RM10,000) · peluang ~${Math.round(peluangBubar(id))}%</button>${labelCd("desakBubar_" + id, 6)}</div><p class="kecil">Kerajaan yang lemah (banyak kesilapan didedahkan) lebih mudah tunduk pada desakan bubar.</p>`
      : `<p class="kecil">🔒 Desakan bubar hanya boleh dibuat selepas penggal mencapai 3 tahun (${tarikh(J.mula + PENGGAL_MIN).teks}). Sebelum itu, tekan kerajaan apabila mereka melakukan kesilapan untuk melemahkannya.</p>`;
    return h + `</section>`;
  }).join("");
}

// ---------- 3. Pembentukan kerajaan negeri: keputusan akhir di Pusat ----------
function skorPusat(F, c, R) {
  const fed = kerajaanPusat(), perlu = Math.floor(R.jumlah / 2) + 1, sebab = [], sr = serasi(F, c), n = kerusiGabung(R) + (R.kiraan[c] || 0);
  let s = sr * 0.6; sebab.push(`keserasian dasar ${F}–${c} ${Math.round(sr * 100)}%`);
  if (fed.includes(F) && fed.includes(c)) { s += 0.35; sebab.push(`${c} rakan dalam Kerajaan Persekutuan`); }
  else if (fed.includes(c) !== fed.includes(F)) { s -= 0.1; sebab.push(`${c} di pihak berlawanan di peringkat Persekutuan`); }
  if (n >= perlu) { s += 0.15; sebab.push(`cukup majoriti bersama ${c} (${n}/${R.jumlah})`); } else sebab.push(`belum cukup majoriti walaupun dengan ${c} (${n}/${R.jumlah})`);
  return { c, s, sebab };
}
function pilihanPusat(F, R) { return calonRakan(R).map((c) => skorPusat(F, c, R)).sort((a, b) => b.s - a.s)[0] || null; }
const pemimpinPusatSaya = () => !!(S.presiden || S.gabKerusi?.pusat?.pemain);
{
  const _cr = calonRakan;
  calonRakan = function calonRakan__majlis(R) { return _cr(R).filter((c) => !(R.pusatTolak || []).includes(c)); };
}
// Salinan langkahRunding: untuk DUN negeri, cadangan negeri mesti diluluskan Pusat gabungan itu
langkahRunding = function langkahRunding__majlis(id) {
  const N = nasional(), R = N.runding?.[id]; if (!R) return;
  const perlu = Math.floor(R.jumlah / 2) + 1;
  for (let guard = 0; guard < 40; guard++) {
    const F = R.urut[R.f];
    if (kerusiGabung(R) >= perlu) return selesaiRunding(id, R.gabung, false);
    if (R.jemput) return;
    if (!R.auto && F === gab() && pemainRunding(id)) return;
    let c = calonRakan(R)[0];
    if (!c) { pindahGiliran(id); if (!N.runding?.[id]) return; continue; }
    if (id !== "pusat") {
      const P = pilihanPusat(F, R);
      if (!P || P.s < 0.12) { nota(id, `🏛️ Pusat ${F} tidak membenarkan ${F} negeri bergabung dengan ${c}: ${(P || skorPusat(F, c, R)).sebab.join("; ")}`); R.tolak.push(c); continue; }
      nota(id, P.c === c ? `🏛️ Negeri ${F} mencadangkan ${c}; Pusat ${F} bersetuju kerana ${P.sebab.join("; ")}` : `🏛️ Negeri ${F} mencadangkan ${c}, tetapi Pusat ${F} memilih ${P.c} kerana ${P.sebab.join("; ")}`);
      c = P.c;
    }
    if (!R.auto && c === gab() && pemainRunding(id)) { R.jemput = F; return; }
    const p = peluangTerima(id, F, c, R);
    if (Math.random() < p) { R.gabung.push(c); nota(id, `✅ ${c} menerima pelawaan ${F}`); }
    else { R.tolak.push(c); nota(id, `❌ ${c} menolak pelawaan ${F}`); }
  }
};
// Pemain (pimpinan negeri) mencadang rakan: Pusat mesti meluluskan dahulu
{
  const _jg = jemputGab;
  jemputGab = function jemputGab__majlis(id, c) {
    const R = nasional().runding?.[id];
    if (!R || id === "pusat" || pemimpinPusatSaya()) return _jg(id, c);
    const P = skorPusat(gab(), c, R), best = pilihanPusat(gab(), R);
    const lulus = clamp(0.25 + P.s + lvl("rundingan") * 0.02, 0.05, 0.95) * (best && best.c !== c ? 0.6 : 1);
    if (Math.random() < lulus) { nota(id, `🏛️ Pusat ${gab()} meluluskan cadangan negeri bergabung dengan ${c}: ${P.sebab.join("; ")}`); log(`🏛️ Pusat ${gab()} meluluskan cadangan anda untuk berunding dengan ${c}.`, "baik"); return _jg(id, c); }
    (R.pusatTolak ??= []).push(c);
    nota(id, `🏛️ Pusat ${gab()} menolak cadangan negeri bergabung dengan ${c}`);
    log(`❌ Pusat ${gab()} tidak meluluskan gabungan dengan ${c} di ${namaJuris(id)}.`, "buruk");
    modal("🏛️ Keputusan Pusat", `<p>Pusat ${esc(gab())} <b>tidak meluluskan</b> cadangan pimpinan negeri untuk bergabung dengan <b>${esc(c)}</b>.</p><p class="kecil">Pertimbangan Pusat: ${esc(P.sebab.join("; "))}.</p>${best && best.c !== c ? `<p>Pusat lebih cenderung kepada <b>${esc(best.c)}</b> kerana ${esc(best.sebab.join("; "))}.</p>` : ""}`);
    simpan(); render();
  };
}
function kadPusatRunding() {
  const N = nasional();
  return Object.keys(N.runding || {}).filter((id) => id !== "pusat" && N.runding[id].urut[N.runding[id].f] === gab() && pemainRunding(id)).map((id) => {
    const R = N.runding[id], best = pilihanPusat(gab(), R);
    return `<section class="kad"><h3>🏛️ Pandangan Pusat ${esc(gab())} · ${esc(namaJuris(id))}</h3><p class="kecil">Pimpinan negeri mencadangkan rakan; <b>keputusan akhir di tangan Pusat</b>${pemimpinPusatSaya() ? " (anda pimpinan Pusat: cadangan anda terus diluluskan)" : ""}.</p>${best ? `<p>Pilihan Pusat: <b>${esc(best.c)}</b> — ${esc(best.sebab.join("; "))}.</p>` : "<p>Tiada rakan yang sesuai.</p>"}${(R.pusatTolak || []).length ? `<p class="kecil merah">Ditolak Pusat: ${esc(R.pusatTolak.join(", "))}</p>` : ""}</section>`;
  }).join("");
}
// Maklumkan pemain sebab gabungan kerajaan negeri dipilih
{
  const _sr = selesaiRunding;
  selesaiRunding = function selesaiRunding__majlis(id, gabs, minoriti) {
    const N = nasional(), R = N.runding?.[id], rekW = R?.rekW;
    _sr(id, gabs, minoriti);
    if (_dalamPilihanRaya || id === "pusat" || !(gabs.includes(gab()) || id === S.kerusi.nid)) return;
    const rek = N.rekod.find((x) => x.id === id && x.w === rekW);
    modal(`🏛️ Kerajaan ${esc(namaJuris(id).replace(/ \(PRN\)/, ""))}`, `<p>Kerajaan ${minoriti ? "minoriti " : ""}dibentuk oleh <b>${esc(gabs.join(" + "))}</b>.</p>${rek?.langkah?.length ? `<p><b>Proses & sebab keputusan:</b></p><ul class="kecil">${rek.langkah.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}`);
  };
}

// ---------- Cangkuk ----------
{
  const _mp = mingguanParti;
  mingguanParti = function mingguanParti__majlis(bulanBaru) { _mp.apply(this, arguments); if (bulanBaru) mesy2Bulanan(); };
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__majlis() { _tm.apply(this, arguments); pembangkangMingguan(); };
  const _vk = vKerajaan;
  vKerajaan = function vKerajaan__majlis() { return _vk(); }; // kad pembangkang & rundingan pusat kini dalam subtab Negeri / Persekutuan
  const _pp = perkaraPenting;
  perkaraPenting = function perkaraPenting__majlis() {
    const L = _pp();
    const t = S && adaParti() ? mesy2Tertunggak() : [];
    if (t.length) L.push({ t: `📋 ${t.length} mesyuarat bulanan lain belum diputuskan (${t.map((f) => f.nama).join("; ")})`, go: "TAB='parti';SUBTAB['parti']='mesyuarat';" });
    return L;
  };
}
