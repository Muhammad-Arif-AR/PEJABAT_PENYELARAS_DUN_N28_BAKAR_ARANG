// ============================================================
// Lantikan berasaskan kualiti calon, satu jawatan utama seorang,
// nama ahli PAS (Melayu Islam) & syarat Presiden PAS.
// ============================================================

// ---------- Nama ahli parti ----------
// Ahli PAS mesti Melayu Islam: nama Melayu sahaja.
function kaumParti() { return adaPAS() ? "melayu" : KEKUATAN_PARTI[parti().id]?.kaum || "campur"; }

// ---------- Kualiti calon ----------
const KUALITI = [
  { id: "pentadbiran", nama: "Pentadbiran", ikon: "🗂️" },
  { id: "kewangan", nama: "Kewangan", ikon: "💰" },
  { id: "strategi", nama: "Strategi & Pilihan Raya", ikon: "♟️" },
  { id: "komunikasi", nama: "Komunikasi & Media", ikon: "📢" },
  { id: "kepimpinan", nama: "Kepimpinan", ikon: "🧭" },
];
// Jawatan → kualiti yang diperlukan
const KUALITI_JAWATAN = { su: "pentadbiran", bendahari: "kewangan", pengarah: "strategi", penerangan: "komunikasi", ketua: "kepimpinan", timbalan: "kepimpinan", ajk: null };
const NAMA_PERANAN = { pentadbiran: "Setiausaha", kewangan: "Bendahari", strategi: "Pengarah Pilihan Raya", komunikasi: "Ketua Penerangan", kepimpinan: "Ketua / Timbalan" };
const FAKTOR_LANTIK = { pusat: 1.5, negeri: 1, kawasan: 0.6 };

// Kumpulan calon bagi penggal semasa (tetap sepanjang penggal; sama di semua peringkat yang anda pimpin)
function calonLantik() {
  const kunci = `${parti().id}|${S.pemilihan}|${S.kerusi.nid}`;
  if (calonLantik._k === kunci) return calonLantik._c;
  const r = rawakB(benih("calon|" + kunci)), nama = new Set(), c = [];
  for (let i = 0; c.length < 16 && i < 80; i++) {
    const n = namaWatak(`calon|${kunci}|${i}`, adaPAS() ? "L" : undefined);
    if (nama.has(n)) continue;
    nama.add(n);
    const utama = KUALITI[c.length % KUALITI.length].id; // setiap calon ada satu kekuatan utama
    const q = {};
    KUALITI.forEach((k) => (q[k.id] = k.id === utama ? 6 + Math.floor(r() * 5) : 2 + Math.floor(r() * 5)));
    if (r() < 0.25) { const k2 = pilihR(r, KUALITI).id; q[k2] = Math.max(q[k2], 6 + Math.floor(r() * 3)); } // sesetengah serba boleh
    c.push({ nama: n, q });
  }
  calonLantik._k = kunci; calonLantik._c = c;
  return c;
}
function calonByNama(n) { return calonLantik().find((c) => c.nama === n); }
function terbaikCalon(c) { return KUALITI.reduce((a, k) => (c.q[k.id] > c.q[a] ? k.id : a), KUALITI[0].id); }
// Markah kesesuaian 1–10 untuk jawatan tertentu (nama lama yang tiada dalam senarai dianggap sederhana, 5)
function kesesuaian(nama, id) {
  const c = calonByNama(nama); if (!c) return 5;
  const k = KUALITI_JAWATAN[id];
  return k ? c.q[k] : Math.round(KUALITI.reduce((a, x) => a + c.q[x.id], 0) / KUALITI.length);
}
function labelSesuai(f) { return f >= 9 ? "Sangat sesuai" : f >= 7 ? "Sesuai" : f >= 5 ? "Sederhana" : f >= 3 ? "Kurang sesuai" : "Tidak sesuai"; }
function warnaSesuai(f) { return f >= 7 ? "hijau" : f >= 5 ? "" : "merah"; }

// Kesan mingguan seorang pelantik mengikut jawatan & kesesuaian: f = -0.8 (tidak sesuai) … +1 (sangat sesuai)
function kesanLantikan(lv, id, nama, laksana) {
  const fit = kesesuaian(nama, id), f = (fit - 5) / 5, F = FAKTOR_LANTIK[lv] || 1, s = (v) => (v >= 0 ? "+" : "") + v;
  const peng = +(0.06 * f * F).toFixed(2);
  let teks = [];
  const K = KUALITI_JAWATAN[id];
  if (K === "pentadbiran") {
    teks.push(`pengaruh ${s(peng)}`, f >= 0 ? `+${Math.round(3 * f * F)} XP Pentadbiran` : `urusan parti lambat (integriti ${s(+(0.08 * f).toFixed(2))})`);
    if (laksana) { tambahPengaruh(peng); if (f > 0) xp("pentadbiran", Math.round(3 * f * F)); else S.integ = clamp(S.integ + 0.08 * f, 0, 100); }
  } else if (K === "kewangan") {
    const d = Math.round(1500 * f * F);
    teks.push(f >= 0 ? `tabung parti +${RM(d)}` : `ketirisan wang (integriti ${s(+(0.15 * f).toFixed(2))})`);
    if (laksana) { if (d > 0) masukDana(d, "urusan Bendahari", true); else S.integ = clamp(S.integ + 0.15 * f, 0, 100); }
  } else if (K === "strategi") {
    const b = +(0.012 * f * F).toFixed(3);
    teks.push(`sokongan semua DM ${s(b)}%`, `pengaruh ${s(peng)}`);
    if (laksana) { kesanSemua(b); tambahPengaruh(peng); }
  } else if (K === "komunikasi") {
    const b = +(0.008 * f * F).toFixed(3);
    teks.push(`sokongan semua DM ${s(b)}%`, `pengaruh ${s(+(peng * 1.2).toFixed(2))}`);
    if (laksana) { kesanSemua(b); tambahPengaruh(peng * 1.2); }
  } else if (K === "kepimpinan") {
    teks.push(`pengaruh ${s(+(peng * 1.5).toFixed(2))}`, f >= 0 ? `+${Math.round(2 * f * F)} XP Kepimpinan` : "perpecahan dalaman");
    if (laksana) { tambahPengaruh(peng * 1.5); if (f > 0) xp("kepimpinan", Math.round(2 * f * F)); }
  } else {
    teks.push(`pengaruh ${s(+(peng * 0.5).toFixed(2))}`);
    if (laksana) tambahPengaruh(peng * 0.5);
  }
  return { fit, teks: teks.join(", ") + " seminggu" };
}

// Siapa sudah memegang jawatan utama (satu orang, satu jawatan)
function pegangJawatan(nama, kecualiLv, kecualiId) {
  for (const lv of Object.keys(S.barisan || {}))
    for (const [id, n] of Object.entries(S.barisan[lv] || {}))
      if (n === nama && !(lv === kecualiLv && id === kecualiId)) return namaLantik(lv, id);
  return "";
}

// ---------- UI ----------
function barKualiti(c, sorot) {
  return KUALITI.map((k) => `<div class="baris-s kecil"><span>${k.ikon} ${k.nama}${k.id === sorot ? " <b>(diperlukan)</b>" : ""}</span><span><span class="bar-q"><span style="width:${c.q[k.id] * 10}%"></span></span> ${c.q[k.id]}/10</span></div>`).join("");
}
function barisLantikNPC(lv, sl) {
  const kini = S.barisan[lv]?.[sl.id] || "";
  const ops = calonLantik().map((c) => {
    const lain = pegangJawatan(c.nama, lv, sl.id), fit = kesesuaian(c.nama, sl.id);
    return `<option value="${esc(c.nama)}" ${c.nama === kini ? "selected" : ""} ${lain ? "disabled" : ""}>${esc(c.nama)} — ${fit}/10${lain ? ` (sudah: ${esc(lain)})` : ` · terbaik: ${NAMA_PERANAN[terbaikCalon(c)]}`}</option>`;
  });
  if (kini && !calonByNama(kini)) ops.unshift(`<option selected value="${esc(kini)}">${esc(kini)} — 5/10</option>`);
  let h = `<div class="baris-lantik"><span class="kecil">${esc(namaLantik(lv, sl.id))}${KUALITI_JAWATAN[sl.id] ? ` <span class="kecil">(perlu ${KUALITI.find((k) => k.id === KUALITI_JAWATAN[sl.id]).nama})</span>` : ""}</span><select onchange="pratontonLantik('${lv}','${sl.id}',this.value)"><option value="">— pilih calon —</option>${ops.join("")}</select></div>`;
  if (kini) {
    const k = kesanLantikan(lv, sl.id, kini);
    h += `<p class="kecil ${warnaSesuai(k.fit)}" style="margin:-4px 0 8px">↳ ${esc(kini)}: kesesuaian ${k.fit}/10 (${labelSesuai(k.fit)}) — ${esc(k.teks)}</p>`;
  }
  return h;
}
function pratontonLantik(lv, id, nama) {
  if (!nama) { if (S.barisan[lv]?.[id]) { log(`🧑‍💼 ${S.barisan[lv][id]} dilucutkan daripada jawatan ${namaLantik(lv, id)}.`); delete S.barisan[lv][id]; simpan(); } return render(); }
  const lain = pegangJawatan(nama, lv, id);
  if (lain) { toast(`${nama} sudah memegang jawatan ${lain}. Seorang hanya boleh memegang satu jawatan utama.`); return render(); }
  const c = calonByNama(nama), k = kesanLantikan(lv, id, nama), K = KUALITI_JAWATAN[id];
  let html = `<p>Lantik <b>${esc(nama)}</b> sebagai <b>${esc(namaLantik(lv, id))}</b>?</p>`;
  if (c) {
    html += barKualiti(c, K);
    const best = terbaikCalon(c);
    if (K && best !== K && c.q[best] > c.q[K]) html += `<p class="merah">⚠️ Kualiti utama beliau ialah <b>${KUALITI.find((x) => x.id === best).nama}</b> — lebih sesuai sebagai <b>${NAMA_PERANAN[best]}</b>, bukan jawatan ini.</p>`;
  }
  html += `<p class="${warnaSesuai(k.fit)}"><b>Kesesuaian: ${k.fit}/10 (${labelSesuai(k.fit)})</b></p><p>Jangkaan kesan jika dikekalkan: <b>${esc(k.teks)}</b>.</p>`;
  modal("🧑‍💼 Pratonton Lantikan", html, [["Lantik", () => lantikNPC(lv, id, nama)], ["Batal", () => render()]]);
}

// Kesan mingguan semua barisan yang dilantik pemain
function lantikanMingguan() {
  peringkatPimpin().forEach((p) => p.slot.forEach((sl) => { const n = S.barisan?.[p.lv]?.[sl.id]; if (n) kesanLantikan(p.lv, sl.id, n, true); }));
}

// ---------- Syarat Presiden PAS ----------
// Presiden PAS wajib ulama: PhD dalam KEDUA-DUA bidang agama & kemahiran Agama yang tinggi.
const MIN_AGAMA_PRESIDEN = 9;
function sebabTakLayakPresiden() { return adaPAS() ? sebabUlamaPresiden() : ""; }
function sebabUlamaPresiden() {
  if (S.agama === "bukan") return "Presiden PAS wajib ulama beragama Islam";
  const ij = ijazahSaya(), kurang = BIDANG_AGAMA.filter((b) => !ij.includes("phd_" + b));
  if (kurang.length) return "Presiden PAS (dan parti bertemplat PAS) wajib ulama dengan PhD dalam kedua-dua bidang agama (Pengajian Islam DAN Dakwah & Kepimpinan Islam)";
  if (lvl("agama") < MIN_AGAMA_PRESIDEN) return `Presiden PAS wajib berkemahiran tinggi dalam agama (Agama tahap ${MIN_AGAMA_PRESIDEN})`;
  return "";
}
const jawPresiden = (pj) => pj && pj.sayap === "induk" && pj.jaw === "ketua";

// ---------- Ahli bersekutu PAS (bukan Islam) ----------
// Hanya layak dalam DHPP: tiada tawaran lantikan induk, Lajnah, Cawangan, Majlis Syura atau jawatan khas.
(function () {
  const sekat = (fn) => function () { if (bukanIslamPAS()) return toast("Ahli bersekutu (bukan Islam) hanya boleh memegang jawatan dalam DHPP."); return fn.apply(this, arguments); };
  ["mohonLajnah", "mohonCaw", "mohonSyura", "mohonKhas"].forEach((f) => { if (typeof window[f] === "function") window[f] = sekat(window[f]); });
  const _bt = buatTawaran; buatTawaran = function () { if (bukanIslamPAS()) { S.tawaran = []; return; } return _bt.apply(this, arguments); };
  const _md = mohonDewan; mohonDewan = function () { const s = sayap($("#dw-sayap")?.value); if (s && !layakSayap(s)) return toast("Tidak layak: " + sebabTakLayak(s) + "."); return _md.apply(this, arguments); };
})();
