// ============================================================
// KERUSI: JALAN KE PUTRAJAYA — game simulasi politik Malaysia
// Pemain boleh mula di mana-mana kerusi DUN/Parlimen di Malaysia.
// ============================================================

const SIMPAN = "gpm_malaysia_v2";
const MULA = new Date(2027, 0, 4); // Isnin pertama 2027

let DM = []; // Daerah Mengundi kerusi pemain (dibina selepas data negeri dimuat)

// ---------- Kerusi & data ----------
function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function kaumNorm(k) {
  const o = { melayu: +k?.melayu || 0, cina: +k?.cina || 0, india: +k?.india || 0, lain: +k?.lain || 0 };
  const t = o.melayu + o.cina + o.india + o.lain || 1;
  Object.keys(o).forEach((x) => (o[x] = (o[x] / t) * 100));
  return o;
}
function cariNegeri(id) { return MALAYSIA.find((n) => n.id === id); }
function cariKerusi(nid, pkod, dkod) {
  const n = cariNegeri(nid), p = n.parlimen.find((x) => x.kod === pkod);
  const d = dkod ? p.dun.find((x) => x.kod === dkod) : null;
  return { n, p, d };
}
function muatDM(nid) {
  return new Promise((ok, gagal) => {
    if (DM_DATA[nid]) return ok();
    const sc = document.createElement("script");
    sc.src = `data/dm/${nid}.js`; sc.onload = () => ok(); sc.onerror = () => gagal(new Error("Data DM gagal dimuat"));
    document.body.appendChild(sc);
  });
}
// Bina senarai DM. Pemilih & kaum setiap DM = anggaran daripada data kerusi.
function binaDM() {
  const K = S.kerusi;
  const senarai = DM_DATA[K.nid][K.pkod + "|" + (K.dkod || "-")] || [];
  const kk = kaumNorm(K.kaum);
  const w = senarai.map(([kod]) => 0.7 + hash(kod) * 0.6);
  const tw = w.reduce((a, b) => a + b, 0) || 1;
  DM = senarai.map(([kod, nama, pusat], i) => {
    const v = {};
    ["melayu", "cina", "india", "lain"].forEach((k, j) => (v[k] = kk[k] * (0.55 + hash(kod + k) * 0.9)));
    const kaum = kaumNorm(v);
    Object.keys(kaum).forEach((k) => (kaum[k] = Math.round(kaum[k])));
    return { kod, nama, pusat, pemilih: Math.round((K.pemilih || senarai.length * 2500) * w[i] / tw), kaum };
  });
  if (!S.bonus || S.bonus.length !== DM.length) S.bonus = DM.map(() => 0);
}
const jenisKerusi = () => (S.kerusi.dkod ? "dun" : "parlimen");
const wakil = () => (jenisKerusi() === "dun" ? "ADUN" : "Ahli Parlimen");
const kerusiLabel = () => (S.kerusi.dkod ? `${S.kerusi.dkod} ${S.kerusi.dnama}` : `${S.kerusi.pkod} ${S.kerusi.pnama}`);
const namaPR = () => (jenisKerusi() === "dun" ? `PRN ${S.kerusi.nnama}` : "PRU16");
function isi(t) {
  return String(t).replace(/\{negeri\}/g, S.kerusi.nnama).replace(/\{kawasan\}/g, S.kerusi.pnama)
    .replace(/\{kerusi\}/g, S.kerusi.dnama || S.kerusi.pnama)
    .replace(/\{dm1\}/g, DM[0]?.nama || "taman").replace(/\{dm2\}/g, DM[Math.min(1, DM.length - 1)]?.nama || "kampung");
}

const PORTFOLIO_NEGERI = [
  "Kewangan", "Tanah", "Pelaburan", "Perindustrian", "Pertanian", "Industri Asas Tani",
  "Hal Ehwal Agama Islam", "Pendidikan", "Pengajian Tinggi", "Kesihatan", "Perumahan",
  "Kerajaan Tempatan", "Kerja Raya", "Infrastruktur", "Pengangkutan", "Belia",
  "Sukan", "Pelancongan", "Kebudayaan", "Wanita", "Keluarga", "Kebajikan Masyarakat",
  "Alam Sekitar", "Sumber Air", "Pembangunan Luar Bandar", "Perdagangan", "Koperasi",
  "Sumber Manusia", "Hal Ehwal Pengguna", "Teknologi & Digital",
];

let S = null; // keadaan game

// ---------- Utiliti ----------
const $ = (q) => document.querySelector(q);
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const RM = (n) => "RM" + Math.round(n).toLocaleString("en-MY");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const BULAN = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
const BULAN_PENUH = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];

function tarikh(w = S.minggu) {
  const d = new Date(MULA.getTime() + w * 7 * 86400000);
  return { d, bulan: d.getMonth() + 1, tahun: d.getFullYear(), teks: `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`, bulanTeks: `${BULAN_PENUH[d.getMonth()]} ${d.getFullYear()}` };
}

function log(t, jenis = "") {
  S.log.unshift({ w: S.minggu, t, jenis });
  // Perbelanjaan yang baru dibuat mengambil keterangan daripada log yang menyusul
  // (log sampingan seperti "RM… masuk tabung" hanya digunakan jika tiada log utama)
  const a = S.akaun?.[0];
  if (a && a.w === S.minggu && (a.ket === null || a.lemah)) {
    const teks = String(t).replace(/<[^>]+>/g, "").slice(0, 120), sampingan = /^💰 RM[\d,]+ masuk/.test(teks);
    if (a.ket === null || !sampingan) { a.ket = teks; a.lemah = sampingan; }
  }
  S.log = S.log.slice(0, 120);
}

function simpan(paksa) {
  if (S && typeof selarasLejar === "function") selarasLejar();
  if (!S || (!paksa && typeof TETAPAN !== "undefined" && !TETAPAN.autosimpan)) return;
  try { S._disimpan = Date.now(); localStorage.setItem(SIMPAN, JSON.stringify(S)); } catch (e) { /* storan tidak tersedia */ }
}

// ---------- Parti & gabungan ----------
function parti() {
  if (S.partiBaru && S.partiBaru.lulus) return S.partiBaru;
  if (S.parti === "BEBAS") return { id: "BEBAS", nama: "Bebas (tiada parti)", gab: "BEBAS", warna: "#666", templat: null };
  const p = PARTI.find((x) => x.id === S.parti);
  return S.gabAhli?.[p.id] ? { ...p, gab: S.gabAhli[p.id] } : p;
}
function gab() { return parti().gab || "BEBAS"; }
function templat() { const p = parti(); return p.templat ? TEMPLAT[p.templat] : null; }
function sayap(id) { return templat()?.sayap.find((s) => s.id === id); }
function namaJawatan(pj) {
  if (!pj) return null;
  const s = sayap(pj.sayap); if (!s) return null;
  return JAWATAN_SAYAP.find((j) => j.id === pj.jaw).nama(s);
}
function adaParti() { return S.parti !== "BEBAS"; }
function namaSayapPusat(s) { return s.nama.replace(templat().unit, "Pusat"); }
function namaJawatanPusat(pj) {
  if (!pj) return null;
  if (pj.sayap === "induk") return PUSAT_INDUK[pj.jaw].nama;
  const s = sayap(pj.sayap); if (!s) return null;
  const k = s.ketua.replace(templat().unit, "Pusat");
  return { ketua: k, timbalan: "Timbalan " + k, naib: "Naib " + k, ajk: "AJK " + namaSayapPusat(s) }[pj.jaw];
}
function namaSayapNegeri(s) { return s.nama.replace(templat().unit, "Negeri " + S.kerusi.nnama); }
function namaJawatanNegeri(pj) {
  if (!pj) return null;
  const s = sayap(pj.sayap); if (!s) return null;
  const k = s.ketua.replace(templat().unit, "Negeri " + S.kerusi.nnama);
  return { ketua: k, timbalan: "Timbalan " + k, naib: "Naib " + k, ajk: "AJK " + namaSayapNegeri(s) }[pj.jaw];
}
function infoPusat(pj) { return pj.sayap === "induk" ? PUSAT_INDUK[pj.jaw] : PUSAT_SAYAP[pj.jaw]; }
function isiNama(t) {
  const tp = templat();
  return t.replace("{ketuaNegeri}", tp?.ketuaNegeri || "Pengerusi {parti} {negeri}").replace(/\{parti\}/g, parti().id)
    .replace(/\{negeri\}/g, S.kerusi.nnama).replace(/\{induk\}/g, sayap("induk")?.nama || "");
}
function slotLantik(lv, id) { return LANTIKAN[lv].find((x) => x.id === id); }
function namaLantik(lv, id) { return isiNama(slotLantik(lv, id).nama); }
function ketuaNegeri() { return S.lantik.negeri === "ketua"; }
// Senarai semua jawatan parti yang dipegang (dipertandingkan dan lantikan)
function senaraiJawatan() {
  const j = [];
  if (S.pjPusat) j.push(namaJawatanPusat(S.pjPusat));
  if (S.pjNegeri) j.push(namaJawatanNegeri(S.pjNegeri));
  if (S.presiden && !S.pjPusat) j.push("Presiden");
  ["pusat", "negeri", "kawasan"].forEach((lv) => { if (S.lantik[lv]) j.push(namaLantik(lv, S.lantik[lv])); });
  if (S.pj) j.push(namaJawatan(S.pj));
  if (typeof pengerusiGab === "function") pengerusiGab().forEach((lv) => j.push(namaGab(lv)));
  return j;
}
function isKetua() { return S.presiden || (S.pjPusat && S.pjPusat.jaw === "ketua") || ketuaNegeri() || (S.pjNegeri && S.pjNegeri.jaw === "ketua") || (S.pj && S.pj.jaw === "ketua"); }
function unitTabung() {
  if (S.presiden) return "pusat";
  if (S.pjPusat && S.pjPusat.jaw === "ketua") return "pusat_" + S.pjPusat.sayap;
  if (ketuaNegeri()) return "negeri";
  if (S.pjNegeri && S.pjNegeri.jaw === "ketua") return "negeri_" + S.pjNegeri.sayap;
  return S.pj ? S.pj.sayap : "induk";
}
function namaUnit(u) {
  if (u === "pusat") return "Tabung Pusat " + parti().id;
  if (u === "negeri") return `${parti().id} Negeri ${S.kerusi.nnama}`;
  if (u.startsWith("negeri_")) { const s = sayap(u.slice(7)); return s ? namaSayapNegeri(s) : u; }
  if (u.startsWith("pusat_")) { const s = sayap(u.slice(6)); return s ? namaSayapPusat(s) : u; }
  return sayap(u)?.nama || u;
}
function gugurJawatan() {
  S.presiden = false; S.pj = null; S.pjPusat = null; S.pjNegeri = null; S.lantik = { pusat: null, negeri: null, kawasan: null };
  S.tawaran = []; S.barisan = {}; S.calonJawatan = undefined; S.calonPusat = null; S.calonNegeri = null;
  S.gabKerusi = {}; S.usul = []; S.mesyuarat = null;
}
function kerajaanNegeri() { return gab() !== "BEBAS" && S.kerajaan.includes(gab()); }

// ---------- Sokongan ----------
function model(g, kaum) {
  const B = BASE_SOKONGAN[g] || BASE_SOKONGAN.BEBAS, k = kaumNorm(kaum);
  return (k.melayu * B.melayu + k.cina * B.cina + k.india * B.india + k.lain * B.lain) / 100;
}
// Sokongan peringkat kerusi: ikut keputusan pilihan raya terkini jika ada.
function sokKerusi(g) { return sokKerusiAsas(g) + (S.nas?.swing?.[g] || 0); }
function sokKerusiAsas(g) {
  let h = S.kerusi.hasil?.undi;
  if (g === "BEBAS") return 5;
  if (S.pindahGab?.length) { // parti bertukar gabungan: bawa undi penyokongnya ke blok baru
    h = h ? { ...h } : Object.fromEntries(["PH", "BN", "PN"].map((x) => [x, model(x, S.kerusi.kaum)]));
    pindahUndi(h, S.kerusi.kaum, typeof kunciKerusiSaya === "function" ? kunciKerusiSaya() : null);
    if (h[g] != null) return h[g];
  }
  if (!BASE_SOKONGAN[g]) return 5;
  if (!h) return model(g, S.kerusi.kaum);
  if (h[g] != null) return h[g];
  if (RAKAN[g] && h[RAKAN[g]] != null) return h[RAKAN[g]] * 0.9;
  return model(g, S.kerusi.kaum) * 0.4; // tidak bertanding kali lepas: kurang kuat
}
function base(dm, g = gab()) {
  return sokKerusi(g) + (model(g, dm.kaum) - model(g, S.kerusi.kaum)) * 0.8;
}
function lawanUtama(g = gab()) {
  const h = S.kerusi.hasil?.undi || {};
  // Rakan pakatan dikira lawan hanya jika kedua-duanya bertanding kali lepas (cth. PRN Johor 2026).
  const pakatan = h[g] == null && RAKAN[g];
  const calon = Object.entries(h).filter(([b]) => b !== g && !(pakatan && b === RAKAN[g]) && b !== "LAIN").sort((a, b) => b[1] - a[1]);
  return calon[0]?.[0] || (g === "PN" ? "PH" : "PN");
}
// Had bonus sokongan DM: bawah -65; atas cukup untuk mencapai 100% (tiada simpanan tersembunyi yang
// melonjak lalu jatuh, dan DM berasas rendah tetap boleh naik hingga 100%).
// Lantai sokongan: pengabaian peribadi hanya menghilangkan pengundi atas pagar, bukan penyokong tegar parti.
// Sokongan DM tidak jatuh di bawah 60% daripada asas parti di DM itu (bonus negatif maksimum = 40% asas).
const LANTAI_SOK = 0.6;
function hadBonus(b, i) { if (!DM[i]) return clamp(b || 0, -65, 65); const a = base(DM[i]); return clamp(b, -Math.min(65, Math.max(0, a) * (1 - LANTAI_SOK)), Math.max(0, 100 - a)); }
function sok(i) { return clamp(base(DM[i]) + hadBonus(S.bonus[i], i), 2, 100); }
function sokPurata() {
  let t = 0, p = 0;
  DM.forEach((d, i) => { t += d.pemilih * sok(i); p += d.pemilih; });
  return t / p;
}
function lvl(id) { return (S.skill[id] ??= { lvl: 1, xp: 0 }).lvl; }
const naik = (id, k) => 1 + k * (lvl(id) - 1); // pengganda kesan kemahiran
function xp(id, n) {
  const sk = (S.skill[id] ??= { lvl: 1, xp: 0 }); if (sk.lvl >= 10) return;
  sk.xp += n;
  while (sk.xp >= 100 && sk.lvl < 10) { sk.xp -= 100; sk.lvl++; log(`⭐ Kemahiran ${KEMAHIRAN.find((k) => k.id === id).nama} naik ke tahap ${sk.lvl}!`, "baik"); }
}
// Ubah sokongan ikut kaum. dm = indeks atau null (semua)
function kesanKaum(dmIdx, k) {
  const modM = 1 + 0.05 * (lvl("agama") - 1), modCI = 1 + 0.05 * (lvl("bahasa") - 1), modL = 1 + 0.06 * (lvl("budaya") - 1);
  if (k.lain == null) k = { ...k, lain: ((k.melayu || 0) + (k.cina || 0) + (k.india || 0)) / 3 };
  const apply = (i) => {
    const d = DM[i];
    const v = (d.kaum.melayu * (k.melayu || 0) * (k.melayu > 0 ? modM : 1) +
      d.kaum.cina * (k.cina || 0) * (k.cina > 0 ? modCI : 1) +
      d.kaum.india * (k.india || 0) * (k.india > 0 ? modCI : 1) +
      (d.kaum.lain || 0) * (k.lain || 0) * (k.lain > 0 ? modL : 1)) / 100;
    S.bonus[i] += v;
  };
  if (dmIdx == null) DM.forEach((_, i) => apply(i)); else apply(dmIdx);
}
function kesanSemua(v) { DM.forEach((_, i) => (S.bonus[i] += v)); }
function kali(key) { S.cnt[key] = (S.cnt[key] || 0) + 1; return S.cnt[key] - 1; }

// ---------- Dana ----------
function sumberDana() {
  const src = [{ id: "sendiri", nama: `Duit sendiri (${RM(S.wang)})` }];
  if (gab() !== "BEBAS" || S.presiden) {
    const u = unitTabung();
    src.push({ id: "parti", nama: `${namaUnit(u)} (${RM(S.tabung[u] || 0)})${isKetua() ? "" : " — perlu mohon"}` });
  }
  if (S.adun) src.push({ id: "adun", nama: kerajaanNegeri() ? `Peruntukan ${wakil()} kerajaan (${RM(S.peruntukan)})` : `Peruntukan khas ${wakil()} pembangkang (${RM(S.peruntukan)})` });
  if (S.majlis?.ahli) src.push({ id: "majlis", nama: `Peruntukan Ahli Majlis (${RM(S.majlis.dana || 0)})` });
  if (S.glc?.dana) src.push({ id: "glc", nama: `Peruntukan khas GLC (${RM(S.glc.dana)})` });
  if (S.kabinet?.khas) src.push({ id: "khas", nama: `Peruntukan khas ${S.kabinet.jaw === "pm" ? "PM" : "TPM"} (${RM(S.kabinet.khas)})` });
  if (S.exco) src.push({ id: "negeri", nama: `Dana Kerajaan Negeri — portfolio (${RM(S.danaNegeri)})` });
  if (typeof kabinet === "function" && kabinet()) src.push({ id: "kementerian", nama: `Dana Kementerian (${RM(S.kabinet.dana)})` });
  return src;
}
// Pilihan sumber dana diingat (setiap kotak + pilihan terakhir) supaya tidak kembali ke "Duit sendiri" selepas paparan dikemas kini
function pilihSumber(id) {
  const M = (S.sumberPilih ??= {}), src = sumberDana(), mahu = M[id] ?? M._akhir;
  const v = src.some((x) => x.id === mahu) ? mahu : "sendiri";
  return `<select id="${id}" class="sumber" onchange="S.sumberPilih['${id}']=S.sumberPilih._akhir=this.value;simpan()">${src.map((x) => `<option value="${x.id}"${x.id === v ? " selected" : ""}>${esc(x.nama)}</option>`).join("")}</select>`;
}
// Input bilangan unit bantuan dengan jumlah kos dikira terus
function inputUnit(m, asal) {
  const q = (S.bmQty ??= {})[m.id] ?? asal;
  const jum = (n) => `${n.toLocaleString()} unit = <b>${RM(n * m.seunit)}</b>`;
  return `<input id="bm-q-${m.id}" type="number" min="1" value="${q}" style="width:90px" oninput="S.bmQty['${m.id}']=+this.value||0;document.getElementById('bm-j-${m.id}').innerHTML=(+this.value||0).toLocaleString()+' unit = <b>'+RM((+this.value||0)*${m.seunit})+'</b>'"> unit
    <span class="jumlah-kos" id="bm-j-${m.id}">${jum(q)}</span>
    <div class="kecil pantas">${[10, 50, 100, 500, 1000].map((n) => `<button class="kedua kecil" onclick="S.bmQty['${m.id}']=${n};render()">${n}</button>`).join("")} <span>· 100 unit = ${RM(100 * m.seunit)} · 1,000 unit = ${RM(1000 * m.seunit)}</span></div>`;
}
function bayar(amt, src) {
  amt = Math.round(amt);
  if (src === "sendiri") {
    if (S.wang < amt) return gagal(`Duit tak cukup. Perlu ${RM(amt)}.`);
    S.wang -= amt; catatAkaun("keluar", amt, null, src); return true;
  }
  if (src === "parti") {
    const u = unitTabung();
    if ((S.tabung[u] || 0) < amt) return gagal(`${namaUnit(u)} tak cukup.`);
    if (!isKetua()) {
      const peluang = clamp(25 + lvl("rangkaian") * 5 + S.pengaruh * 0.4, 5, 90);
      if (Math.random() * 100 > peluang) {
        log(`❌ Permohonan dana ${RM(amt)} daripada ${namaUnit(u)} ditolak oleh Ketua.`, "buruk");
        return gagal("Permohonan dana parti ditolak oleh Ketua.");
      }
      log(`✅ Permohonan dana ${RM(amt)} daripada ${namaUnit(u)} diluluskan.`);
    }
    S.tabung[u] -= amt; return true;
  }
  if (src === "adun") {
    if (S.peruntukan < amt) return gagal("Peruntukan wakil rakyat tak cukup.");
    S.peruntukan -= amt; return true;
  }
  if (src === "kerajaanNegeri") {
    const NB = S.negeriBajet;
    if (NB && NB.nid === S.kerusi.nid) { if (NB.rizab * 1e6 < amt) return gagal("Rizab Kerajaan Negeri tidak cukup."); NB.rizab = +(NB.rizab - amt / 1e6).toFixed(3); return true; }
    S.kewNegeri ??= 50e6; if (S.kewNegeri < amt) return gagal("Kewangan Kerajaan Negeri tidak cukup.");
    S.kewNegeri -= amt; return true;
  }
  if (src === "negeri") {
    if (S.danaNegeri < amt) return gagal("Dana portfolio tak cukup.");
    S.danaNegeri -= amt; return true;
  }
  if (src === "majlis") {
    if ((S.majlis?.dana || 0) < amt) return gagal("Peruntukan Ahli Majlis tak cukup.");
    S.majlis.dana -= amt; return true;
  }
  if (src === "glc") {
    if ((S.glc?.dana || 0) < amt) return gagal("Peruntukan khas GLC tak cukup.");
    S.glc.dana -= amt; return true;
  }
  if (src === "khas") {
    if ((S.kabinet.khas || 0) < amt) return gagal("Peruntukan khas tak cukup.");
    S.kabinet.khas -= amt; return true;
  }
  if (src === "kementerian") {
    if (S.kabinet.dana < amt) return gagal("Dana kementerian tak cukup.");
    S.kabinet.dana -= amt; return true;
  }
  return false;
}
function gagal(msg) { toast(msg); return false; }

// ---------- Permulaan ----------
function tarikhPR(nid) {
  const pr = NEGERI_INFO[nid].pr;
  return pr === "pru" ? S._pru16 : pr + rint(-4, 4);
}
async function gameBaru(f) {
  const { n, p, d } = cariKerusi(f.nid, f.pkod, f.dkod);
  S = {
    kerusi: { nid: n.id, nnama: n.nama, pkod: p.kod, pnama: p.nama, dkod: d?.kod || null, dnama: d?.nama || null,
      pemilih: d ? d.pemilih : p.pemilih, kaum: (d ? d.kaum : p.kaum) || { melayu: 50, cina: 30, india: 10, lain: 10 },
      hasil: d ? d.prn : p.pru },
    kerajaan: [...NEGERI_INFO[n.id].kerajaan], _pru16: 50 + rint(-5, 3), dmPilih: 0,
    nama: f.nama || "Calon", jantina: f.jantina, umur: +f.umur || 32, agama: f.agama || "islam", parti: f.parti,
    partiBaru: null, presiden: false,
    wang: 500000, minggu: 0, integ: 70, sprm: 0, pengaruh: 20, viral: 0,
    skill: Object.fromEntries(KEMAHIRAN.map((k) => [k.id, { lvl: 1, xp: 0 }])),
    bonus: DM.map(() => 0), cnt: {},
    aduan: [], isu: null, nextId: 1,
    pj: null, pjPusat: null, pjNegeri: null, lantik: { pusat: null, negeri: null, kawasan: null }, tawaran: [], barisan: {}, tabung: {}, kempenParti: 0, calonJawatan: undefined,
    pemilihan: 26, jentera: 0,
    prn: 0, calon: false, calonBebas: false, manifesto: null,
    adun: false, exco: null, mb: false, peruntukan: 0, danaNegeri: 0,
    janji: [], cadanganTahun: 0,
    musim: {}, log: [], tamat: false, rekodPRN: [],
    ahli: 0, kutipan: true, potongan: 0, cd: {},
    agm: 26, usul: [], usulLulus: [], mesyuarat: null, gabKerusi: {}, rujukan: [],
  };
  S.prn = MINGGU_PRU16; // PRU16 & semua PRN serentak ikut jadual dunia sebenar (2027)
  nasional(); segerakPRN();
  try { await muatDM(n.id); } catch (e) { S = null; return toast("Data DM gagal dimuat. Cuba lagi."); }
  binaDM();
  isiTabung();
  S.ahli = gab() === "BEBAS" ? 0 : Math.round((S.kerusi.pemilih || 40000) * sokKerusi(gab()) / 100 * 0.04);
  S.ahliAwal = S.ahli;
  for (let i = 0; i < 3; i++) aduanBaru();
  log(`Selamat datang ${S.nama}! Anda ahli ${parti().id} di ${kerusiLabel()}, ${S.kerusi.nnama}. PRU16 dan PRN semua negeri akan diadakan serentak: Parlimen dan semua DUN bubar ${tarikh(MINGGU_BUBAR_PRU16).teks}, hari mengundi ${tarikh(S.prn).teks}.`, "penting");
  TAB = "utama"; simpan(); render();
}
function isiTabung() {
  S.tabung = { pusat: S.presiden ? S.tabung.pusat || 5000 : 0 };
  const t = templat();
  if (t) t.sayap.forEach((s) => (S.tabung[s.id] = s.id === "induk" ? 30000 : 10000));
}

// ---------- Aduan ----------
function aduanBaru() {
  if (S.aduan.length >= HAD_ADUAN) return;
  if (Math.random() < 0.35) { // permohonan rakyat
    const p = pick(PERMOHONAN);
    if (S.aduan.some((x) => x.t === p.t)) return;
    S.aduan.push({ id: S.nextId++, k: "Permohonan", t: p.t, mohon: true, agensiKhas: p.ag, dm: rint(0, DM.length - 1), kos: Math.round(rnd(p.kos[0], p.kos[1]) / 50) * 50,
      had: TEMPOH_MASALAH, umur: 0, rujuk: 0, nama: pick(NAMA_NPC) });
    return;
  }
  const a = pick(ADUAN);
  S.aduan.push({ id: S.nextId++, ...a, dm: rint(0, DM.length - 1), kos: Math.round(rnd(a.kos[0], a.kos[1]) / 100) * 100,
    had: TEMPOH_MASALAH, umur: 0, rujuk: 0, nama: pick(NAMA_NPC) });
}
function kosAduan(a) { return Math.round(a.kos * (1 - 0.04 * (lvl("pentadbiran") - 1) - diskaunAduanPeg())); }
// Agensi perlukan dana tambahan: pemain boleh menyalurkannya supaya agensi menyelesaikan aduan sepenuhnya
function danaAgensi(id) {
  const a = S.aduan.find((x) => x.id === id); if (!a || !a.perluDana) return;
  if (sekatDanaAgama(a.bukanIslam, ($(`#src-a${id}`) || { value: "sendiri" }).value)) return;
  if (!bayar(a.perluDana, ($(`#src-a${id}`) || { value: "sendiri" }).value)) return render();
  log(`💰 Anda menyalurkan ${RM(a.perluDana)} kepada ${a.agensi} untuk menyelesaikan aduan "${a.t}". Tindakan penuh dalam 1 minggu.`, "baik");
  a.dibiayai = true; a.rujuk = 1; a.separa = false; a.gagal = false; delete a.perluDana; a.had = Math.max(a.had, a.umur + 2);
  xp("rangkaian", 4); simpan(); render();
}
function selesaiAduan(id) {
  const a = S.aduan.find((x) => x.id === id); if (!a) return;
  const src = ($(`#src-a${id}`) || { value: "sendiri" }).value;
  if (sekatDanaAgama(a.bukanIslam, src)) return;
  if (!bayar(kosAduan(a), src)) return render();
  S.aduan = S.aduan.filter((x) => x.id !== id);
  const k = { melayu: 2.5, cina: 2.5, india: 2.5 };
  if (a.kaum) k[a.kaum] += 4;
  kesanKaum(a.dm, k);
  S.bonus.forEach((_, i) => i !== a.dm && (S.bonus[i] += 0.15));
  xp("pentadbiran", 12);
  if (src !== "sendiri" && src !== "parti") S.integ = clamp(S.integ + 0.5, 0, 100);
  if (a.mohon) { S.bonus[a.dm] += 1; xp("kebajikan", 6); }
  log(a.mohon ? `✅ Permohonan diluluskan: "${a.t}" (${a.nama}, DM ${DM[a.dm].nama}).` : `✅ Aduan selesai: "${a.t}" di DM ${DM[a.dm].nama}.`, "baik");
  simpan(); render();
}
// Tolak permohonan dengan baik: kesan kecil, tidak tular
function tolakMohon(id) {
  const a = S.aduan.find((x) => x.id === id); if (!a?.mohon) return;
  S.aduan = S.aduan.filter((x) => x.id !== id);
  S.bonus[a.dm] -= 0.4 * (1 - 0.05 * (lvl("pidato") - 1));
  log(`✉️ Permohonan "${a.t}" (${a.nama}) ditolak dengan baik.`);
  simpan(); render();
}
function agensiAduan(a) { return a.agensiKhas || AGENSI[a.k] || "Pejabat Daerah"; }
// Dana hal ehwal agama Islam (portfolio Exco Hal Ehwal Agama / Menteri di JPM Hal Ehwal Agama) hanya untuk urusan Islam
function danaAgamaIslam(src) {
  if (src === "kementerian") return !!S.kabinet?.kem?.length && S.kabinet.kem.every((k) => /Agama/.test(k));
  if (src === "negeri") return !!S.exco?.length && S.exco.every((p) => /Agama/.test(p));
  return false;
}
function sekatDanaAgama(bukanIslam, src) {
  if (bukanIslam && danaAgamaIslam(src)) { toast("Peruntukan hal ehwal agama Islam hanya untuk urusan Islam: tidak boleh digunakan untuk rumah ibadat atau sambutan agama lain."); return true; }
  return false;
}
function rujukAduan(id) {
  const a = S.aduan.find((x) => x.id === id); if (!a || a.rujuk || a.separa || a.gagal) return;
  const pbt = ahliMajlis() && KATEGORI_PBT.includes(a.k);
  a.agensi = agensiAduan(a); a.rujuk = pbt ? 1 : 2; a.pbt = pbt; xp("rangkaian", 5); xp("pentadbiran", 3);
  log(`📨 Aduan "${a.t}" dirujuk kepada ${a.agensi}${pbt ? " (sebagai Ahli Majlis)" : ""}. Maklum balas dalam ${a.rujuk} minggu.`);
  simpan(); render();
}
function desakAgensi(id) {
  const a = S.aduan.find((x) => x.id === id); if (!a || !a.gagal || a.desak) return;
  if (!bayar(500, "sendiri")) return render();
  a.desak = true; a.gagal = false; a.rujuk = 2; delete a.perluDana; xp("rangkaian", 6);
  log(`📞 Anda mendesak ${a.agensi} menyemak semula aduan "${a.t}". Maklum balas dalam 2 minggu.`);
  simpan(); render();
}
function kadRujukan(list, tajuk) {
  if (!list.length) return "";
  const ikon = { selesai: "✅", separa: "🟡", gagal: "❌" };
  return `<section class="kad"><h3>📬 ${tajuk}</h3>${list.map((r) => `<div class="aduan-i"><div class="kecil">${tarikh(r.w).teks} · DM ${esc(DM[r.dm]?.nama || "-")} · ${esc(r.agensi)}</div>
    <div>${ikon[r.hasil]} <b>${esc(r.t)}</b></div><div class="kecil">${r.hasil === "selesai" ? "Selesai" : r.hasil === "separa" ? "Selesai sebahagian" : "Tidak dapat diselesaikan"}: ${esc(r.nota)}.</div></div>`).join("")}</section>`;
}

// ---------- Isu semasa ----------
function isuBaru() {
  const sedia = ISU.filter((x) => x !== S._isuLepas);
  const isu = pick(sedia); S._isuLepas = isu;
  S.isu = { k: isu.k, t: isi(isu.t), p: isu.p.filter((p) => !p.cond || (p.cond === "kerajaan") === (S.adun && kerajaanNegeri())).map((p) => ({ ...p, t: isi(p.t) })) };
  // Pilihan tambahan: rujuk agensi untuk tindakan
  const ag = isu.k in AGENSI_ISU ? AGENSI_ISU[isu.k] : AGENSI[isu.k];
  if (ag) {
    const opsyen = { t: `📨 Rujuk ${ag} untuk tindakan`, kos: 0, kesan: {}, rujuk: ag };
    const iDiam = S.isu.p.findIndex((p) => /^Diam/.test(p.t));
    S.isu.p.splice(iDiam < 0 ? S.isu.p.length : iDiam, 0, opsyen);
  }
}
const jumKesan = (k) => Object.values(k || {}).reduce((a, b) => a + b, 0);
function rujukIsu(p) {
  const i = S.isu;
  const terbaik = i.p.filter((x) => !x.rujuk && jumKesan(x.kesan) > 0).sort((a, b) => jumKesan(b.kesan) - jumKesan(a.kesan))[0]?.kesan || { melayu: 1.5, cina: 1.5, india: 1.5 };
  (S.isuRujuk ??= []).push({ t: i.t, k: i.k, agensi: p.rujuk, w: S.minggu + rint(1, 3), kesan: terbaik });
  xp("rangkaian", 5); kesanSemua(0.1);
  log(`📨 Isu "${i.t}" dirujuk kepada ${p.rujuk} untuk tindakan. Maklum balas dalam 1–3 minggu.`);
  S.isu = null; simpan(); render();
}
function jawabIsu(n) {
  const p = S.isu.p[n];
  if (p.rujuk) return rujukIsu(p);
  if (p.kos > 0) { const src = $("#src-isu").value; if (!bayar(p.kos, src)) return render(); }
  kesanKaum(null, Object.fromEntries(Object.entries(p.kesan).map(([k, v]) => [k, v * 0.35 * (v < 0 ? redaIsuPeg() * (1 - 0.05 * (lvl("krisis") - 1)) : 1)])));
  xp("krisis", 4);
  if (p.vir) { const v = p.vir > 0 ? p.vir : p.vir * (1 - 0.06 * (lvl("media") - 1)); S.viral = clamp(S.viral + v, -50, 50); kesanSemua(v * 0.05); }
  if (p.integ) S.integ = clamp(S.integ + p.integ, 0, 100);
  if (p.sprm) S.sprm += p.sprm;
  if (p.wang) ubahWang(p.wang, "Respons isu: " + S.isu.t, "lain");
  if (p.pengaruh) S.pengaruh = clamp(S.pengaruh + p.pengaruh, 0, 100);
  if (p.xp) xp(p.xp, 15);
  log(`📰 ${S.isu.t} → ${p.t}`);
  S.isu = null; simpan(); render();
}

// ---------- Aktiviti kawasan ----------
// Program serentak di semua DM: satu bayaran dengan diskaun
const DISKAUN_SERENTAK = 0.4; // bayar 40% sahaja daripada jumlah kos biasa
// Aktiviti di DM sendiri. ceramah & ziarah ada fungsi khas; yang lain guna aktivitiDM()
const AKSI_DM = [
  { id: "gotong", ikon: "🧹", nama: "Gotong-royong", kos: 1200, kuasa: 1.1, skill: "kepimpinan", k: 0.06, ket: "Bersihkan kawasan bersama penduduk" },
  { id: "dapur", ikon: "🛒", nama: "Agih barangan dapur", kos: 2500, kuasa: 1.9, skill: "kebajikan", k: 0.08, ket: "Bantuan kepada keluarga B40" },
  { id: "belia", ikon: "⚽", nama: "Program belia & sukan", kos: 1800, kuasa: 1.3, skill: "belia", k: 0.08, ket: "Kejohanan futsal / e-sukan; mungkin rekrut petugas jentera" },
  { id: "klinik", ikon: "🩺", nama: "Klinik kesihatan percuma", kos: 3000, kuasa: 2.1, skill: "kebajikan", k: 0.06, ket: "Saringan kesihatan warga emas" },
  { id: "tuisyen", ikon: "📚", nama: "Kelas tuisyen percuma", kos: 2000, kuasa: 1.4, skill: "belia", k: 0.05, ket: "Kelas persediaan SPM / UPSR" },
  { id: "kenduri", ikon: "🍛", nama: "Kenduri rakyat", kos: 4000, kuasa: 2.4, skill: "budaya", k: 0.08, ket: "Jamuan terbuka untuk semua kaum" },
  { id: "pasar", ikon: "🥬", nama: "Jualan murah / pasar tani", kos: 2200, kuasa: 1.5, skill: "perniagaan", k: 0.06, ket: "Barang keperluan pada harga rendah" },
  { id: "dialog", ikon: "🗣️", nama: "Sesi dialog / town hall", kos: 800, kuasa: 0.9, skill: "debat", k: 0.1, ket: "Dengar rintihan rakyat secara langsung; viral naik" },
];
const AKSI_SAYA = [
  { id: "ceramah", ikon: "🎤", nama: "Ceramah", kos: 1500 },
  { id: "ziarah", ikon: "🤝", nama: "Ziarah rumah ke rumah", kos: 600 },
  ...AKSI_DM,
];
// Sumber dana aktiviti DM: panel DM (jika terbuka) atau Kawasan Saya
const srcAkt = () => ($("#src-sheet") || $("#src-akt") || { value: "sendiri" }).value;
// Kenaikan sebenar yang dipaparkan (DM yang sudah di had tidak naik lagi)
function teksNaikSok(s0, i) { const d = sok(i) - s0; return d > 0.05 ? `+${d.toFixed(1)}%` : "sokongan DM ini sudah di tahap maksimum; pilih DM lain"; }
function aktivitiDM(id, i, serentak) {
  const A = AKSI_DM.find((x) => x.id === id); if (!A) return;
  if (!serentak) { const src = srcAkt(); if (!bayar(A.kos, src)) return render(); }
  const c = kali(id + i) * (1 - 0.06 * (lvl("stamina") - 1));
  let v = (A.kuasa * naik(A.skill, A.k)) / (1 + c);
  if (S.calon && S.minggu >= S.prn - 8) v *= 1.3;
  const s0 = sok(i); S.bonus[i] += v; xp(A.skill, serentak ? 4 : 10); xp("stamina", serentak ? 1 : 3);
  if (id === "belia" && S.jentera < 10 && Math.random() < 0.08 * naik("belia", 0.1)) { S.jentera++; if (!serentak) log("🚩 Beberapa belia menawarkan diri sebagai petugas jentera (+1 jentera).", "baik"); }
  if (id === "dialog") S.viral = clamp(S.viral + (serentak ? 0.2 : 1), -50, 50);
  if (serentak) return;
  log(`${A.ikon} ${A.nama} di ${DM[i].nama} (${teksNaikSok(s0, i)}).`);
  simpan(); render();
}
const kosSerentak = (kos, n) => Math.round((kos * n * DISKAUN_SERENTAK) / 100) * 100;
function semuaDMSaya(jenis) {
  const A = AKSI_SAYA.find((x) => x.id === jenis), kos = kosSerentak(A.kos, DM.length);
  if (!bayar(kos, ($("#src-akt-semua") || $("#src-akt")).value)) return render();
  const s0 = sokPurata();
  DM.forEach((_, i) => (jenis === "ceramah" ? ceramah(i, true) : jenis === "ziarah" ? ziarah(i, true) : aktivitiDM(jenis, i, true)));
  log(`${A.ikon} ${A.nama} serentak di semua ${DM.length} DM (${RM(kos)}): sokongan purata ${s0.toFixed(1)}% → ${sokPurata().toFixed(1)}%.`, "baik");
  simpan(); render();
}
function ceramah(i, serentak) {
  if (!serentak) { const src = srcAkt(); if (!bayar(1500, src)) return render(); }
  const c = kali("ceramah" + i) * (1 - 0.06 * (lvl("stamina") - 1));
  let v = 1.6 * (1 + 0.12 * (lvl("pidato") - 1)) / (1 + c);
  if (S.calon && S.minggu >= S.prn - 8) v *= 1.5;
  const s0 = sok(i); S.bonus[i] += v; xp("pidato", 12); xp("stamina", 4);
  if (S.kutipan && gab() !== "BEBAS" || S.kutipan && S.presiden) {
    const k = Math.round(rnd(150, 600) * (sok(i) / 50) * (1 + 0.08 * (lvl("pidato") - 1)) / (1 + c));
    masukDana(k, "kutipan derma ceramah");
  }
  if (serentak) return;
  log(`🎤 Ceramah di ${DM[i].nama} (${teksNaikSok(s0, i)}).`);
  simpan(); render();
}
function ziarah(i, serentak) {
  if (!serentak) { const src = srcAkt(); if (!bayar(600, src)) return render(); }
  const c = kali("ziarah" + i) * (1 - 0.06 * (lvl("stamina") - 1));
  const v = 0.9 * (1 + 0.06 * (lvl("rangkaian") - 1)) * naik("kebajikan", 0.06) / (1 + c);
  const s0 = sok(i); S.bonus[i] += v; xp("rangkaian", 6); xp("kebajikan", 6); xp("budaya", 3); xp("stamina", 3);
  if (serentak) return;
  log(`🤝 Ziarah rumah ke rumah di ${DM[i].nama} (${teksNaikSok(s0, i)}).`);
  simpan(); render();
}
function mediaSosial() {
  const src = $("#src-akt").value;
  if (!bayar(2000, src)) return render();
  const c = kali("media");
  const v = 0.5 * (1 + 0.12 * (lvl("media") - 1)) * naik("data", 0.04) / (1 + c);
  kesanSemua(v); S.viral = clamp(S.viral + 2, -50, 50); xp("media", 12); xp("data", 5);
  if (Math.random() < 0.04 * lvl("media")) { kesanSemua(1.5); S.viral = clamp(S.viral + 8, -50, 50); log("🔥 Video anda tular secara positif!", "baik"); }
  log(`📱 Kempen media sosial (+${v.toFixed(1)}% semua DM).`);
  simpan(); render();
}
function tambahJentera() {
  if (S.jentera >= 10) return toast("Jentera sudah maksimum.");
  const src = $("#src-akt").value;
  if (!bayar(Math.round((3000 + S.jentera * 1000) * (1 - 0.04 * (lvl("belia") - 1))), src)) return render();
  S.jentera++; xp("strategi", 15); xp("belia", 10); xp("data", 5);
  log(`🚩 Jentera diperkukuh (tahap ${S.jentera}/10): lebih ramai PACA & petugas.`);
  simpan(); render();
}

// ---------- Kemahiran ----------
function kosKursus(id) { return 1500 * lvl(id); }
function latih(id) {
  if (lvl(id) >= 10) return;
  if (!bayar(kosKursus(id), "sendiri")) return render();
  S.skill[id].lvl++;
  log(`🎓 Tamat kursus: ${KEMAHIRAN.find((k) => k.id === id).nama} kini tahap ${lvl(id)}.`, "baik");
  simpan(); render();
}

// ---------- Parti ----------
const bukanIslamPAS = () => typeof adaPAS === "function" && adaPAS() && S.agama === "bukan";
function layakSayap(s) {
  if (bukanIslamPAS()) return s.syarat === "pendukung"; // ahli bersekutu PAS: DHPP sahaja
  if (s.syarat === "pendukung") return S.agama === "bukan";
  if (!s.syarat) return true;
  if (s.syarat === "pemuda") return S.umur <= 40;
  if (s.syarat === "wanita") return S.jantina === "P";
  if (s.syarat === "puteri") return S.jantina === "P" && S.umur <= 35;
  if (s.syarat === "ulama") return lvl("agama") >= 4;
  return true;
}
function sebabTakLayak(s) {
  if (bukanIslamPAS() && s.syarat !== "pendukung") return "ahli bersekutu (bukan Islam) hanya layak dalam DHPP";
  return { pendukung: "khusus ahli bersekutu bukan Islam", pemuda: "umur melebihi 40", wanita: "khusus ahli wanita", puteri: "khusus wanita bawah 35", ulama: "perlu kemahiran Agama tahap 4" }[s.syarat];
}
function programParti() {
  if (!bayar(500, "sendiri")) return render();
  const c = kali("program");
  const v = 2 * naik("kepimpinan", 0.08) / (1 + c * 0.7);
  S.pengaruh = clamp(S.pengaruh + v, 0, 100); xp("rangkaian", 6); xp("kepimpinan", 8);
  log(`🕌 Hadir program & mesyuarat parti (pengaruh +${v.toFixed(1)}).`);
  simpan(); render();
}
// ---------- Kumpul dana parti ----------
function adaTabungParti() { return S.presiden || (gab() !== "BEBAS" && Object.keys(S.tabung).length > 0); }
function masukDana(amt, sebab, senyap) {
  if (!adaTabungParti() || amt <= 0) return;
  const u = unitTabung();
  S.tabung[u] = (S.tabung[u] || 0) + amt;
  if (!senyap) log(`💰 ${RM(amt)} masuk ${namaUnit(u)} (${sebab}).`, "baik");
}
// Tetapkan punca bagi perubahan dalam fn (untuk panel "Kenapa berubah?")
function denganPunca(p, fn) { const o = window._puncaPaksa; window._puncaPaksa = p; try { return fn(); } finally { window._puncaPaksa = o; } }
function sejukLagi(id, mgg) {
  const lagi = (S.cd[id] ?? -99) + mgg - S.minggu;
  if (lagi > 0) { toast(`Boleh dibuat semula dalam ${lagi} minggu.`); return true; }
  S.cd[id] = S.minggu; return false;
}
// Yuran ahli: pendaftaran RM10,000 sekali bayar setiap ahli baru, yuran bulanan RM1,000 dan yuran tahunan RM5,000 setiap ahli.
// Semua kutipan dibahagi 60% kepada badan induk / pusat dan 40% kepada sayap.
const YURAN_DAFTAR = 10000, YURAN_TAHUNAN = 5000, YURAN_BULANAN = 1000, AHLI_MIN_KEMPEN = 100;
function agihYuran(jumlah) {
  if (!adaTabungParti() || jumlah <= 0) return;
  const sayapLain = Object.keys(S.tabung).filter((k) => k !== "induk" && sayap(k));
  const utama = S.presiden ? "pusat" : "induk";
  const keSayap = sayapLain.length ? jumlah * 0.4 : 0;
  S.tabung[utama] = (S.tabung[utama] || 0) + jumlah - keSayap;
  sayapLain.forEach((k) => (S.tabung[k] += keSayap / sayapLain.length));
}
function ahliBaru(n) { if (n <= 0) return 0; S.ahli += n; const y = n * YURAN_DAFTAR; agihYuran(y); return y; }
function kempenAhli() {
  if (!bayar(1000, "sendiri")) return render();
  const c = kali("ahli");
  const baru = Math.max(AHLI_MIN_KEMPEN, Math.round(rnd(100, 160) * (1 + 0.15 * (lvl("rangkaian") - 1)) * naik("kepimpinan", 0.05) * naik("belia", 0.06) * (sokPurata() / 45) / (1 + c * 0.3)));
  const y = ahliBaru(baru); S.pengaruh = clamp(S.pengaruh + 0.8, 0, 100); xp("rangkaian", 8); xp("belia", 6); xp("kepimpinan", 4);
  log(`📝 Kempen ahli baru: ${baru} orang mendaftar (jumlah ahli ${S.ahli.toLocaleString()}). Yuran pendaftaran ${RM(y)} masuk tabung parti.`, "baik");
  simpan(); render();
}
function makanMalam() {
  if (sejukLagi("makan", 8)) return render();
  const src = $("#src-dana").value;
  if (!bayar(6000, src)) { S.cd.makan = -99; return render(); }
  const hasil = Math.round(rnd(0.6, 1.4) * (5000 + S.pengaruh * 120 + lvl("rangkaian") * 1500 + sokPurata() * 120 + S.ahli * 2) * naik("dana", 0.07));
  masukDana(hasil, "majlis makan malam amal (kos RM6,000)");
  S.pengaruh = clamp(S.pengaruh + 2, 0, 100); xp("rangkaian", 15); xp("dana", 12);
  modal("🍽️ Majlis Makan Malam Amal", `<p>${Math.max(5, Math.round(hasil / 1000))} meja (RM1,000 semeja) terjual dan derma dikutip.</p><p>Kutipan kasar: <b>${RM(hasil)}</b> · Kos: RM6,000 · Bersih: <b class="${hasil > 6000 ? "hijau" : "merah"}">${RM(hasil - 6000)}</b></p>`);
  simpan(); render();
}
function jualBarangan() {
  if (sejukLagi("jual", 4)) return render();
  const src = $("#src-dana").value;
  if (!bayar(3000, src)) { S.cd.jual = -99; return render(); }
  const hasil = Math.round(3000 * rnd(0.8, 1.2) * (1 + Math.min(1.2, S.ahli / 1500)) * naik("dana", 0.05));
  masukDana(hasil, "jualan baju, bendera & barangan parti (modal RM3,000)");
  xp("media", 6); xp("dana", 8); xp("perniagaan", 6); simpan(); render();
}
function lobiKorporat() {
  if (lvl("rangkaian") < 3) return toast("Perlu kemahiran Rangkaian tahap 3.");
  if (sejukLagi("korporat", 8)) return render();
  if (!bayar(2000, "sendiri")) { S.cd.korporat = -99; return render(); }
  if (Math.random() * 100 < 35 + lvl("rangkaian") * 5 + S.pengaruh * 0.2) {
    const hasil = Math.round(rnd(8000, 30000) * (kerajaanNegeri() ? 1.5 : 1) * naik("dana", 0.07));
    masukDana(hasil, "derma korporat sah, diisytihar kepada parti");
  } else { log("Penderma korporat menolak permintaan derma.", "buruk"); toast("Penderma menolak."); }
  xp("rangkaian", 10); xp("dana", 10); xp("rundingan", 5); simpan(); render();
}
function dermaSendiri() {
  const amt = Math.round(+$("#derma-amt").value || 0);
  if (amt <= 0) return toast("Masukkan jumlah.");
  if (!bayar(amt, "sendiri")) return render();
  masukDana(amt, "sumbangan peribadi anda");
  S.pengaruh = clamp(S.pengaruh + Math.min(10, amt / 2000), 0, 100);
  simpan(); render();
}
function kadKumpulDana() {
  if (!adaTabungParti()) return "";
  const u = unitTabung();
  const cd = (id, m) => { const l = (S.cd[id] ?? -99) + m - S.minggu; return l > 0 ? ` <span class="kecil">(${l} mgg lagi)</span>` : ""; };
  return `<section class="kad"><h3>💰 Kumpul Dana Parti</h3>
    <p class="kecil">Semua kutipan masuk <b>${esc(namaUnit(u))}</b>. Ahli: <b>${S.ahli.toLocaleString()}</b> orang · yuran pendaftaran ${RM(YURAN_DAFTAR)} sekali bayar setiap ahli baru, yuran bulanan ${RM(YURAN_BULANAN)} seorang (≈ ${RM(S.ahli * YURAN_BULANAN)} setiap bulan) dan yuran tahunan ${RM(YURAN_TAHUNAN)} seorang (≈ ${RM(S.ahli * YURAN_TAHUNAN)} setiap Januari). Semua yuran: 60% badan induk, 40% sayap. Mengumpul dana menaikkan pengaruh anda dalam parti.</p>
    <div class="baris">Modal guna: ${pilihSumber("src-dana")}</div>
    <div class="dana-grid">
      <button onclick="kempenAhli()">📝 Kempen ahli baru<br><span class="kecil">RM1,000 · sekurang-kurangnya ${AHLI_MIN_KEMPEN} ahli baru × ${RM(YURAN_DAFTAR)} yuran daftar</span></button>
      <button onclick="makanMalam()">🍽️ Makan malam amal${cd("makan", 8)}<br><span class="kecil">Kos RM6,000 · setiap 8 minggu</span></button>
      <button onclick="jualBarangan()">👕 Jual barangan parti${cd("jual", 4)}<br><span class="kecil">Modal RM3,000 · setiap 4 minggu</span></button>
      <button onclick="lobiKorporat()">🏢 Lobi derma korporat${cd("korporat", 8)}<br><span class="kecil">RM2,000 · Rangkaian tahap 3</span></button>
    </div>
    <label class="baris"><input type="checkbox" ${S.kutipan ? "checked" : ""} onchange="S.kutipan=this.checked;simpan()"> Buat kutipan derma setiap kali ceramah</label>
    <div class="baris">Sumbang duit sendiri: <input id="derma-amt" type="number" min="100" step="100" value="1000" style="width:100px"><button onclick="dermaSendiri()">Sumbang</button></div>
    ${S.adun ? `<div class="baris">Potongan elaun ${wakil()} untuk parti setiap bulan: <select onchange="S.potongan=+this.value;simpan();render()">${[0, 5, 10, 20].map((v) => `<option value="${v}" ${S.potongan === v ? "selected" : ""}>${v}%</option>`).join("")}</select></div>` : ""}
    <p class="kecil">⚠️ "Sumbangan" tauke yang meragukan (dalam menu Kawasan → Isu Semasa) boleh membawa kepada siasatan SPRM. Derma korporat di sini diisytiharkan dan sah.</p>
  </section>`;
}

function kempenDalamParti() {
  if (!bayar(2000, "sendiri")) return render();
  S.kempenParti += 4 * naik("debat", 0.06) / (1 + S.kempenParti * 0.08);
  xp("rangkaian", 8); xp("debat", 8);
  log("🍛 Jamuan & lobi perwakilan untuk pemilihan parti.");
  simpan(); render();
}
function pilihCalonJawatan() {
  const v = document.querySelector('input[name="jaw"]:checked');
  if (!v) return toast("Pilih satu jawatan atau 'Tidak bertanding'.");
  S.calonJawatan = v.value === "tiada" ? null : JSON.parse(v.value);
  const vp = document.querySelector('input[name="jawp"]:checked');
  S.calonPusat = vp && vp.value !== "tiada" ? JSON.parse(vp.value) : null;
  log(S.calonJawatan ? `📝 Borang pencalonan dihantar: ${namaJawatan(S.calonJawatan)}.` : "Anda memilih untuk tidak bertanding di peringkat " + (templat()?.unit || "Kawasan") + ".");
  if (S.calonPusat) log(`📝 Borang pencalonan Pusat dihantar: ${namaJawatanPusat(S.calonPusat)}.`);
  const vn = document.querySelector('input[name="jawn"]:checked');
  S.calonNegeri = vn && vn.value !== "tiada" ? JSON.parse(vn.value) : null;
  if (S.calonNegeri) log(`📝 Borang pencalonan Negeri dihantar: ${namaJawatanNegeri(S.calonNegeri)}.`);
  simpan(); render();
}
function jalankanPemilihanParti() {
  // Penyandang jawatan Pusat yang tidak menghantar borang dianggap mempertahankan jawatannya
  if (S.calonJawatan === undefined && S.pjPusat) S.calonPusat = S.pjPusat;
  if (S.calonJawatan === undefined && S.pjNegeri) S.calonNegeri = S.pjNegeri;
  const lama = namaJawatan(S.pj);
  S.pj = null;
  // Semua jawatan lantikan tamat; pimpinan baru akan melantik semula
  const lamaLantik = ["pusat", "negeri", "kawasan"].filter((lv) => S.lantik[lv]).map((lv) => namaLantik(lv, S.lantik[lv]));
  S.lantik = { pusat: null, negeri: null, kawasan: null }; S.tawaran = []; S.barisan = {};
  const pilih = S.calonJawatan;
  let html = "";
  if (pilih) {
    const susah = { ketua: 30, timbalan: 18, naib: 10, ajk: -15 }[pilih.jaw];
    const peluang = clamp(30 + S.pengaruh * 0.5 + lvl("rangkaian") * 3 + S.kempenParti - susah, 5, 95);
    const menang = Math.random() * 100 < peluang;
    if (menang) {
      S.pj = pilih;
      html += `<p>🎉 Anda <b>MENANG</b> jawatan <b>${esc(namaJawatan(pilih))}</b>! (peluang ${Math.round(peluang)}%)</p>`;
      S.pengaruh = clamp(S.pengaruh + 8, 0, 100);
      log(`🎉 Menang pemilihan parti: ${namaJawatan(pilih)}.`, "baik");
    } else {
      html += `<p>😞 Anda <b>kalah</b> dalam pertandingan ${esc(namaJawatan(pilih))}. (peluang ${Math.round(peluang)}%)</p>`;
      S.pengaruh = clamp(S.pengaruh - 5, 0, 100);
      log(`Kalah pemilihan parti: ${namaJawatan(pilih)}.`, "buruk");
    }
  } else html += "<p>Anda tidak bertanding di peringkat " + esc(templat()?.unit || "Kawasan") + " kali ini.</p>";
  // Peringkat Pusat (peringkat berbeza, boleh serentak). Semua jawatan dari Presiden ke bawah dipertandingkan.
  const lamaP = S.pjPusat, lamaPres = S.presiden; S.pjPusat = null; S.presiden = false;
  if (S.calonPusat && jawPresiden(S.calonPusat) && sebabTakLayakPresiden()) {
    html += `<p>🚫 Pencalonan anda sebagai <b>${esc(namaJawatanPusat(S.calonPusat))}</b> <b>ditolak</b>: ${esc(sebabTakLayakPresiden())}.</p>`;
    log(`🚫 Pencalonan ${namaJawatanPusat(S.calonPusat)} ditolak: ${sebabTakLayakPresiden()}.`, "buruk");
    S.calonPusat = null;
  }
  if (S.calonPusat) {
    const cp = S.calonPusat, info = infoPusat(cp);
    const penyandang = lamaP && lamaP.sayap === cp.sayap && lamaP.jaw === cp.jaw;
    const pengasas = lamaPres && S.partiBaru && cp.sayap === "induk" && cp.jaw === "ketua";
    const peluang = clamp(25 + S.pengaruh * 0.6 + lvl("rangkaian") * 3 + S.kempenParti * 0.7 - info.susah + (penyandang ? 20 : 0) + (pengasas ? 30 : 0), 3, 92);
    if (Math.random() * 100 < peluang) {
      S.pjPusat = cp; S.pengaruh = clamp(S.pengaruh + 10, 0, 100);
      if (cp.sayap === "induk" && cp.jaw === "ketua") { S.presiden = true; S.tabung.pusat ??= S.partiBaru ? 5000 : 500000; }
      if (cp.jaw === "ketua" && cp.sayap !== "induk") S.tabung["pusat_" + cp.sayap] ??= 100000;
      html += `<p>🏛️ Anda <b>MENANG</b> jawatan <b>${esc(namaJawatanPusat(cp))}</b> ${esc(parti().id)} di peringkat Pusat! (peluang ${Math.round(peluang)}%)</p>`;
      log(`🏛️ Menang pemilihan Pusat: ${namaJawatanPusat(cp)}.`, "baik penting");
    } else {
      S.pengaruh = clamp(S.pengaruh - 4, 0, 100);
      html += `<p>😞 Anda <b>kalah</b> dalam pertandingan ${esc(namaJawatanPusat(cp))}. (peluang ${Math.round(peluang)}%)</p>`;
      log(`Kalah pemilihan Pusat: ${namaJawatanPusat(cp)}.`, "buruk");
    }
  }
  if (lamaP && !(S.pjPusat && S.pjPusat.sayap === lamaP.sayap && S.pjPusat.jaw === lamaP.jaw)) html += `<p>Jawatan Pusat lama anda (${esc(namaJawatanPusat(lamaP))}) tamat.</p>`;
  // Sayap peringkat Negeri (dipertandingkan; badan induk Negeri dilantik)
  const lamaN = S.pjNegeri; S.pjNegeri = null;
  if (S.calonNegeri) {
    const cn = S.calonNegeri, info = NEGERI_SAYAP[cn.jaw];
    const penyandang = lamaN && lamaN.sayap === cn.sayap && lamaN.jaw === cn.jaw;
    const peluang = clamp(28 + S.pengaruh * 0.55 + lvl("rangkaian") * 3 + S.kempenParti * 0.8 - info.susah + (penyandang ? 18 : 0), 4, 94);
    if (Math.random() * 100 < peluang) {
      S.pjNegeri = cn; S.pengaruh = clamp(S.pengaruh + 6, 0, 100);
      if (cn.jaw === "ketua") S.tabung["negeri_" + cn.sayap] ??= 40000;
      html += `<p>🏢 Anda <b>MENANG</b> jawatan <b>${esc(namaJawatanNegeri(cn))}</b>! (peluang ${Math.round(peluang)}%)</p>`;
      log(`🏢 Menang pemilihan Negeri: ${namaJawatanNegeri(cn)}.`, "baik");
    } else {
      S.pengaruh = clamp(S.pengaruh - 3, 0, 100);
      html += `<p>😞 Anda <b>kalah</b> dalam pertandingan ${esc(namaJawatanNegeri(cn))}. (peluang ${Math.round(peluang)}%)</p>`;
      log(`Kalah pemilihan Negeri: ${namaJawatanNegeri(cn)}.`, "buruk");
    }
  }
  if (lamaN && !(S.pjNegeri && S.pjNegeri.sayap === lamaN.sayap && S.pjNegeri.jaw === lamaN.jaw)) html += `<p>Jawatan Negeri lama anda (${esc(namaJawatanNegeri(lamaN))}) tamat.</p>`;
  if (S.pjNegeri && S.pjNegeri.jaw === "ketua") html += `<p>ℹ️ Sebagai ${esc(namaJawatanNegeri(S.pjNegeri))}, anda <b>ahli ex-officio</b> Badan Perhubungan ${esc(parti().id)} Negeri ${esc(S.kerusi.nnama)}.</p>`;
  if (lamaLantik.length) html += `<p class="kecil">Jawatan lantikan lama (${esc(lamaLantik.join(", "))}) tamat bersama penggal.</p>`;
  if (lama && !S.pj) html += `<p>Jawatan lama anda (${esc(lama)}) tamat.</p>`;
  // Tawaran jawatan lantikan (dikecualikan daripada had satu jawatan bertanding)
  buatTawaran();
  if (S.tawaran.length) html += `<p>📩 Anda menerima <b>${S.tawaran.length} tawaran lantikan</b>: ${esc(S.tawaran.map((x) => namaLantik(x.lv, x.id)).join(", "))}. Lihat menu Politik → Jawatan, Lantikan & Carta.</p>`;
  if (S.presiden || ketuaNegeri() || (S.pj && S.pj.sayap === "induk" && S.pj.jaw === "ketua")) html += `<p>🧑‍💼 Sebagai Ketua, anda perlu <b>melantik barisan pimpinan</b> anda dalam menu Politik → Jawatan, Lantikan & Carta.</p>`;
  if (S.pj && S.pj.jaw === "ketua" && S.pj.sayap !== "induk") html += `<p>ℹ️ Sebagai ${esc(namaJawatan(S.pj))}, anda <b>ahli ex-officio</b> mesyuarat harian ${esc(sayap("induk").nama)}.</p>`;
  S.calonJawatan = undefined; S.calonPusat = null; S.calonNegeri = null; S.kempenParti = 0; S.pemilihan += 104;
  modal("🗳️ Keputusan Pemilihan Parti", html);
}
// Pimpinan (NPC) menawarkan jawatan lantikan. Jawatan bernama yang sudah penuh diganti dengan AJK Lantikan.
function tawarSlot(lv, pel) {
  if (Math.random() * 100 > pel) return;
  const calon = LANTIKAN[lv].filter((x) => x.id !== "ajk" && x.id !== "ketua" && S.pengaruh >= x.min && Math.random() < 0.45);
  const slot = calon[0] || LANTIKAN[lv].find((x) => x.id === "ajk");
  if (S.pengaruh >= slot.min) S.tawaran.push({ lv, id: slot.id });
}
function buatTawaran() {
  S.tawaran = [];
  const pjInduk = (pj) => pj && pj.sayap === "induk";
  // Pusat: dilantik Presiden
  if (!S.presiden && !pjInduk(S.pjPusat)) tawarSlot("pusat", S.pengaruh * 0.5);
  // Negeri: Presiden lantik Ketua Negeri; Ketua Negeri lantik yang lain
  if (!S.presiden) {
    if (S.pengaruh >= 60 && Math.random() < 0.3 + (S.pjPusat ? 0.15 : 0)) S.tawaran.push({ lv: "negeri", id: "ketua" });
    else tawarSlot("negeri", 10 + S.pengaruh * 0.6);
  }
  // Kawasan: dilantik Ketua badan induk
  if (!pjInduk(S.pj)) tawarSlot("kawasan", 15 + S.pengaruh * 0.6);
}
function terimaTawaran(i) {
  const t = S.tawaran[i]; if (!t) return;
  S.lantik[t.lv] = t.id; S.tawaran = S.tawaran.filter((x) => x.lv !== t.lv);
  if (t.lv === "negeri" && t.id === "ketua") S.tabung.negeri ??= 80000;
  S.pengaruh = clamp(S.pengaruh + 2, 0, 100);
  log(`🎖️ Dilantik ${namaLantik(t.lv, t.id)}.`, "baik");
  simpan(); render();
}
function tolakTawaran(i) { const t = S.tawaran[i]; S.tawaran.splice(i, 1); log(`Anda menolak lantikan ${namaLantik(t.lv, t.id)}.`); simpan(); render(); }
// Barisan yang dilantik oleh pemain apabila menjadi Ketua di sesuatu peringkat
function peringkatPimpin() {
  const lv = [];
  if (S.presiden) lv.push({ lv: "pusat", slot: LANTIKAN.pusat, tajuk: `Pimpinan Pusat ${parti().id} (dilantik Presiden)` },
    { lv: "negeri", slot: [LANTIKAN.negeri[0]], tajuk: "Ketua Negeri (dilantik Presiden)" });
  if (ketuaNegeri()) lv.push({ lv: "negeri", slot: LANTIKAN.negeri.filter((x) => x.id !== "ketua"), tajuk: `Pimpinan ${parti().id} Negeri ${S.kerusi.nnama}` });
  if (S.pj && S.pj.sayap === "induk" && S.pj.jaw === "ketua") lv.push({ lv: "kawasan", slot: LANTIKAN.kawasan, tajuk: `Pimpinan ${sayap("induk").nama}` });
  return lv;
}
function lantikNPC(lv, id, nama) {
  S.barisan[lv] ??= {};
  const lain = typeof pegangJawatan === "function" && nama ? pegangJawatan(nama, lv, id) : "";
  if (lain) { toast(`${nama} sudah memegang jawatan ${lain}.`); return render(); }
  const baru = !S.barisan[lv][id];
  S.barisan[lv][id] = nama;
  if (baru) S.pengaruh = clamp(S.pengaruh + 0.5, 0, 100);
  log(`🧑‍💼 ${nama} dilantik sebagai ${namaLantik(lv, id)}.`);
  simpan(); render();
}
// Sahkan barisan: kad hilang sehingga penggal baharu atau ada jawatan kosong (dipecat / letak jawatan)
function sahkanBarisan(pi) {
  const p = peringkatPimpin()[pi]; if (!p) return;
  if (p.slot.some((sl) => !S.barisan?.[p.lv]?.[sl.id])) return toast("Isi semua jawatan dahulu.");
  (S.barisanSah ??= {})[p.lv + "|" + pi] = S.pemilihan; if (S._ubahBarisan) delete S._ubahBarisan[pi];
  tambahPengaruh(0.5); log(`✅ Barisan ${p.tajuk} disahkan dan diserahkan kepada pimpinan.`, "baik"); simpan(); render();
}
function agihAutoBarisan(pi) {
  const p = peringkatPimpin()[pi]; if (!p) return;
  S.barisan[p.lv] ??= {}; let n = 0;
  p.slot.forEach((sl) => {
    if (S.barisan[p.lv][sl.id]) return;
    const c = calonLantik().filter((c) => !pegangJawatan(c.nama)).sort((a, b) => kesesuaian(b.nama, sl.id) - kesesuaian(a.nama, sl.id))[0];
    if (c) { S.barisan[p.lv][sl.id] = c.nama; n++; }
  });
  if (n) { tambahPengaruh(0.3); log(`⚡ ${n} jawatan ${p.tajuk} diisi secara automatik mengikut kesesuaian.`); } else toast("Tiada jawatan kosong.");
  simpan(); render();
}
function kosongkanBarisan(pi) {
  const p = peringkatPimpin()[pi]; if (!p) return;
  sahkan("Kosongkan barisan?", `Semua ${p.slot.length} jawatan ${esc(p.tajuk)} akan dikosongkan.`, () => { p.slot.forEach((sl) => { if (S.barisan?.[p.lv]) delete S.barisan[p.lv][sl.id]; }); if (S.barisanSah) delete S.barisanSah[p.lv + "|" + pi]; log(`🔄 Barisan ${p.tajuk} dikosongkan.`); simpan(); render(); }, "Ya, kosongkan");
}
function kadLantikan() {
  let h = "";
  if (S.tawaran.length) {
    h += `<section class="kad"><h3>📩 Tawaran Lantikan</h3><p class="kecil">Jawatan lantikan tidak dikira dalam had satu jawatan bertanding. Satu lantikan bagi setiap peringkat.</p>`;
    S.tawaran.forEach((t, i) => {
      const sl = slotLantik(t.lv, t.id);
      const oleh = t.lv === "pusat" || (t.lv === "negeri" && t.id === "ketua") ? "Presiden" : t.lv === "negeri" ? isiNama("{ketuaNegeri}") : "Ketua " + sayap("induk").nama;
      h += `<div class="baris-s"><span><b>${esc(namaLantik(t.lv, t.id))}</b><br><span class="kecil">Oleh ${esc(oleh)} · ${RM(sl.elaun)}/bln</span></span><span><button onclick="terimaTawaran(${i})">Terima</button><button class="kedua" onclick="tolakTawaran(${i})">Tolak</button></span></div>`;
    });
    h += `</section>`;
  }
  const pimpin = peringkatPimpin();
  if (pimpin.length) {
    h += `<section class="kad"><h3>🧑‍💼 Lantik Barisan Pimpinan</h3><p class="kecil">Sebagai Ketua, anda melantik jawatan di bawah. Selepas jawatan bernama penuh, yang lain hanya AJK Lantikan. Pilih calon mengikut <b>kualiti</b> yang sesuai dengan jawatan; seorang hanya boleh memegang <b>satu jawatan utama</b>.</p>`;
    pimpin.forEach((p, pi) => {
      const kosong = p.slot.filter((sl) => !S.barisan?.[p.lv]?.[sl.id]), sah = S.barisanSah?.[p.lv + "|" + pi] === S.pemilihan;
      if (sah && !kosong.length && !S._ubahBarisan?.[pi]) { h += `<p class="hijau">✅ <b>${esc(p.tajuk)}</b>: barisan disahkan & diserahkan (${p.slot.length} jawatan). <button class="kecil kedua" onclick="(S._ubahBarisan??={})[${pi}]=1;render()">✏️ Ubah</button></p>`; return; }
      h += `<p><b>${esc(p.tajuk)}</b>${sah && kosong.length ? ` <span class="lencana">${kosong.length} jawatan kosong</span>` : ""}</p>
        <div class="baris"><button class="kecil" onclick="agihAutoBarisan(${pi})">⚡ Agih auto (isi yang kosong)</button><button class="kecil kedua" onclick="kosongkanBarisan(${pi})">🔄 Kosongkan</button></div>
        <p class="kecil">✋ Pilih satu persatu di bawah, atau ⚡ agih auto (hanya mengisi jawatan kosong, tidak mengubah pilihan anda).</p>`;
      (sah && kosong.length && !S._ubahBarisan?.[pi] ? kosong : p.slot).forEach((sl) => { h += barisLantikNPC(p.lv, sl); });
      h += `<div class="baris"><button ${kosong.length ? "disabled" : ""} onclick="sahkanBarisan(${pi})">✅ Sahkan & serah${kosong.length ? ` (${kosong.length} kosong)` : ""}</button></div>`;
    });
    h += `</section>`;
  }
  return h;
}
// Gaji asas bulanan ikut kerjaya sebelum politik (dipilih semasa pendaftaran): minimum RM5,000, maksimum RM8,000.
// Dibayar penuh SETIAP MINGGU walaupun tiada jawatan.
const GAJI_LATAR = { "": 5000, aktivis: 5000, guru: 5500, ustaz: 6000, anakPolitik: 6500, usahawan: 7000, doktor: 7500, peguam: 8000 };
// Setiap masalah (isu, aduan, permohonan, berita, respons komponen, peristiwa) diberi tempoh 3 bulan (13 minggu).
// Jika tiada maklum balas dalam tempoh itu, pengaruh dan sokongan rakyat turun.
const TEMPOH_MASALAH = 13, HAD_ADUAN = 40;
function penaltiMasalah(p) { S.pengaruh = clamp(S.pengaruh - p, 0, 100); }
function gajiAsas() { return GAJI_LATAR[S?.meta?.latar || ""] ?? 5000; }
// Pecahan elaun parti satu demi satu (untuk tab Kewangan)
function elaunPartiPecahan() {
  const e = [];
  if (S.pj) e.push([namaJawatan(S.pj), JAWATAN_SAYAP.find((j) => j.id === S.pj.jaw).elaun * (S.pj.sayap === "induk" ? GANDA_INDUK : 1)]);
  if (S.pjPusat) e.push([namaJawatanPusat(S.pjPusat), infoPusat(S.pjPusat).elaun]);
  if (S.pjNegeri) e.push([namaJawatanNegeri(S.pjNegeri), NEGERI_SAYAP[S.pjNegeri.jaw].elaun]);
  else if (S.presiden) e.push(["Presiden", PUSAT_INDUK.ketua.elaun]);
  ["pusat", "negeri", "kawasan"].forEach((lv) => { if (S.lantik[lv]) e.push([namaLantik(lv, S.lantik[lv]), slotLantik(lv, S.lantik[lv]).elaun]); });
  pengerusiGab().forEach((lv) => e.push([namaGab(lv), ELAUN_GABUNGAN[lv]]));
  if (typeof elaunJawatanLain === "function") e.push(...elaunJawatanLain());
  return e.map(([n, v]) => [n, Math.round(v)]);
}
function elaunParti() { return elaunPartiPecahan().reduce((a, b) => a + b[1], 0); }
function tubuhParti() {
  const nama = $("#pb-nama").value.trim(), sing = $("#pb-sing").value.trim().toUpperCase();
  if (!nama || !sing) return toast("Isi nama dan singkatan parti.");
  if (PARTI.some((p) => p.id === sing)) return toast("Singkatan sudah digunakan parti lain.");
  if ($("#pb-templat").value === "PAS" && typeof sebabUlamaPresiden === "function" && sebabUlamaPresiden()) return toast("Templat PAS: " + sebabUlamaPresiden() + ".");
  if (!bayar(8000, "sendiri")) return render();
  S.partiBaru = { id: sing, nama, warna: $("#pb-warna").value, ideologi: $("#pb-ideo").value, templat: $("#pb-templat").value, gab: "BEBAS", lulus: false, siap: S.minggu + 4 };
  log(`📄 Permohonan pendaftaran parti ${nama} (${sing}) dihantar kepada RoS. Keputusan dalam 4 minggu.`);
  simpan(); render();
}
function keputusanRoS() {
  const pb = S.partiBaru;
  if (Math.random() < 0.75) {
    const lamaAdun = S.adun;
    pb.lulus = true; gugurJawatan(); S.presiden = true; S.pjPusat = { sayap: "induk", jaw: "ketua" }; S.parti = pb.id; S.ahli = 30; S.ahliAwal = 30;
    S.tabung = { pusat: 5000 }; isiTabung(); S.tabung.pusat = 5000;
    S.pengaruh = 60; S.calon = false;
    let html = `<p>✅ RoS meluluskan pendaftaran <b>${esc(pb.nama)} (${esc(pb.id)})</b>. Anda Presiden pengasas.</p><p>Parti baru bermula kecil: sokongan asas sangat rendah sehingga anda membina jentera atau menyertai gabungan.</p>`;
    if (lamaAdun) {
      S.adun = false; S.exco = null; S.mb = false;
      html += `<p>⚠️ <b>Undang-undang anti-lompat parti:</b> anda keluar parti asal semasa menjadi ${wakil()}. Kerusi ${esc(kerusiLabel())} dikosongkan dan PRK akan diadakan.</p>`;
      S.prn = S.minggu + 8; S.prk = true;
    }
    log(`🏛️ Parti ${pb.nama} didaftarkan!`, "baik");
    modal("Keputusan RoS", html);
  } else {
    log(`❌ RoS menolak permohonan parti ${pb.nama}.`, "buruk");
    S.partiBaru = null;
    modal("Keputusan RoS", "<p>❌ Permohonan pendaftaran parti ditolak oleh RoS. Anda boleh cuba lagi.</p>");
  }
}
function mohonGabungan(g) {
  if (!bayar(3000, "sendiri")) return render();
  const peluang = clamp(10 + S.pengaruh * 0.3 + lvl("rangkaian") * 4 + sokPurata() * 0.5, 5, 85);
  if (Math.random() * 100 < peluang) {
    S.partiBaru.gab = g; log(`🤝 ${S.partiBaru.id} diterima masuk gabungan ${g}!`, "baik");
    modal("Gabungan", `<p>🤝 Parti anda diterima masuk <b>${g}</b>. Sokongan asas penyokong gabungan kini terpakai.</p>`);
  } else {
    log(`Permohonan masuk gabungan ${g} ditolak.`, "buruk"); toast(`Permohonan masuk ${g} ditolak.`);
  }
  simpan(); render();
}
function lompatParti(id) {
  const html = S.adun ? "<p>⚠️ Anda " + wakil() + ". Di bawah undang-undang anti-lompat parti, kerusi anda akan dikosongkan dan PRK diadakan.</p>" : "";
  modal("Lompat parti?", html + `<p>Sertai <b>${esc(id)}</b>? Semua jawatan parti anda akan gugur.</p>`, [["Ya, sertai", () => {
    S.parti = id; S.partiBaru = null; gugurJawatan(); S.calon = false;
    isiTabung(); S.pengaruh = 10; kesanSemua(-2); S.ahli = Math.round((S.kerusi.pemilih || 40000) * sokKerusi(gab()) / 100 * 0.04); S.ahliAwal = S.ahli;
    if (S.adun) { S.adun = false; S.exco = null; S.mb = false; S.prn = S.minggu + 9; S.prk = true; log("⚠️ Kerusi dikosongkan, PRK diadakan.", "buruk"); }
    log(`🐸 Anda menyertai ${id}. Lawan memanggil anda "katak".`, "buruk");
    simpan(); render();
  }], ["Batal", null]]);
}

// ---------- Bantuan musim ----------
function musimSemasa() { return MUSIM.filter((m) => m.bulan === tarikh().bulan && (!m.negeri || m.negeri.includes(S.kerusi.nid))); }
function agihBantuan(id) {
  const m = MUSIM.find((x) => x.id === id);
  const dmv = ($(`#bm-dm-${id}`) || { value: String(S.dmPilih) }).value, qty = +($(`#bm-q-${id}`) || { value: S.bmQty?.[id] || 100 }).value, src = ($(`#bm-src-${id}`) || $("#src-sheet") || { value: "sendiri" }).value;
  if (!(qty > 0)) return toast("Masukkan bilangan.");
  if (sekatDanaAgama(m.bukanIslam, src)) return;
  if (!bayar(qty * m.seunit, src)) return render();
  const targets = dmv === "semua" ? DM.map((_, i) => i) : [+dmv];
  const perDM = qty / targets.length;
  targets.forEach((i) => {
    const d = DM[i], key = `${id}-${tarikh().tahun}-${i}`;
    const c = S.musim[key] || 0; S.musim[key] = c + 1;
    if (m.kaum) {
      const perlu = d.pemilih * d.kaum[m.kaum] / 100 / 2.5;
      const cov = Math.min(1, perDM / perlu);
      const rentas = (BASE_SOKONGAN[gab()] || BASE_SOKONGAN.BEBAS)[m.kaum] < 40 ? 1.5 : 1;
      S.bonus[i] += d.kaum[m.kaum] / 100 * 10 * cov * rentas * naik("kebajikan", 0.05) / (1 + c);
    } else {
      const cov = Math.min(1, perDM / (d.pemilih / 2.5));
      S.bonus[i] += 6 * cov * naik("kebajikan", 0.05) / (1 + c);
    }
  });
  if (((src === "adun" && kerajaanNegeri()) || src === "negeri") && Math.random() < 0.25) {
    S.integ = clamp(S.integ - 3, 0, 100); S.sprm += 3;
    log("⚠️ Pembangkang dakwa bantuan guna dana kerajaan dicop logo parti. Laporan Audit mungkin menegur.", "buruk");
  }
  xp("rangkaian", 6); xp("kebajikan", 10);
  log(`🎁 ${qty} unit ${m.barang} diagih (${dmv === "semua" ? "semua DM" : DM[+dmv].nama}) guna ${src === "sendiri" ? "duit sendiri" : src === "parti" ? "dana parti" : src === "adun" ? "peruntukan " + wakil() : "dana kerajaan negeri"}.`, "baik");
  simpan(); render();
}

// ---------- PRN ----------
function fasaPRN() {
  const w = S.minggu;
  if (w < S.prn - 8) return "awal";
  if (w < S.prn) return "kempen";
  return "undi";
}
function pemilihanCalon() {
  const serentak = !S.prk && Object.values(nasional().negeri).every((J) => J.tarikh === nasional().pusat.tarikh) && nasional().pusat.tarikh === S.prn;
  let html = serentak ? `<p>🏛️ <b>Parlimen dan SEMUA DUN dibubarkan serentak!</b> PRU dan PRN diadakan pada hari yang sama: <b>${tarikh(S.prn).teks}</b>.</p><p class="kecil">Lihat ramalan seluruh Malaysia dalam menu Pilihan Raya → Peta Malaysia.</p>`
    : `<p>🏛️ <b>${S.prk ? "Pilihan Raya Kecil (PRK)" : jenisKerusi() === "dun" ? "DUN " + esc(S.kerusi.nnama) + " dibubarkan!" : "Parlimen dibubarkan!"}</b> Hari mengundi ${S.prk ? "PRK" : namaPR()}: <b>${tarikh(S.prn).teks}</b>.</p>`;
  if (S.presiden) {
    S.calon = true; html += `<p>Sebagai Presiden ${esc(parti().id)}, anda menamakan diri sendiri sebagai calon ${esc(kerusiLabel())}.</p>`;
  } else if (gab() === "BEBAS") {
    html += "<p>Anda tidak bernaung di bawah mana-mana parti. Anda boleh bertanding sebagai calon bebas dalam menu Pilihan Raya.</p>";
  } else {
    let peluang = 15 + S.pengaruh * 0.6 + lvl("rangkaian") * 2;
    if (S.pj) peluang += S.pj.jaw === "ketua" ? (S.pj.sayap === "induk" ? 35 : 20) : 10;
    if (Object.values(S.lantik).some(Boolean)) peluang += 5;
    if (ketuaNegeri()) peluang += 25; else if (S.pjPusat) peluang += 15; else if (S.pjNegeri) peluang += 8;
    if (S.gabKerusi?.kawasan?.pemain) peluang += 12;
    if (typeof tanding === "function" && tanding().restu === kunciKerusiSaya() && S.tanding.restuParti === S.parti) peluang += 45;
    if (S.lantik.pusat === "pengarah" || S.jwtGab?.pusat?.jaw === "pengarahPR") peluang += 15; else if (S.lantik.negeri === "pengarah" || S.jwtGab?.negeri?.jaw === "pengarahPR") peluang += 12; else if (S.lantik.kawasan === "pengarah" || S.jwtGab?.kawasan?.jaw === "pengarahPR") peluang += 8;
    let nota = "";
    const h = S.kerusi.hasil?.undi || {};
    if (h[gab()] == null && RAKAN[gab()] && h[RAKAN[gab()]] != null) { peluang -= 30; nota = `Rundingan kerusi: ${esc(kerusiLabel())} kali lepas diberi kepada rakan ${RAKAN[gab()]}.`; }
    else if (ahliBlok(gab()).length > 1) { peluang -= 8; nota = `Rundingan kerusi dalam ${gab()}: parti-parti komponen berebut kerusi ini.`; }
    peluang = clamp(peluang, 3, 95);
    S.calon = Math.random() * 100 < peluang;
    if (nota) html += `<p>ℹ️ ${nota}</p>`;
    html += S.calon ? `<p>🎉 Parti memilih <b>anda</b> sebagai calon ${esc(parti().id)} untuk ${esc(kerusiLabel())}! (peluang ${Math.round(peluang)}%)</p>`
      : `<p>😞 Parti memilih calon lain. (peluang ${Math.round(peluang)}%) Anda boleh bantu kempen, atau bertanding bebas (anda akan dipecat dari parti).</p>`;
  }
  if (S.calon) html += "<p>👉 Pergi ke tab <b>Pilihan Raya</b> untuk sediakan manifesto calon anda.</p>";
  log(S.calon ? `🎯 Anda calon ${namaPR()} di ${kerusiLabel()}!` : `Anda bukan calon pada ${namaPR()} ini.`, S.calon ? "baik" : "");
  modal(serentak ? "Pembubaran Parlimen & Semua DUN" : S.prk ? "Pilihan Raya Kecil" : "Pembubaran " + (jenisKerusi() === "dun" ? "DUN" : "Parlimen"), html);
}
function bertandingBebas() {
  modal("Bertanding bebas?", "<p>Bertanding menentang calon parti sendiri bermaksud anda <b>dipecat dari parti</b> dan semua jawatan gugur.</p>", [["Ya, bertanding bebas", () => {
    S.parti = "BEBAS"; S.partiBaru = null; gugurJawatan(); S.calon = true; S.calonBebas = true; S.tabung = {};
    log("Anda dipecat dari parti dan bertanding sebagai calon BEBAS.", "buruk"); simpan(); render();
  }], ["Batal", null]]);
}
function simpanManifesto() {
  const pilih = [...document.querySelectorAll('input[name="janji"]:checked')].map((x) => +x.value);
  if (pilih.length < 1 || pilih.length > 3) return toast("Pilih 1 hingga 3 janji.");
  let partiJ = JANJI_PARTI[gab()] || [];
  if (S.presiden) {
    const pp = [...document.querySelectorAll('input[name="janjip"]:checked')].map((x) => x.value);
    if (pp.length < 1 || pp.length > 3) return toast("Sebagai Presiden, pilih 1 hingga 3 janji manifesto parti.");
    partiJ = pp;
  }
  S.manifesto = { calon: pilih.map((i) => ({ ...JANJI_CALON[i], t: isi(JANJI_CALON[i].t) })), parti: partiJ.map(isi) };
  let langgar = false;
  pilih.forEach((i) => {
    const j = JANJI_CALON[i];
    if (j.bercanggah && j.bercanggah.includes(parti().id)) langgar = true;
    kesanKaum(null, j.kaum ? { [j.kaum]: 3 } : { melayu: 1, cina: 1, india: 1 });
  });
  if (langgar) {
    S.pengaruh = clamp(S.pengaruh - 12, 0, 100);
    log("⚠️ Manifesto calon bercanggah dengan dasar parti! Tindakan disiplin: pengaruh dalam parti jatuh.", "buruk");
  }
  log("📜 Manifesto diumumkan: " + S.manifesto.calon.map((j) => j.t).join("; "));
  simpan(); render();
}
function hariMengundi() {
  const g = gab();
  const adaCalon = S.calon || g !== "BEBAS"; // jika bukan calon, parti letak calon lain (NPC)
  const keluar = rnd(66, 74) / 100;
  const hasil = DM.map((d, i) => {
    const undi = Math.round(d.pemilih * keluar * (1 + 0.004 * S.jentera));
    let kita = 0;
    if (adaCalon) {
      let s = sok(i) + rnd(-4, 4) + S.jentera * 0.35 + S.viral * 0.05;
      if (S.calon) s += lvl("strategi") * 0.2 + lvl("data") * 0.12 - (S.integ < 35 ? 3 : 0);
      else s -= 2; // calon NPC kurang dikenali
      kita = Math.round(undi * clamp(s, 1, 100) / 100);
    }
    const lain = Math.round(undi * 0.004);
    return { d, kita, lawan: undi - kita - lain, lain };
  });
  const lawanNama = "Calon " + lawanUtama(g);
  const kitaNama = S.calon ? `${namaPenuh()} (${parti().id})` : `Calon ${parti().id} (NPC)`;
  let i = 0, tk = 0, tl = 0;
  // Butang "Teruskan" hanya aktif selepas semua DM dikira (bukan ikut masa), dan "Percepat" melangkau animasi.
  // Pengiraan tetap selesai walaupun modal tertutup, dan keputusan hanya diumumkan sekali.
  _kiraJalan = true;
  modal("🗳️ Malam Pengiraan Undi — " + esc(kerusiLabel()), `<div id="kira"></div><div id="kira-jum" class="jum"></div>`, [["Teruskan", null], ["⏩ Percepat", () => { laju = true; }]]);
  const mod = [...document.querySelectorAll(".modal")].pop(), [bTerus, bLaju] = mod.querySelectorAll(".modal-b button");
  bTerus.disabled = true;
  bLaju.onclick = () => { laju = true; bLaju.disabled = true; };
  let laju = false, siap = false;
  const satu = () => {
    const h = hasil[i++]; tk += h.kita; tl += h.lawan;
    const box = mod.querySelector("#kira"), jum = mod.querySelector("#kira-jum");
    if (box) { box.insertAdjacentHTML("beforeend", `<div class="kira-row"><span>${h.d.kod} ${esc(h.d.nama)}</span><b class="${h.kita > h.lawan ? "hijau" : "merah"}">${adaCalon ? h.kita.toLocaleString() : "-"}</b><span>${h.lawan.toLocaleString()}</span></div>`); box.scrollTop = box.scrollHeight; }
    if (jum) jum.innerHTML = adaCalon ? `${esc(kitaNama)}: <b>${tk.toLocaleString()}</b> &nbsp;|&nbsp; ${lawanNama}: <b>${tl.toLocaleString()}</b> <span class="kecil">(${i}/${hasil.length} DM)</span>` : `Anda tidak bertanding. Pengiraan ${i}/${hasil.length} DM.`;
  };
  const tick = setInterval(() => {
    if (siap) return;
    if (laju) while (i < hasil.length) satu();
    else if (i < hasil.length) satu();
    if (i >= hasil.length) {
      siap = true; clearInterval(tick); _kiraJalan = false;
      bTerus.disabled = false; bLaju.remove();
      selesaiPRN(hasil, tk, tl, lawanNama, adaCalon);
    }
  }, LAJU());
}
let _kiraJalan = false;
const LAJU = () => Math.max(120, Math.min(450, 9000 / Math.max(1, DM.length))) * ({ pantas: 0.4, perlahan: 1.6 }[typeof TETAPAN !== "undefined" && TETAPAN.laju] || 1);
const gelaranKetua = () => ({ "pulau-pinang": "Ketua Menteri", "melaka": "Ketua Menteri", "sabah": "Ketua Menteri", "sarawak": "Premier" })[S.kerusi.nid] || "Menteri Besar";
function selesaiPRN(hasil, tk, tl, lawanNama, adaCalon) {
  const menang = S.calon && tk > tl;
  const majoriti = Math.abs(tk - tl);
  // Kerusi pemain dalam kiraan seluruh negeri / negara
  const g0 = gab(), prk = !!S.prk;
  const menangGab = adaCalon && tk > tl ? (S.calonBebas || g0 === "BEBAS" ? "LAIN" : pengundiBlok(S.kerusi.hasil?.undi || {}, g0)) : lawanUtama(g0);
  let rekJ = null;
  if (prk) { nasional().kerusi[kunciKerusiSaya()] = menangGab; S.prk = false; }
  else { _dalamPilihanRaya = true; rekJ = jalankanPilihanRaya(idJurisSaya(), { key: kunciKerusiSaya(), menang: menangGab }); _dalamPilihanRaya = false; }
  const runding = !!nasional().runding?.[idJurisSaya()];
  let html = prk ? `<p class="kecil">Pilihan Raya Kecil: kerajaan tidak berubah.</p>` : "";
  if (S.calon) {
    html += menang ? `<p class="besar">🎉 <b>${esc(namaPenuh())} MENANG</b> ${esc(kerusiLabel())} dengan majoriti ${majoriti.toLocaleString()} undi!</p>` : `<p class="besar">😞 Anda kalah kepada ${lawanNama} dengan beza ${majoriti.toLocaleString()} undi.</p>`;
  } else if (adaCalon) {
    html += tk > tl ? `<p>Calon ${esc(parti().id)} menang ${esc(kerusiLabel())} dengan majoriti ${majoriti.toLocaleString()}. Kerja kempen anda membantu, dan pengaruh anda dalam parti naik.</p>` : `<p>Calon ${esc(parti().id)} kalah ${esc(kerusiLabel())} dengan beza ${majoriti.toLocaleString()} undi.</p>`;
    if (tk > tl) S.pengaruh = clamp(S.pengaruh + 8, 0, 100);
  }
  if (rekJ) html += teksKeputusan(rekJ) + (runding
    ? `<p>🤝 <b>Tiada gabungan mendapat majoriti mudah.</b> Rundingan pembentukan kerajaan sedang berlangsung${pemainRunding(idJurisSaya()) ? ": anda mengetuai rundingan bagi " + gab() + " (menu Kerajaan)" : ""}.</p>`
    : jenisKerusi() === "dun"
    ? `<p>🏛️ Kerajaan Negeri ${esc(S.kerusi.nnama)} dibentuk oleh <b>${S.kerajaan.join(" + ")}</b>.</p>`
    : `<p>🏛️ Kerajaan Persekutuan dibentuk oleh <b>${S.kerajaan.join(" + ")}</b>.</p>`);
  if (_keputusanLain.length) { html += `<h3>📺 Keputusan pilihan raya lain</h3>` + _keputusanLain.map(teksKeputusan).join(""); _keputusanLain = []; }
  if (adaRundingSaya().length) html += `<p>🤝 <b>Anda perlu membuat keputusan rundingan pembentukan kerajaan</b> (ajak / terima gabungan) di menu Kerajaan.</p>`;
  const mungkir = S.janji.filter((j) => !j.done).length;
  if (mungkir) html += `<p>⚠️ ${mungkir} janji manifesto lalu tidak ditunaikan dan digunakan lawan semasa kempen.</p>`;
  S.rekodPRN.push({ tahun: tarikh().tahun, pr: namaPR(), calon: S.calon, menang, tk, tl });
  S.adun = menang; S.exco = null; S.mb = false; S.danaNegeri = 0; S.tambahPeruntukan = 0; // dana lama hangus
  if (jenisKerusi() === "parlimen" && S.kabinet?.jaw) { log(`🏛️ Kabinet dibubarkan selepas ${namaPR()}. Dana kementerian yang berbaki hangus.`); S.kabinet.jaw = null; S.kabinet.kem = []; S.kabinet.dana = 0; S.kabinet.khas = 0; }
  if (menang) {
    S.janji = S.manifesto ? S.manifesto.calon.map((j) => ({ ...j, done: false })) : [];
    S.peruntukan = peruntukanWakil(); // peruntukan baru selepas pilihan raya
    S.pengaruh = clamp(S.pengaruh + 15, 0, 100);
    if (kerajaanNegeri() && jenisKerusi() === "dun") {
      const ketuaInduk = S.presiden || ketuaNegeri() || (S.pj && S.pj.sayap === "induk" && S.pj.jaw === "ketua");
      html += `<p class="kecil">👑 Jawatan ${gelaranKetua()} milik ADUN yang mendapat <b>sokongan majoriti</b> DUN, tidak semestinya Ketua parti. Kumpul sokongan dalam menu Kerajaan.</p>`;
      {
        const peluang = clamp(20 + S.pengaruh * 0.4 + lvl("rangkaian") * 3 + (ketuaInduk ? 15 : 0), 5, 90);
        if (Math.random() * 100 < peluang) {
          const pool = PORTFOLIO_NEGERI.filter((p) => !["Kewangan", "Tanah", "Pelaburan"].includes(p));
          S.exco = []; while (S.exco.length < 3) { const p = pick(pool); if (!S.exco.includes(p)) S.exco.push(p); }
          html += `<p>🎖️ ${gelaranKetua()} melantik anda sebagai <b>EXCO</b>. Oleh kerana had Exco hanya 10 orang untuk ~30 portfolio, anda memegang 3 portfolio: <b>${S.exco.join(", ")}</b>.</p>`;
        }
      }
      if (S.exco) S.danaNegeri = danaPortfolio();
    } else if (kerajaanNegeri()) {
      html += `<p>Anda Ahli Parlimen kerajaan: peruntukan kawasan ${RM(S.peruntukan)} setahun. Perdana Menteri sedang membentuk kabinet...</p><p class="kecil">Perdana Menteri dan TPM tidak semestinya Presiden parti: sesiapa yang mendapat sokongan majoriti boleh dilantik (menu Kerajaan).</p>`;
      setTimeout(() => { if (!tawaranKabinet("Pembentukan kabinet baharu")) { log("🏛️ Kabinet baharu diumumkan. Anda tidak tersenarai, tetapi boleh melobi PM (menu Kerajaan)."); render(); } }, 1200);
    }
    else if (runding) html += `<p>Peruntukan anda bergantung pada keputusan rundingan: jika ${gab()} menyertai kerajaan, peruntukan kerajaan diberi.</p>`;
    else html += `<p>Anda ${wakil()} pembangkang: peruntukan khas pembangkang ${RM(S.peruntukan)} setahun. Baki <b>hangus</b> jika tidak habis dalam tahun itu.</p>`;
  } else S.janji = [];
  S.calon = false; S.calonBebas = false; S.manifesto = null; S.jentera = Math.floor(S.jentera / 2);
  segerakPRN();
  html += `<p>Penggal baharu: kerajaan boleh membubarkan ${jenisKerusi() === "dun" ? "DUN" : "Parlimen"} selepas 3 tahun (${tarikh(juris(idJurisSaya()).mula + PENGGAL_MIN).teks}); paling lewat sekitar ${tarikh(S.prn).teks}.</p>`;
  log(menang ? `🎉 Menang ${namaPR()}! Anda kini ${wakil()} ${kerusiLabel()}.` : `Keputusan ${namaPR()} diumumkan.`, menang ? "baik" : "");
  simpan();
  setTimeout(() => modal("Keputusan " + namaPR(), html), 600);
}
function tunaikanJanji(n) {
  const j = S.janji[n]; const src = $(`#src-j${n}`).value;
  if (!bayar(j.kos, src)) return render();
  j.done = true; kesanSemua(2); S.integ = clamp(S.integ + 3, 0, 100);
  log(`✅ Janji ditunaikan: ${j.t}.`, "baik"); simpan(); render();
}

// ---------- Belanjawan (Exco) ----------
function hantarCadangan() {
  const thn = tarikh().tahun; if (S.cadanganTahun === thn) return;
  let html = "", tambah = 0;
  S.exco.forEach((p, n) => {
    const k = +$(`#cb-${n}`).value; // 0 rendah,1 sederhana,2 tinggi
    const terima = Math.random() * 100 < clamp(70 - k * 15 + lvl("rangkaian") * 3 + lvl("ekonomi") * 3, 10, 95);
    const nilai = [50000, 100000, 200000][k];
    if (terima) tambah += nilai;
    html += `<li>${esc(p)}: cadangan ${RM(nilai)} — ${terima ? "✅ diterima MB" : "❌ ditolak MB"}</li>`;
  });
  S.cadanganTahun = thn; S.tambahanDana = tambah; xp("ekonomi", 20);
  log(`📊 Cadangan Belanjawan Negeri ${thn + 1} dihantar. Tambahan dana diluluskan: ${RM(tambah)}.`);
  simpan(); modal("Cadangan Belanjawan Negeri", `<ul>${html}</ul><p>Tambahan dana portfolio tahun depan: <b>${RM(tambah)}</b>.</p>`); render();
}

// ---------- Minggu seterusnya ----------
function mingguSeterusnya() {
  if (_kiraJalan) return toast("Pengiraan undi sedang berjalan.");
  if (S.tamat) return;
  const t0 = tarikh();
  if (S.isu) { denganPunca("Isu semasa tidak dijawab", () => kesanSemua(-0.5)); log(`Anda tidak memberi respons kepada isu "${S.isu.t}". Rakyat kecewa.`, "buruk"); S.isu = null; }
  S.minggu++; S.cnt = {};
  const t = tarikh();
  // Gaji & elaun dibayar PENUH sebulan sekali, pada minggu pertama bulan baru (kadar dalam jadual ialah kadar bulanan)
  if (t.bulan !== t0.bulan) {
    const asas = gajiAsas(), gk = gajiKerajaan(), el = elaunParti(), eg = elaunGLC();
    const gaji = asas + gk + el + eg;
    ubahWang(gaji, `Gaji & elaun bulanan: gaji asas${gk ? ", gaji kerajaan" : ""}${el ? ", elaun parti" : ""}${eg ? ", elaun GLC" : ""}`, "gaji");
  }
  // Potongan elaun ke tabung parti: sebulan sekali
  if (t.bulan !== t0.bulan) {
    bulananGab(true);
    if (S.adun && S.potongan && adaTabungParti()) {
      const pot = Math.round((gajiKerajaan() - (ahliMajlis() ? GAJI_KERAJAAN.majlis : 0)) * S.potongan / 100);
      ubahWang(-pot, `Potongan ${S.potongan}% elaun ${wakil()} ke tabung parti`, "sendiri"); masukDana(pot, `potongan ${S.potongan}% elaun ${wakil()}`, true);
      denganPunca("Potongan elaun ke tabung parti", () => (S.pengaruh = clamp(S.pengaruh + S.potongan * 0.08, 0, 100)));
    }
  }
  if (t.bulan !== t0.bulan && adaTabungParti() && S.ahli > 0) {
    const y = S.ahli * YURAN_BULANAN; agihYuran(y);
    log(`💳 Yuran bulanan ${S.ahli.toLocaleString()} ahli (${RM(YURAN_BULANAN)} seorang): ${RM(y)} masuk tabung parti (60% induk, 40% sayap).`);
  }
  if (t.tahun !== t0.tahun) {
    peruntukanTahunan();
    if (adaTabungParti() && S.ahli > 0) {
      const y = S.ahli * YURAN_TAHUNAN; agihYuran(y);
      log(`💳 Yuran tahunan ${S.ahli.toLocaleString()} ahli (${RM(YURAN_TAHUNAN)} seorang) dikutip: ${RM(y)} masuk tabung parti (60% induk, 40% sayap).`, "baik");
    }
  }
  danaMingguan(t.bulan !== t0.bulan);
  peribadiMingguan(t.bulan !== t0.bulan);
  jawatanLainMingguan();
  tambahanMingguan();
  // Pendapatan sampingan: dikira setiap minggu tetapi dibayar sekali sebulan (awal bulan)
  {
    const bisnes = 1200 * (1 + 0.1 * (lvl("ekonomi") - 1)) * naik("perniagaan", 0.12);
    xp("perniagaan", 2);
    const derma = Math.max(0, (sokPurata() - 30) * 15);
    const T = (S._sampingan ??= { bisnes: 0, derma: 0 });
    T.bisnes += bisnes; T.derma += derma;
    if (t.bulan !== t0.bulan) {
      ubahWang(T.bisnes + T.derma, `Pendapatan sampingan bulanan: perniagaan ${RM(T.bisnes)}${T.derma >= 1 ? ` + derma penyokong ${RM(T.derma)}` : ""}`, "mingguan");
      S._sampingan = { bisnes: 0, derma: 0 };
    }
  }
  semakPegawai(t.bulan !== t0.bulan);
  // Pertambahan / susutan ahli semula jadi; ahli baru membayar yuran pendaftaran
  { const n = Math.round(S.ahli * (1 + (sokPurata() - 45) / 20000)) - S.ahli; if (n > 0) ahliBaru(n); else S.ahli = Math.max(0, S.ahli + n); }
  // Sokongan merosot sekali sebulan ~4% (rakyat cepat lupa); DM kubu kuat (≥90%) susut lebih perlahan (2%)
  { const s0 = sokPurata();
    if (t.bulan !== t0.bulan) S.bonus = S.bonus.map((b, i) => hadBonus(hadBonus(b, i) * (sok(i) >= 90 ? 0.98 : 0.96), i));
    else S.bonus = S.bonus.map((b, i) => hadBonus(b, i));
    if (typeof catatSebab === "function") { catatSebab("sok", sokPurata() - s0, "Sokongan susut sedikit secara semula jadi setiap bulan"); pasangBonus(); } }
  denganPunca("Tular reda secara semula jadi", () => (S.viral *= 0.85));
  // Aduan
  const maklum = [];
  S.aduan.forEach((a) => {
    a.umur++;
    if (a.rujuk) {
      a.rujuk--;
      if (a.rujuk === 0) {
        a.agensi ??= agensiAduan(a);
        const p = a.dibiayai ? 1000 : 35 + lvl("rangkaian") * 5 + (S.adun && kerajaanNegeri() ? 20 : 0) + (a.desak ? 15 : 0) + (a.pbt ? 25 : 0) + bonusRujukPeg(), r = Math.random() * 100;
        let hasil;
        if (r < p * 0.7) { hasil = "selesai"; a.nota = pick(NOTA_SELESAI); a.selesai = true; denganPunca("Aduan rakyat diselesaikan", () => (S.bonus[a.dm] += 1.2)); }
        else if (r < p) { hasil = "separa"; a.nota = pick(NOTA_SEPARA); a.separa = true; a.kos = Math.max(500, Math.round(a.kos * 0.5 / 100) * 100); a.perluDana = Math.max(300, Math.round(a.kos * 0.8 / 100) * 100); a.had += 2; S.bonus[a.dm] += 0.4; }
        else {
          hasil = "gagal"; a.gagal = true;
          if (Math.random() < 0.6) { a.nota = "kekurangan peruntukan; agensi perlukan dana tambahan untuk bertindak"; a.perluDana = Math.max(300, Math.round(a.kos * 0.7 / 100) * 100); }
          else a.nota = pick(ALASAN_AGENSI);
        }
        const rek = { w: S.minggu, t: a.t, dm: a.dm, agensi: a.agensi, hasil, nota: a.nota, perluDana: a.perluDana };
        S.rujukan.unshift(rek); maklum.push(rek);
        log(`${hasil === "selesai" ? "✅" : hasil === "separa" ? "🟡" : "❌"} ${a.agensi}: aduan "${a.t}" (${DM[a.dm].nama}) — ${a.nota}.`, hasil === "gagal" ? "buruk" : "baik");
      }
    }
  });
  S.rujukan = S.rujukan.slice(0, 40);
  // Isu yang dirujuk kepada agensi
  (S.isuRujuk || []).filter((r) => r.w <= S.minggu).forEach((r) => {
    const p = 40 + lvl("rangkaian") * 5 + (kerajaanNegeri() || kerajaanPusatKita() ? 15 : 0) + bonusRujukPeg(), x = Math.random() * 100;
    let hasil, nota;
    if (x < p * 0.75) { hasil = "selesai"; nota = pick(["agensi mengambil tindakan tegas dan rakyat berpuas hati", "kenyataan rasmi agensi mengesahkan tindakan susulan", "operasi bersepadu dijalankan dan isu reda"]); kesanKaum(null, Object.fromEntries(Object.entries(r.kesan).map(([k, v]) => [k, v * 0.3]))); S.pengaruh = clamp(S.pengaruh + 0.5, 0, 100); }
    else if (x < p) { hasil = "separa"; nota = "agensi mengambil tindakan awal, isu belum selesai sepenuhnya"; kesanKaum(null, Object.fromEntries(Object.entries(r.kesan).map(([k, v]) => [k, v * 0.12]))); }
    else { hasil = "gagal"; nota = pick(ALASAN_AGENSI); denganPunca("Agensi gagal bertindak atas rujukan anda", () => kesanSemua(-0.3)); }
    log(`${hasil === "selesai" ? "✅" : hasil === "separa" ? "🟡" : "❌"} ${r.agensi}: isu "${r.t}" — ${nota}.`, hasil === "gagal" ? "buruk" : "baik");
    maklum.push({ w: S.minggu, t: "Isu: " + r.t, dm: null, agensi: r.agensi, hasil, nota });
  });
  if (S.isuRujuk) S.isuRujuk = S.isuRujuk.filter((r) => r.w > S.minggu);
  if (maklum.length) modal("📬 Maklum Balas Agensi", maklum.map((r) => `<p>${r.hasil === "selesai" ? "✅ <b>Selesai</b>" : r.hasil === "separa" ? "🟡 <b>Selesai sebahagian</b>" : "❌ <b>Tidak dapat diselesaikan</b>"}: ${esc(r.t)}<br><span class="kecil">${r.dm != null ? `DM ${esc(DM[r.dm].nama)} · ` : ""}${esc(r.agensi)}: ${esc(r.nota)}.${r.dm == null ? "" : r.hasil === "separa" ? " Baki kos dikurangkan separuh dan tempoh dilanjutkan 2 minggu." : r.hasil === "gagal" ? " Anda perlu selesaikan sendiri atau desak agensi." : ""}${r.perluDana ? ` <b>Agensi perlukan dana tambahan ${RM(r.perluDana)}: anda boleh menyalurkannya di menu Kawasan → Aduan & Permohonan.</b>` : ""}</span></p>`).join(""));
  S.aduan.filter((a) => !a.selesai && a.umur >= a.had && a.mohon).forEach((a) => {
    a.selesai = true; denganPunca("Aduan rakyat tidak dilayan dalam 3 bulan", () => { S.bonus[a.dm] -= 0.8; penaltiMasalah(1); });
    log(`😞 Permohonan "${a.t}" daripada ${a.nama} (${DM[a.dm].nama}) tidak dilayan dalam 3 bulan. Pemohon kecewa (pengaruh −1).`, "buruk");
  });
  S.aduan.filter((a) => !a.selesai && a.umur >= a.had).forEach((a) => {
    (S.aduanGagal ??= []).push({ dm: a.dm, t: a.t, k: a.k, kos: a.kos, w: S.minggu }); if (S.aduanGagal.length > 20) S.aduanGagal.shift();
    a.tular = true; window._puncaPaksa = "Aduan rakyat tular kerana tidak dilayan";
    try { S.bonus[a.dm] -= 1.5 * (1 - 0.05 * (lvl("krisis") - 1)); kesanSemua(-0.12 * (1 - 0.06 * (lvl("media") - 1)) * (1 - 0.04 * (lvl("krisis") - 1)));
      S.viral = clamp(S.viral - 3, -50, 50); penaltiMasalah(1.5); } finally { window._puncaPaksa = null; }
    xp("krisis", 5);
    log(`🔥 TULAR: Aduan "${a.t}" di ${DM[a.dm].nama} tidak diberi maklum balas dalam 3 bulan dan tular di media sosial! (pengaruh −1.5)`, "buruk");
  });
  S.aduan = S.aduan.filter((a) => !a.selesai && !a.tular);
  for (let n = rint(0, 2); n > 0; n--) aduanBaru();
  // Isu
  if (Math.random() < 0.45) isuBaru();
  // Musim
  if (t.bulan !== t0.bulan) musimSemasa().forEach((m) => log(`🎊 Musim ${m.nama}: peluang agih ${m.barang} (Kawasan → Bantuan).`));
  // SPRM
  if (S.sprm > 0 && Math.random() * 100 < (S.sprm / 6) * (1 - 0.06 * (lvl("undang") - 1))) {
    const denda = Math.round(S.wang * 0.4 * (1 - 0.04 * (lvl("undang") - 1)));
    ubahWang(-denda, "Kos guaman & penalti siasatan SPRM"); denganPunca("Siasatan SPRM", () => { kesanSemua(-6); S.pengaruh = clamp(S.pengaruh - 15, 0, 100); S.integ = clamp(S.integ - 10, 0, 100); });
    const html = `<p>🚨 <b>SPRM membuka siasatan</b> terhadap anda atas penerimaan sumbangan meragukan.</p><p>Kos guaman & penalti: ${RM(denda)}. Sokongan jatuh di semua DM.</p>`;
    S.sprm = 0; log("🚨 Disiasat SPRM!", "buruk"); modal("SPRM", html); semakTarikGelaran();
  }
  S.sprm = Math.max(0, S.sprm - 0.5 - 0.08 * (lvl("integriti") - 1));
  if (lvl("integriti") > 1 && S.integ < 50 + lvl("integriti") * 4) S.integ = clamp(S.integ + 0.03 * (lvl("integriti") - 1), 0, 100);
  // RoS
  if (S.partiBaru && !S.partiBaru.lulus && S.minggu >= S.partiBaru.siap) keputusanRoS();
  // Pemilihan parti
  mingguanParti(t.bulan !== t0.bulan);
  if (t.bulan !== t0.bulan) istiadatGelaran(t.bulan);
  if (adaParti() && templat()) {
    if (S.minggu === S.pemilihan - 4) log("🗳️ Pencalonan pemilihan parti dibuka! Pilih jawatan dalam menu Politik → Pemilihan.", "penting");
    if (S.minggu >= S.pemilihan) jalankanPemilihanParti();
  } else if (S.minggu >= S.pemilihan) S.pemilihan += 104;
  // Pilihan raya seluruh Malaysia (pembubaran, PRU/PRN lain) — sebelum PRN pemain
  rundinganMingguan(); pilihanRayaMingguan(); semakKerajaan();
  if (S.minggu === S.prn - 8) pemilihanCalon();
  if (S.minggu >= S.prn) { simpan(); render(); hariMengundi(); return; }
  simpan(); render();
  tunjukKeputusanLain();
}

// ============================================================
// PAPARAN
// ============================================================
let TAB = "utama", TAB_LEPAS = null;
// Tab lama → tab baharu (UI ringkas): pautan lama TAB='kewangan' dsb. masih berfungsi
const ALIAS_TAB = { kemahiran: ["saya", "kemahiran"], kewangan: ["saya", "kewangan"], bantuan: ["kawasan", "bantuan"], log: ["berita", "log"] };
function render() {
  if (!S) return renderMula();
  if (ALIAS_TAB[TAB]) { const [t, s] = ALIAS_TAB[TAB]; TAB = t; SUBTAB[t] = s; }
  const VIEW = { utama: vUtama, kawasan: vKawasan, dm: vDM, aduan: vAduan, isu: vIsu, parti: vParti, saya: vSaya, prn: vPRN, kerajaan: vKerajaan, log: vLog, berita: typeof vBerita === "function" ? vBerita : vLog };
  if (!VIEW[TAB]) TAB = "utama";
  const subLama = document.querySelector("#app nav.subnav"), subX = subLama ? [subLama.dataset.k, subLama.scrollLeft] : null;
  const tukar = TAB !== TAB_LEPAS; TAB_LEPAS = TAB;
  const balik = { dm: ["kawasan", "Kawasan"], aduan: ["isu", "Isu"], log: ["utama", "Utama"] }[TAB];
  $("#app").innerHTML = `${headerUI()}
  <main class="${tukar ? "muncul" : ""}">${balik ? `<button class="kedua btn-balik" onclick="TAB='${balik[0]}';render();window.scrollTo(0,0)">⬅ Kembali ke ${balik[1]}</button>` : ""}${VIEW[TAB]()}</main>
  ${fabUI()}${navBawah()}`;
  const sub = document.querySelector("#app nav.subnav");
  if (sub) {
    sub.scrollLeft = sub && subX && subX[0] === sub.dataset.k ? subX[1] : 0;
    const b = sub.querySelector("button.aktif");
    if (b) { const kiri = b.offsetLeft - sub.offsetLeft, kanan = kiri + b.offsetWidth; if (kiri < sub.scrollLeft) sub.scrollLeft = kiri - 8; else if (kanan > sub.scrollLeft + sub.clientWidth) sub.scrollLeft = kanan - sub.clientWidth + 8; }
  }
  if (tukar && !balik) window.scrollTo(0, 0);
  animasiWang();
  if (typeof segarSheet === "function") segarSheet();
}

function bar(v, warna) { return `<div class="bar"><div style="width:${clamp(v, 0, 100)}%;background:${warna}"></div></div>`; }

function keputusanTeks() {
  const h = S.kerusi.hasil;
  if (!h) return "Tiada data keputusan lepas";
  const u = typeof undiBlokKini === "function" ? undiBlokKini(h.undi, { kaum: S.kerusi.kaum, key: typeof kunciKerusiSaya === "function" ? kunciKerusiSaya() : null }) : h.undi;
  return `Keputusan ${h.tahun}: ` + Object.entries(u).sort((a, b) => b[1] - a[1]).map(([b, v]) => `${b} ${+(+v).toFixed(1)}%`).join(" · ") + (u !== h.undi ? " (dikira ikut gabungan semasa)" : "");
}
// Penyandang semasa kerusi Parlimen & DUN pemain (keputusan terkini, bukan ramalan)
function penyandangSaya() {
  if (typeof kerusiSemasa !== "function") return "";
  const K = semuaKerusi(), kr = S.kerusi, L = [];
  const pk = K.byKey[`P|${kr.nid}|${kr.pkod}`], dk = kr.dkod ? K.byKey[`D|${kr.nid}|${kr.pkod}|${kr.dkod}`] : null;
  for (const [k, lbl] of [[pk, "Parlimen " + kr.pkod], [dk, "DUN " + kr.dkod]]) {
    if (!k) continue; const g = kerusiSemasa([k]).menang[k.key];
    L.push(`${esc(lbl)}: <b style="color:${WARNA_GAB[g] || "#555"}">${g}</b>`);
  }
  return L.length ? `<p class="kecil">🏛️ Penyandang semasa · ${L.join(" · ")}</p>` : "";
}
function vKawasan() {
  return subTab("kawasan", [["saya", "🏠 Kawasan Saya", vKawasanSaya], ["jelajah", "🔎 Jelajah Malaysia", vJelajah], ["peta", "🗺️ Peta Malaysia", vPeta]]);
}
function vKawasanSaya() {
  const k = kaumNorm(S.kerusi.kaum);
  const susun = DM.map((d, i) => ({ d, i, s: sok(i) }));
  const kuat = [...susun].sort((a, b) => b.s - a.s).slice(0, 3), lemah = [...susun].sort((a, b) => a.s - b.s).slice(0, 3);
  return `
  <section class="kad">
    <h2>${esc(S.kerusi.nnama)} › ${esc(S.kerusi.pkod)} ${esc(S.kerusi.pnama)}${S.kerusi.dkod ? ` › ${esc(S.kerusi.dkod)} ${esc(S.kerusi.dnama)}` : ""}</h2>
    <p class="kecil">${(S.kerusi.pemilih || 0).toLocaleString()} pemilih · ${DM.length} DM · Melayu ${k.melayu.toFixed(0)}% · Cina ${k.cina.toFixed(0)}% · India ${k.india.toFixed(0)}% · Lain-lain/Bumiputera ${k.lain.toFixed(0)}%</p>
    <p class="kecil">${esc(keputusanTeks())}</p>
    ${penyandangSaya()}
    <p class="kecil">Tiada had masa: selagi ada duit, buat seberapa banyak aktiviti. Ketik petak DM di bawah untuk lihat butiran, aduan dan tindakan di DM itu.</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-akt")}</div>
    <div class="baris">
      <button onclick="mediaSosial()">📱 Kempen media sosial (RM2,000)</button>
      <button onclick="tambahJentera()">🚩 Perkukuh jentera (${RM(3000 + S.jentera * 1000)})</button>
    </div>
  </section>
  ${kadPetakDM()}
  <section class="kad" id="serentak"><h3>🌐 Program serentak di semua DM</h3>
    <p class="kecil">Jalankan aktiviti di kesemua <b>${DM.length} DM</b> sekali gus dengan satu bayaran. Sokongan purata sekarang <b>${sokPurata().toFixed(1)}%</b>.</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-akt-semua")}</div>
    <div class="aksi-luar">${AKSI_SAYA.map((A) => `<button onclick="semuaDMSaya('${A.id}')">${A.ikon} ${A.nama} · semua DM<span>${RM(kosSerentak(A.kos, DM.length))}</span></button>`).join("")}</div>
  </section>`;
}
function bukaDM(i) { S.dmPilih = i; TAB = "kawasan"; SUBTAB.kawasan = "saya"; simpan(); render(); sheetDM(i); }

function vDM() {
  const i = clamp(S.dmPilih || 0, 0, DM.length - 1), d = DM[i], s = sok(i);
  const aduan = S.aduan.filter((a) => a.dm === i);
  const ms = musimSemasa();
  return `
  <section class="kad">
    <label class="kecil">Pilih DM</label>
    <select class="penuh" onchange="S.dmPilih=+this.value;simpan();render()">${DM.map((x, j) => {
      const n = S.aduan.filter((a) => a.dm === j).length;
      return `<option value="${j}" ${j === i ? "selected" : ""}>${esc(x.kod)} ${esc(x.nama)} — ${sok(j).toFixed(0)}%${n ? ` · ${n} aduan` : ""}</option>`;
    }).join("")}</select>
    <div class="baris"><button class="kedua" onclick="bukaDM(${(i - 1 + DM.length) % DM.length})">◀ Sebelum</button><button class="kedua" onclick="bukaDM(${(i + 1) % DM.length})">Seterusnya ▶</button></div>
  </section>
  <section class="kad">
    <h2>${esc(d.nama)} <span class="kecil">${esc(d.kod)}</span></h2>
    <div class="dm-b">${bar(s, s >= 50 ? "#1a9c5b" : "#d9534f")}<b class="${s >= 50 ? "hijau" : "merah"}">${s.toFixed(1)}%</b></div>
    <p class="kecil">Pusat mengundi: ${esc(d.pusat || "-")}<br>~${d.pemilih.toLocaleString()} pemilih* · Melayu ${d.kaum.melayu}% · Cina ${d.kaum.cina}% · India ${d.kaum.india}% · Lain ${d.kaum.lain}%*</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-akt")}</div>
    <div class="aksi-luar">${AKSI_SAYA.map((A) => `<button onclick="${A.id === "ceramah" ? `ceramah(${i})` : A.id === "ziarah" ? `ziarah(${i})` : `aktivitiDM('${A.id}',${i})`}" title="${esc(A.ket || "")}">${A.ikon} ${A.nama}<span>${RM(A.kos)}</span></button>`).join("")}</div>
    <p class="kecil">Aktiviti yang sama berulang di DM yang sama semakin kurang berkesan; cuba aktiviti lain. Semasa kempen (8 minggu sebelum mengundi), kesan aktiviti calon lebih besar.</p>
  </section>
  <section class="kad">
    <h3>📢 Masalah di ${esc(d.nama)} (${aduan.length})</h3>
    ${aduan.length ? aduan.map(kadAduan).join("") : `<p class="kecil">Tiada aduan di DM ini buat masa sekarang. 👍</p>`}
  </section>
  ${kadRujukan(S.rujukan.filter((r) => r.dm === i).slice(0, 8), `Rekod Rujukan Agensi di ${esc(d.nama)}`)}
  ${ms.map((m) => `<section class="kad"><h3>🎁 ${esc(m.nama)} di ${esc(d.nama)}</h3><p class="kecil">${esc(m.barang)} · ${RM(m.seunit)} seunit</p>
    <div class="baris">${inputUnit(m, 50)}</div><div class="baris">${pilihSumber("bm-src-" + m.id)}<button onclick="agihBantuan('${m.id}')">Agih</button></div></section>`).join("")}
  <p class="kecil">* Nama, kod DM & pusat mengundi ikut warta SPR. Bilangan pemilih & peratus kaum setiap DM ialah anggaran.</p>`;
}

function kadAduan(a) {
  return `<div class="aduan-i">
      <div class="kecil">${a.mohon ? `<span class="lencana mohon">📝 Permohonan</span>` : `<span class="lencana">📢 ${esc(a.k)}</span>`} · <a href="#" onclick="bukaDM(${a.dm});return false">DM ${esc(DM[a.dm].nama)}</a> · daripada ${esc(a.nama)}</div>
      <div><b>${esc(a.t)}</b></div>
      <div class="kecil ${a.had - a.umur <= 1 ? "merah" : ""}">⏳ ${a.had - a.umur} minggu ${a.mohon ? "sebelum pemohon kecewa" : "sebelum tular"}</div>
      ${a.rujuk ? `<div class="kecil">📨 ${a.dibiayai ? "Dibiayai anda, sedang diselesaikan oleh" : "Dirujuk ke"} <b>${esc(a.agensi)}</b> · maklum balas dalam ${a.rujuk} minggu</div>` : ""}
      ${a.separa ? `<div class="kecil">🟡 <b>${esc(a.agensi)}:</b> ${esc(a.nota)}. Baki kos dikurangkan.${a.perluDana ? ` Agensi boleh selesaikan sepenuhnya jika diberi dana tambahan <b>${RM(a.perluDana)}</b>.` : ""}</div>` : ""}
      ${a.gagal ? `<div class="kecil merah">❌ <b>${esc(a.agensi)}:</b> ${esc(a.nota)}. ${a.perluDana ? `Beri dana tambahan <b>${RM(a.perluDana)}</b> kepada agensi, selesaikan sendiri${a.desak ? "" : " atau desak agensi"}.` : a.desak ? "Perlu selesaikan sendiri." : "Selesaikan sendiri atau desak agensi."}</div>` : ""}
      <div class="baris">${pilihSumber("src-a" + a.id)}<button onclick="selesaiAduan(${a.id})">${a.mohon ? "Luluskan" : "Selesaikan"} ${RM(kosAduan(a))}</button>${a.mohon && !a.rujuk ? `<button class="kedua" onclick="tolakMohon(${a.id})">Tolak dengan baik</button>` : ""}${!a.rujuk && !a.separa && !a.gagal ? `<button class="kedua" onclick="rujukAduan(${a.id})">Rujuk ${esc(agensiAduan(a))}</button>` : ""}${a.perluDana ? `<button onclick="danaAgensi(${a.id})">💰 Beri dana tambahan ${RM(a.perluDana)} kepada agensi</button>` : ""}${a.gagal && !a.desak ? `<button class="kedua" onclick="desakAgensi(${a.id})">📞 Desak agensi (RM500)</button>` : ""}${ahliMajlis() && KATEGORI_PBT.includes(a.k) && !a.rujuk ? `<button class="kedua" onclick="bawaMesyuaratMajlis(${a.id})"${a.majlisW === S.minggu ? " disabled" : ""}>🏛️ ${a.majlisW === S.minggu ? "Ditangguhkan: bawa semula minggu depan" : "Bawa ke Mesyuarat Majlis"}</button>` : ""}</div>
    </div>`;
}

function vAduan() {
  const rek = kadRujukan(S.rujukan.slice(0, 12), "Rekod Rujukan Agensi");
  if (!S.aduan.length) return `<section class="kad"><p>Tiada aduan baru. 👍</p></section>` + rek;
  return `<section class="kad"><p class="kecil">Semua aduan dan permohonan rakyat di ${esc(kerusiLabel())}. Aduan yang diabaikan sehingga tamat tempoh akan <b>tular</b>. Permohonan (bantuan khemah berniaga, kewangan dan lain-lain) boleh diluluskan, dirujuk ke agensi atau ditolak dengan baik. Tekan nama DM untuk lihat masalah DM itu sahaja.</p></section>
    <section class="kad">${S.aduan.map(kadAduan).join("")}</section>${rek}`;
}

function vIsu() {
  if (!S.isu) return `<section class="kad"><p>Tiada isu panas minggu ini. Isu baru muncul secara rawak setiap minggu.</p></section>`;
  const i = S.isu;
  return `<section class="kad isu"><div class="kecil">${esc(i.k)}</div><h2>${esc(i.t)}</h2>
    <div class="baris">Bayar guna: ${pilihSumber("src-isu")}</div>
    ${i.p.map((p, n) => `<button class="pilihan" onclick="jawabIsu(${n})">${esc(p.t)}${p.kos ? ` <span class="kecil">(${RM(p.kos)})</span>` : ""}</button>`).join("")}
    <p class="kecil">Jika tiada respons sebelum minggu seterusnya, rakyat akan kecewa.</p></section>`;
}

function vBantuan() {
  const ms = musimSemasa();
  const t = tarikh();
  const akan = MUSIM.filter((m) => m.bulan > t.bulan).slice(0, 3);
  let h = `<section class="kad"><h2>🎁 Bantuan Musim</h2>
    <p class="kecil">Pembangkang guna duit sendiri, dana parti atau peruntukan khas pembangkang (hangus jika tak habis setahun). Kerajaan boleh guna peruntukan wakil rakyat / dana kerajaan. Dana parti: Ketua peringkat ${templat()?.unit || "Kawasan"} ke atas guna terus; jawatan lain perlu memohon. Bantuan kepada komuniti yang kurang menyokong parti anda dapat <b>bonus rentas kaum</b>.</p>
    <p class="kecil">🕌 Peruntukan hal ehwal agama Islam (portfolio Exco Hal Ehwal Agama / Menteri di JPM Hal Ehwal Agama) hanya untuk urusan Islam: tidak boleh digunakan untuk sambutan agama lain (Tahun Baru Cina, Thaipusam, Deepavali, Krismas) atau rumah ibadat bukan Islam. Gunakan duit sendiri, dana parti atau peruntukan lain.</p></section>`;
  if (!ms.length) h += `<section class="kad"><p>Tiada musim perayaan bulan ini.</p><p class="kecil">Akan datang: ${akan.map((m) => `${m.nama} (${BULAN[m.bulan - 1]})`).join(", ") || "tahun depan"}</p></section>`;
  ms.forEach((m) => {
    h += `<section class="kad"><h3>${m.nama}: ${m.barang}</h3><p class="kecil">${RM(m.seunit)} seunit${m.kaum ? ` · sasaran utama: komuniti ${m.kaum}` : ""}</p>
    <div class="baris"><select id="bm-dm-${m.id}"><option value="semua">Semua DM</option>${DM.map((d, i) => `<option value="${i}">${d.kod} ${esc(d.nama)}</option>`).join("")}</select>
    </div><div class="baris">${inputUnit(m, 100)}</div>
    <div class="baris">${pilihSumber("bm-src-" + m.id)}<button onclick="agihBantuan('${m.id}')">Agih</button></div></section>`;
  });
  return h;
}

// ---------- Sub-tab (tab dalam tab) ----------
let SUBTAB = {};
// senarai: [[id, label, fungsi]] — sub-tab yang kandungannya kosong disembunyikan
// Entri ke-4 `true` = sentiasa ada kandungan: fungsi hanya dipanggil bila sub-tab itu dibuka (lebih laju)
function subTab(kunci, senarai) {
  const ada = senarai.map(([id, n, f, malas]) => [id, n, malas ? f : f(), malas]).filter((x) => x[2]);
  if (!ada.length) return "";
  if (!ada.some((x) => x[0] === SUBTAB[kunci])) SUBTAB[kunci] = ada[0][0];
  const pilih = ada.find((x) => x[0] === SUBTAB[kunci]);
  return `<nav class="subnav" data-k="${kunci}">${ada.map(([id, n]) => `<button class="${id === SUBTAB[kunci] ? "aktif" : ""}" onclick="SUBTAB['${kunci}']='${id}';render()">${n}</button>`).join("")}</nav>` + (pilih[3] ? pilih[2]() : pilih[2]);
}

const ALIAS_SUB_PARTI = { program: "dana", lantikan: "jawatan", jawatanLain: "jawatan", carta: "jawatan" };
function vParti() {
  if (ALIAS_SUB_PARTI[SUBTAB.parti]) SUBTAB.parti = ALIAS_SUB_PARTI[SUBTAB.parti];
  return subTab("parti", [
    ["info", "ℹ️ Info & Tabung", vPartiInfo],
    ["mesyuarat", "🗓️ Mesyuarat", kadMesyuaratSemua, true],
    ["gabungan", "🤝 Gabungan", () => kadGabDinamik() + (typeof kadGabBaru === "function" ? kadGabBaru() : "") + kadGabungan() + kadJawatanGab() + (S.presiden && S.partiBaru && S.partiBaru.gab === "BEBAS" ? `<section class="kad"><h3>🤝 Mohon masuk gabungan (RM3,000)</h3><div class="baris">${["PN", "PH", "BN"].map((g) => `<button onclick="mohonGabungan('${g}')">${g}</button>`).join("")}</div></section>` : "")],
    ["dana", "💰 Dana & Program", () => kadKumpulDana() + kadDanaTambahan() + kadProgramParti()],
    ...(typeof vNiagaParti === "function" ? [["niaga", "📈 Pelaburan & Perniagaan", vNiagaParti, true]] : []),
    ["jawatan", "📋 Jawatan, Lantikan & Carta", () => kadLantikan() + kadJawatanLain() + kadCartaOrganisasi()],
    ["pemilihan", "🗳️ Pemilihan", vPartiPemilihan],
    ["tubuh", "🏗️ Parti Baru / Lompat", () => vPartiTubuh() + kadPartiNPC()],
  ]);
}
function vPartiInfo() {
  const p = parti(), t = templat();
  let h = `<section class="kad"><h2>${esc(p.nama)} (${esc(p.id)})</h2><p class="kecil">Gabungan: ${esc(gab())}${p.ideologi ? " · Ideologi: " + esc(p.ideologi) : ""}</p>`;
  h += `<p>Jawatan: <b>${esc(jawatanBersusun().filter((x) => x.kat !== "Kerajaan" && x.kat !== "GLC").slice(0, 4).map((x) => x.t).join(", ") || "Ahli biasa")}</b> <button class="kecil kedua" onclick="lihatJawatan()">Semua jawatan</button> · Gaji asas: <b>${RM(gajiAsas())}</b> + elaun parti: <b>${RM(elaunParti())}</b> sebulan</p>`;
  if (S.pj && S.pj.jaw === "ketua" && S.pj.sayap !== "induk") h += `<p class="kecil">ℹ️ Ahli ex-officio mesyuarat harian ${esc(sayap("induk").nama)}.</p>`;
  h += `<div class="baris"><button onclick="programParti()">🕌 Hadir program parti (RM500)</button></div></section>`;
  // Tabung
  if (Object.keys(S.tabung).length) {
    h += `<section class="kad"><h3>💰 Tabung Parti</h3>${Object.entries(S.tabung).filter(([k]) => sayap(k) || k === unitTabung()).map(([k, v]) => `<div class="baris-s"><span>${esc(namaUnit(k))}</span><b>${RM(v)}</b></div>`).join("")}
    <p class="kecil">${isKetua() ? `✅ Anda Ketua: boleh guna <b>${esc(namaUnit(unitTabung()))}</b> terus.` : `Anda bukan Ketua peringkat ${t?.unit || "Kawasan"}: guna dana parti perlu <b>memohon</b> dahulu (boleh ditolak).`} Ketua hanya boleh guna tabung unit yang dipimpinnya.</p></section>`;
  }
  return h;
}
function vPartiPemilihan() {
  const t = templat(); let h = "";
  // Pemilihan parti
  if (t && adaParti()) {
    const buka = S.minggu >= S.pemilihan - 4;
    h += `<section class="kad"><h3>🗳️ Pemilihan Parti (setiap 2 tahun)</h3><p class="kecil">Pemilihan seterusnya: <b>${tarikh(S.pemilihan).teks}</b> (${S.pemilihan - S.minggu} minggu). Pencalonan dibuka 4 minggu sebelum.</p>
    <details><summary>Peraturan had jawatan</summary><ol class="kecil">
      <li>Hanya <b>satu jawatan bertanding</b> bagi setiap peringkat, merangkumi semua sayap.</li>
      <li>Jawatan <b>lantikan</b> dikecualikan: Setiausaha, Bendahari, Pengarah Pilihan Raya, Ketua Penerangan dan AJK Lantikan.</li>
      <li><b>Sayap peringkat Negeri dipertandingkan</b>, tetapi <b>badan induk Negeri dilantik</b>: Presiden melantik ${esc(isiNama("{ketuaNegeri}"))}, dan beliau melantik Timbalan, Setiausaha dan lain-lain.</li>
      <li>Ketua sayap ialah <b>ex-officio</b> dalam mesyuarat harian badan induk.</li>
      <li>Jawatan di peringkat berbeza boleh dipegang serentak: anda boleh bertanding satu jawatan ${t.unit}, satu jawatan sayap Negeri <b>dan</b> satu jawatan Pusat.</li></ol></details>
    <details><summary>Elaun jawatan (sebulan, di atas gaji asas ${RM(gajiAsas())})</summary><div class="kecil">
      <b>Pusat (bertanding):</b> ${Object.values(PUSAT_INDUK).map((j) => `${j.nama} ${RM(j.elaun)}`).join(" · ")} · Ketua/Timbalan/Naib/AJK sayap Pusat ${Object.values(PUSAT_SAYAP).map((j) => RM(j.elaun)).join("/")}<br>
      <b>Pusat (lantikan):</b> ${LANTIKAN.pusat.map((j) => `${esc(isiNama(j.nama))} ${RM(j.elaun)}`).join(" · ")}<br>
      <b>Sayap Negeri (bertanding):</b> Ketua/Timbalan/Naib/AJK ${Object.values(NEGERI_SAYAP).map((j) => RM(j.elaun)).join("/")}<br>
      <b>Negeri (lantikan):</b> ${LANTIKAN.negeri.map((j) => `${esc(isiNama(j.nama))} ${RM(j.elaun)}`).join(" · ")}<br>
      <b>${t.unit} (bertanding, badan induk ×${GANDA_INDUK}):</b> ${JAWATAN_SAYAP.map((j) => `${j.id === "ketua" ? "Ketua" : j.id === "ajk" ? "AJK" : j.nama({ ketua: "" }).trim()} ${RM(j.elaun)} (induk ${RM(j.elaun * GANDA_INDUK)})`).join(" · ")}<br>
      <b>${t.unit} (lantikan):</b> ${LANTIKAN.kawasan.map((j) => `${esc(isiNama(j.nama))} ${RM(j.elaun)}`).join(" · ")}</div></details>`;
    if (buka && S.calonJawatan === undefined) {
      h += `<p><b>Pencalonan dibuka!</b> Pilih SATU jawatan di peringkat ${t.unit}:</p><div class="pilih-jaw">`;
      t.sayap.forEach((s) => {
        const ok = layakSayap(s);
        h += `<div class="sayap"><b>${esc(s.nama)}</b>${ok ? "" : ` <span class="kecil merah">(tidak layak: ${sebabTakLayak(s)})</span>`}`;
        JAWATAN_SAYAP.forEach((j) => {
          h += `<label class="${ok ? "" : "mati"}"><input type="radio" name="jaw" ${ok ? "" : "disabled"} value='${JSON.stringify({ sayap: s.id, jaw: j.id })}'> ${esc(j.nama(s))} <span class="kecil">(${RM(j.elaun * (s.id === "induk" ? GANDA_INDUK : 1))}/bln)</span></label>`;
        });
        h += `</div>`;
      });
      h += `<label><input type="radio" name="jaw" value="tiada"> Tidak bertanding</label></div>`;
      h += `<p><b>Sayap peringkat Negeri ${esc(S.kerusi.nnama)}</b> (pilihan, boleh serentak). Badan induk Negeri dilantik; sayap Negeri dipertandingkan.</p><div class="pilih-jaw">`;
      const kiniN = S.pjNegeri ? JSON.stringify(S.pjNegeri) : "";
      t.sayap.filter((s) => s.id !== "induk").forEach((s) => {
        const ok = layakSayap(s);
        h += `<div class="sayap"><b>${esc(namaSayapNegeri(s))}</b>${ok ? "" : ` <span class="kecil merah">(tidak layak: ${sebabTakLayak(s)})</span>`}`;
        JAWATAN_SAYAP.forEach((j) => {
          const pj = { sayap: s.id, jaw: j.id }, info = NEGERI_SAYAP[j.id], v = JSON.stringify(pj);
          const boleh = ok && S.pengaruh >= info.min;
          h += `<label class="${boleh ? "" : "mati"}"><input type="radio" name="jawn" ${boleh ? "" : "disabled"} ${v === kiniN && boleh ? "checked" : ""} value='${v}'> ${esc(namaJawatanNegeri(pj))}${v === kiniN ? " (penyandang)" : ""} <span class="kecil">(${RM(info.elaun)}/bln${ok && S.pengaruh < info.min ? ` · perlu pengaruh ${info.min}` : ""})</span></label>`;
        });
        h += `</div>`;
      });
      h += `<label><input type="radio" name="jawn" value="tiada" ${kiniN ? "" : "checked"}> Tidak bertanding di Negeri</label></div>`;
      h += `<p><b>Peringkat Pusat</b> (pilihan, boleh serentak). Semua jawatan dari Presiden ke bawah dipertandingkan. <span class="kecil">Pengaruh anda ${Math.round(S.pengaruh)}</span></p><div class="pilih-jaw">`;
      const kiniP = S.pjPusat ? JSON.stringify(S.pjPusat) : "";
      t.sayap.forEach((s) => {
        const ok = layakSayap(s);
        h += `<div class="sayap"><b>${esc(s.id === "induk" ? parti().id + " Pusat" : namaSayapPusat(s))}</b>${ok ? "" : ` <span class="kecil merah">(tidak layak: ${sebabTakLayak(s)})</span>`}`;
        JAWATAN_SAYAP.forEach((j) => {
          const pj = { sayap: s.id, jaw: j.id }, info = infoPusat(pj), v = JSON.stringify(pj);
          const sbP = jawPresiden(pj) ? sebabTakLayakPresiden() : "";
          const boleh = ok && S.pengaruh >= info.min && !sbP;
          h += `<label class="${boleh ? "" : "mati"}"><input type="radio" name="jawp" ${boleh ? "" : "disabled"} ${v === kiniP && boleh ? "checked" : ""} value='${v}'> ${esc(namaJawatanPusat(pj))}${v === kiniP ? " (penyandang)" : ""} <span class="kecil">(${RM(info.elaun)}/bln${ok && S.pengaruh < info.min ? ` · perlu pengaruh ${info.min}` : ""})</span>${ok && sbP ? `<br><span class="kecil merah">🕌 ${esc(sbP)}</span>` : ""}</label>`;
        });
        h += `</div>`;
      });
      h += `<label><input type="radio" name="jawp" value="tiada" ${kiniP ? "" : "checked"}> Tidak bertanding di Pusat</label></div><button onclick="pilihCalonJawatan()">Hantar borang pencalonan</button>`;
    } else if (buka && (S.calonJawatan || S.calonPusat || S.calonNegeri)) {
      h += `<p>📝 Anda bertanding: <b>${esc([S.calonJawatan ? namaJawatan(S.calonJawatan) : null, S.calonNegeri ? namaJawatanNegeri(S.calonNegeri) : null, S.calonPusat ? namaJawatanPusat(S.calonPusat) : null].filter(Boolean).join(" dan "))}</b>. Sistem menyekat pencalonan jawatan lain di peringkat yang sama.</p><p class="kecil">Kekuatan kempen: ${Math.round(S.kempenParti)}</p><button onclick="kempenDalamParti()">🍛 Jamuan & lobi perwakilan (RM2,000)</button>`;
    } else if (buka) h += `<p>Anda tidak bertanding kali ini.</p>`;
    h += `</section>`;
  }
  return h;
}
function vPartiTubuh() {
  let h = "";
  // Tubuh parti
  if (!S.presiden) {
    if (S.partiBaru && !S.partiBaru.lulus) h += `<section class="kad"><p>📄 Permohonan parti <b>${esc(S.partiBaru.nama)}</b> sedang diproses RoS (keputusan ${tarikh(S.partiBaru.siap).teks}).</p></section>`;
    else h += `<section class="kad"><h3>🏛️ Tubuh Parti Baru (RM8,000)</h3>
      <div class="borang"><input id="pb-nama" placeholder="Nama parti"><input id="pb-sing" placeholder="Singkatan" maxlength="8">
      <select id="pb-ideo"><option>Islamik</option><option>Nasionalis Melayu</option><option>Multikaum</option><option>Reformis</option><option>Sosialis</option><option>Kenegerian (${esc(S.kerusi.nnama)})</option></select>
      <select id="pb-templat"><option value="PAS">Templat PAS (Kawasan)</option><option value="UMNO">Templat UMNO (Bahagian)</option><option value="PKR">Templat PKR (Cabang)</option><option value="UMUM">Templat umum</option></select>
      <label>Warna <input id="pb-warna" type="color" value="#6a1b9a"></label></div>
      <p class="kecil">Permohonan kepada RoS ambil 4 minggu dan boleh ditolak. Jika anda wakil rakyat, keluar parti akan mengosongkan kerusi (anti-lompat parti).</p>
      <button onclick="tubuhParti()">Hantar permohonan RoS</button></section>`;
    h += `<section class="kad"><h3>🐸 Sertai parti lain</h3><div class="baris">${PARTI.filter((x) => x.id !== S.parti).map((x) => `<button class="kedua" onclick="lompatParti('${x.id}')">${x.id}</button>`).join("")}</div></section>`;
  }
  return h;
}

function kadKemahiran(k) {
  lvl(k.id); const s = S.skill[k.id];
  return `<section class="kad skill"><div class="baris-s"><b>${esc(k.nama)}</b><span>Tahap ${s.lvl}/10</span></div>${bar(s.lvl * 10, "#3f6ad8")}
    <div class="kecil">XP ${s.xp}/100 · ${esc(k.kesan)}</div>
    ${s.lvl < 10 ? `<button onclick="latih('${k.id}')">${esc(k.kursus)} — ${RM(kosKursus(k.id))}</button>` : "<span class='hijau'>Maksimum</span>"}</section>`;
}
function vKemahiran() {
  const purata = KEMAHIRAN.reduce((a, k) => a + lvl(k.id), 0) / KEMAHIRAN.length;
  const ringkas = () => `<section class="kad"><h3>📊 Ringkasan Kemahiran</h3><p class="kecil">Kemahiran naik melalui kursus berbayar atau XP daripada aktiviti harian (100 XP = 1 tahap). Tahap maksimum 10. Purata tahap anda: <b>${purata.toFixed(1)}</b>.</p>
    ${KATEGORI_KEMAHIRAN.map(([kat, nama]) => { const s = KEMAHIRAN.filter((k) => k.kat === kat); return `<h3>${nama}</h3>${s.map((k) => `<div class="baris-s"><span>${esc(k.nama)}</span><b>${lvl(k.id)}/10</b></div>${bar(lvl(k.id) * 10, "#3f6ad8")}`).join("")}`; }).join("")}</section>`;
  return subTab("kemahiran", [
    ["ringkasan", "📊 Ringkasan", ringkas],
    ["latihan", "🎯 Latihan & Kelebihan", vLatihan],
    ...KATEGORI_KEMAHIRAN.map(([kat, nama]) => [kat, `${nama} (${KEMAHIRAN.filter((k) => k.kat === kat).length})`, () => KEMAHIRAN.filter((k) => k.kat === kat).map(kadKemahiran).join("")]),
  ]);
}

function vPRN() {
  const f = fasaPRN();
  let h = `<section class="kad"><h2>🗳️ ${esc(namaPR())} — ${esc(kerusiLabel())}</h2><p>Hari mengundi${f === "awal" && !sudahBubar() ? " (paling lewat, jika tidak dibubar lebih awal)" : ""}: <b>${tarikh(S.prn).teks}</b> (${S.prn - S.minggu} minggu lagi)</p>
  <p class="kecil">${jenisKerusi() === "dun" ? `Kerajaan Negeri ${esc(S.kerusi.nnama)} sekarang: <b>${S.kerajaan.join(" + ")}</b>. ` : ""}Kerajaan Persekutuan: ${kerajaanPusat().join(" + ")}. Keputusan semua kerusi lain di seluruh Malaysia disimulasi (lihat menu Pilihan Raya → Peta Malaysia).</p></section>` + kadPembubaran() + kadRunding();
  if (f === "awal") h += `<section class="kad"><p>${jenisKerusi() === "dun" ? "DUN" : "Parlimen"} belum dibubarkan. Kerajaan boleh membubarkannya selepas 3 tahun. Pemilihan calon dibuat oleh parti 8 minggu sebelum hari mengundi. Peluang anda dipilih bergantung pada <b>jawatan parti, pengaruh dan kemahiran Rangkaian</b>.</p></section>`;
  if (f === "kempen") {
    if (!S.calon) {
      h += `<section class="kad"><p>Anda bukan calon.</p>${gab() !== "BEBAS" || S.parti === "BEBAS" ? `<button class="kedua" onclick="bertandingBebas()">Bertanding sebagai calon bebas</button>` : ""}</section>`;
    } else if (!S.manifesto) {
      h += `<section class="kad"><h3>📜 Manifesto Parti / Gabungan</h3>`;
      if (S.presiden) {
        const semua = [...new Set(Object.values(JANJI_PARTI).flat())];
        h += `<p class="kecil">Anda Presiden: anda yang putuskan manifesto parti. Pilih 1–3:</p>${semua.map((j) => `<label><input type="checkbox" name="janjip" value="${esc(j)}"> ${esc(j)}</label>`).join("")}`;
      } else h += `<p class="kecil">Diputuskan oleh parti/gabungan:</p><ul>${(JANJI_PARTI[gab()] || []).map((j) => `<li>${esc(j)}</li>`).join("") || "<li>Tiada</li>"}</ul>`;
      h += `</section><section class="kad"><h3>📝 Manifesto Calon (pilih 1–3)</h3><p class="kecil">Janji tidak boleh bercanggah dengan dasar parti, atau tindakan disiplin dikenakan.</p>
      ${JANJI_CALON.map((j, i) => `<label><input type="checkbox" name="janji" value="${i}"> ${esc(j.t)} <span class="kecil">(kos ${RM(j.kos)})</span></label>`).join("")}
      <button onclick="simpanManifesto()">Umumkan manifesto</button></section>`;
    } else {
      h += `<section class="kad"><h3>📜 Manifesto anda</h3><ul>${S.manifesto.calon.map((j) => `<li>${esc(j.t)}</li>`).join("")}</ul><p class="kecil">Parti: ${S.manifesto.parti.map(esc).join("; ") || "-"}</p>
      <p>🎤 Ceramah semasa tempoh kempen <b>1.5× lebih berkesan</b>. Perkukuh jentera untuk naikkan keluar mengundi penyokong.</p></section>`;
    }
  }
  if (S.janji.length) {
    h += `<section class="kad"><h3>✅ Penjejak Janji</h3>${S.janji.map((j, n) => `<div class="janji"><span>${j.done ? "✅" : "⏳"} ${esc(j.t)}</span>${j.done ? "" : `<div class="baris">${pilihSumber("src-j" + n)}<button onclick="tunaikanJanji(${n})">Tunaikan ${RM(j.kos)}</button></div>`}</div>`).join("")}
    <p class="kecil">Janji yang tidak ditunaikan akan digunakan lawan pada PRN akan datang.</p></section>`;
  }
  if (S.rekodPRN.length) h += `<section class="kad"><h3>Rekod PRN</h3>${S.rekodPRN.map((r) => `<div>${r.tahun}: ${r.calon ? (r.menang ? "🎉 Menang" : "Kalah") + ` (${r.tk.toLocaleString()} vs ${r.tl.toLocaleString()})` : "Tidak bertanding"}</div>`).join("")}</section>`;
  return h;
}

const ALIAS_SUB_KERAJAAN = { status: null, majoriti: null, belanjawan: null, kabinet: "negara", dewan: "negara", glc: "negeri", elaun: "peruntukan" };
function vKerajaan() {
  const adaDun = MALAYSIA.find((n) => n.id === S.kerusi.nid).parlimen.some((p) => p.dun?.length);
  const utama = jenisKerusi() === "dun" && adaDun ? "negeri" : "negara";
  if (SUBTAB.kerajaan in ALIAS_SUB_KERAJAAN) SUBTAB.kerajaan = ALIAS_SUB_KERAJAAN[SUBTAB.kerajaan] || utama;
  if (!SUBTAB.kerajaan) SUBTAB.kerajaan = utama;
  const nPeg = Object.keys(S.pegawai || {}).length + Object.values(S.unitPeg || {}).reduce((a, x) => a + x.length, 0);
  return kadRunding() + subTab("kerajaan", [
    ["negeri", `🏛️ Negeri ${esc(S.kerusi.nnama)}`, () => vKerajaanNegeri(adaDun)],
    ["negara", "🇲🇾 Persekutuan", vKerajaanNegara],
    ["parlimen", `🏛️ Parlimen${typeof dewan === "function" && dewan().tunggu.some((x) => x.lv === "pusat") ? ` (${dewan().tunggu.filter((x) => x.lv === "pusat").length})` : ""}`, () => (typeof vParlimen === "function" ? vParlimen() : "")],
    ["dun", `📜 DUN${typeof dewan === "function" && dewan().tunggu.some((x) => x.lv !== "pusat") ? ` (${dewan().tunggu.filter((x) => x.lv !== "pusat").length})` : ""}`, () => (typeof vDUN === "function" ? vDUN() : "")],
    ["peruntukan", "💰 Peruntukan & Gaji", () => kadPeruntukan() + jadualElaun()],
    ["pegawai", `👔 Pegawai (${nPeg})`, () => kadPegawai() + kadUnitPeg()],
    ["gelaran", "🎖️ Gelaran", vGelaran],
  ]);
}
function vKerajaanNegeri(adaDun) {
  const kn = adaDun ? juris(S.kerusi.nid) : null;
  let h = `<section class="kad"><h2>🏛️ Kerajaan Negeri ${esc(S.kerusi.nnama)}</h2>`;
  if (!adaDun) h += `<p class="kecil">${esc(S.kerusi.nnama)} tiada Dewan Undangan Negeri (ditadbir Kerajaan Persekutuan). Maklumat PBT & GLC berkaitan dipaparkan di bawah.</p>`;
  else h += `<p>Kerajaan negeri: <b>${esc((kn?.kerajaan || S.kerajaan).join(" + "))}</b> · ${esc(gelaranKetua())}${S.mb ? ": <b>Anda</b>" : ""}</p>
    <p class="kecil">Status anda: <b>${S.mb ? gelaranKetua() : S.exco ? "Exco Kerajaan Negeri" : S.adun && jenisKerusi() === "dun" ? `${wakil()} ${kerajaanNegeri() ? "Kerajaan" : "Pembangkang"}` : "Bukan ADUN"}</b>. Exco/MB tidak boleh memegang jawatan Menteri; had Exco 10 orang.</p>`;
  h += `</section>`;
  if (adaDun) h += kadPembubaran(S.kerusi.nid);
  if (S.exco) {
    h += `<section class="kad"><h3>Portfolio anda (${S.exco.length})</h3><ul>${S.exco.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p>Dana ${S.mb ? gelaranKetua() : "Exco"}: <b>${RM(S.danaNegeri)}</b></p></section>`;
    const t = tarikh();
    if (!S.mb && t.bulan === 10 && S.cadanganTahun !== t.tahun) {
      h += `<section class="kad"><h3>📊 Cadangan Belanjawan Negeri ${t.tahun + 1}</h3><p class="kecil">MB menyediakan belanjawan berdasarkan cadangan Exco. Hantar cadangan untuk setiap portfolio:</p>
      ${S.exco.map((p, n) => `<div class="baris-s"><span>${esc(p)}</span><select id="cb-${n}"><option value="0">Rendah RM50k</option><option value="1" selected>Sederhana RM100k</option><option value="2">Tinggi RM200k</option></select></div>`).join("")}
      <button onclick="hantarCadangan()">Hantar kepada MB</button></section>`;
    } else if (!S.mb) h += `<section class="kad"><p class="kecil">Cadangan belanjawan negeri boleh dihantar setiap bulan Oktober.</p></section>`;
  }
  if (typeof kadPembangkang === "function") h += kadPembangkang("negeri") + kadPusatRunding();
  if (adaDun) h += `<section class="kad"><h3>🗳️ Sokongan Majoriti ${esc(gelaranKetua())}</h3>${kadSokongan("mb")}</section>`;
  h += kadBelanjawanNegeri() + kadMajlis() + kadGLC("negeri");
  return h;
}
function vKerajaanNegara() {
  let h = `<section class="kad"><h2>🇲🇾 Kerajaan Persekutuan</h2><p>Kerajaan Persekutuan: <b>${esc(kerajaanPusat().join(" + "))}</b></p>
    <p class="kecil">Status anda: <b>${kabinet() ? gelaranKabinet() : mp() ? `Ahli Parlimen ${S.kerusi.pkod} (${kerajaanPusat().includes(gab()) ? "Kerajaan" : "Pembangkang"})` : senator() ? "Senator" : "Bukan Ahli Parlimen"}</b>. ADUN dan Ahli Parlimen boleh dipegang serentak.</p></section>`;
  h += kadPembubaran("pusat");
  if (typeof kadPembangkang === "function") h += kadPembangkang("pusat");
  h += `<section class="kad"><h3>🗳️ Sokongan Majoriti Perdana Menteri</h3>${kadSokongan("pm")}</section>`;
  h += kadKabinet() + kadBelanjawan() + kadSenator() + kadGLC("pusat");
  return h;
}
function vKerajaanStatus() {
  let h = `<section class="kad"><h2>🏢 Jawatan Kerajaan</h2>
  <ul class="kecil"><li>ADUN dan Ahli Parlimen boleh dipegang serentak.</li><li>Exco/MB <b>tidak boleh</b> memegang jawatan Menteri/Timbalan Menteri — pilih negeri atau persekutuan.</li><li>Had Exco: 10 orang (tidak termasuk MB); setiap Exco & MB memegang lebih dari satu portfolio.</li></ul>
  <p>Status: <b>${S.mb ? gelaranKetua() : S.exco ? "Exco Kerajaan Negeri" : S.adun ? `${wakil()} ${kerajaanNegeri() ? "Kerajaan" : "Pembangkang"}` : "Bukan wakil rakyat"}</b></p>
  <p class="kecil">Kerajaan ${jenisKerusi() === "dun" ? "Negeri " + esc(S.kerusi.nnama) : "Persekutuan"}: ${S.kerajaan.join(" + ")}</p>`;
  h += `</section>` + kadPembubaran();
  if (S.exco) {
    h += `<section class="kad"><h3>Portfolio anda (${S.exco.length})</h3><ul>${S.exco.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p>Dana ${S.mb ? gelaranKetua() : "Exco"}: <b>${RM(S.danaNegeri)}</b></p></section>`;
    const t = tarikh();
    if (S.mb) {}
    else if (t.bulan === 10 && S.cadanganTahun !== t.tahun) {
      h += `<section class="kad"><h3>📊 Cadangan Belanjawan Negeri ${t.tahun + 1}</h3><p class="kecil">MB menyediakan belanjawan berdasarkan cadangan Exco. Hantar cadangan untuk setiap portfolio:</p>
      ${S.exco.map((p, n) => `<div class="baris-s"><span>${esc(p)}</span><select id="cb-${n}"><option value="0">Rendah RM50k</option><option value="1" selected>Sederhana RM100k</option><option value="2">Tinggi RM200k</option></select></div>`).join("")}
      <button onclick="hantarCadangan()">Hantar kepada MB</button></section>`;
    } else h += `<section class="kad"><p class="kecil">Cadangan belanjawan negeri boleh dihantar setiap bulan Oktober.</p></section>`;
  }
  h += `<section class="kad"><h3>🚧 Belum dibina (fasa seterusnya)</h3><ul class="kecil"><li>PRU penuh (222 kerusi) & pelantikan Menteri</li><li>Pembentukan kabinet oleh PM (pecah/gabung kementerian)</li><li>MB menyusun barisan Exco sendiri</li><li>Pertandingan pemain lain (NPC) yang lebih terperinci dalam pemilihan parti</li><li>Bertanding DUN & Parlimen serentak</li></ul></section>`;
  return h;
}

function vLog() {
  return `<section class="kad log">${S.log.map((l) => `<div class="${l.jenis}"><span class="kecil">M${l.w + 1}</span> ${esc(l.t)}</div>`).join("")}</section>
  <section class="kad"><button class="kedua" onclick="mulaSemula()">🔄 Mula semula</button></section>`;
}

let MULA_PILIH = { nid: "kedah", pkod: "P.015", dkod: "N.28" };
function renderMula() {
  const m = MULA_PILIH, n = cariNegeri(m.nid) || MALAYSIA[0];
  const p = n.parlimen.find((x) => x.kod === m.pkod) || n.parlimen[0];
  const d = p.dun.length ? (p.dun.find((x) => x.kod === m.dkod) || p.dun[0]) : null;
  MULA_PILIH = { nid: n.id, pkod: p.kod, dkod: d?.kod || null };
  const info = d || p, hasil = d ? d.prn : p.pru, k = kaumNorm(info.kaum);
  const kini = NEGERI_INFO[n.id].kerajaan;
  $("#app").innerHTML = `<div class="mula">
    ${logoPenuh()}<p class="sub">Simulasi politik Malaysia · pilih kawasan anda di seluruh Malaysia</p><div class="baris" style="justify-content:center"><button class="kedua" onclick="bukaMenu()">☰ Menu: muat simpanan · import · tetapan</button></div>
    <section class="kad borang">
      <h3>1. Pilih kawasan</h3>
      <label>Negeri <select onchange="MULA_PILIH={nid:this.value};renderMula()">${MALAYSIA.map((x) => `<option value="${x.id}" ${x.id === n.id ? "selected" : ""}>${esc(x.nama)}</option>`).join("")}</select></label>
      <label>Parlimen <select onchange="MULA_PILIH={nid:'${n.id}',pkod:this.value};renderMula()">${n.parlimen.map((x) => `<option value="${x.kod}" ${x.kod === p.kod ? "selected" : ""}>${esc(x.kod)} ${esc(x.nama)}</option>`).join("")}</select></label>
      ${p.dun.length ? `<label>DUN <select onchange="MULA_PILIH.dkod=this.value;renderMula()">${p.dun.map((x) => `<option value="${x.kod}" ${x.kod === d.kod ? "selected" : ""}>${esc(x.kod)} ${esc(x.nama)}</option>`).join("")}</select></label>`
        : `<p class="kecil">Wilayah Persekutuan tiada DUN: anda akan bertanding kerusi Parlimen (PRU16).</p>`}
      <div class="info-kerusi">
        <b>${esc(d ? d.kod + " " + d.nama : p.kod + " " + p.nama)}</b>
        <div class="kecil">${(info.pemilih || 0).toLocaleString()} pemilih · ${d ? d.ndm + " DM" : ""} · Melayu ${k.melayu.toFixed(0)}% · Cina ${k.cina.toFixed(0)}% · India ${k.india.toFixed(0)}% · Lain ${k.lain.toFixed(0)}%</div>
        <div class="kecil">${hasil ? `Keputusan ${hasil.tahun}: ` + Object.entries(hasil.undi).sort((a, b) => b[1] - a[1]).map(([b, v]) => `${b} ${v}%`).join(" · ") : "Tiada data keputusan lepas"}</div>
        <div class="kecil">Kerajaan ${n.jenis === "wp" ? "Persekutuan" : "Negeri"}: ${kini.join(" + ")}</div>
      </div>
      <h3>2. Watak anda</h3>
      <label>Nama watak <input id="f-nama" value="" placeholder="cth. Ahmad Bin Ali"></label>
      <label>Jantina <select id="f-jan"><option value="L">Lelaki</option><option value="P">Perempuan</option></select></label>
      <label>Umur <input id="f-umur" type="number" value="32" min="21" max="80"></label>
      <label>Agama <select id="f-agama"><option value="islam">Islam</option><option value="bukan">Bukan Islam</option></select></label>
      <p class="kecil">Ahli PAS mesti Melayu Islam. Pemain bukan Islam dalam PAS menjadi ahli bersekutu dan hanya layak dalam Dewan Himpunan Pendukung PAS (DHPP).</p>
      <label>Parti <select id="f-parti">${PARTI.map((x) => `<option value="${x.id}">${x.id} — ${esc(x.nama)} (${x.gab})</option>`).join("")}</select></label>
      <p class="kecil">Mahu tubuh parti sendiri? Mulakan sebagai ahli mana-mana parti, kemudian buka menu Politik → Parti Baru / Lompat.</p>
      <button class="besar" onclick="gameBaru({...MULA_PILIH,nama:$('#f-nama').value.trim(),jantina:$('#f-jan').value,umur:$('#f-umur').value,agama:$('#f-agama').value,parti:$('#f-parti').value})">Mula ▶</button>
    </section>
    <p class="kecil">Nama Negeri, Parlimen, DUN, DM & parti adalah sebenar (warta SPR melalui Wikipedia). Semua watak (NPC) adalah rekaan.</p></div>`;
}

// ---------- Modal & toast ----------
function modal(tajuk, html, butang = [["OK", null]], tahan = false) {
  const m = document.createElement("div");
  m.className = "modal";
  m.innerHTML = `<div class="modal-k"><h2>${tajuk}</h2><div class="modal-i">${html}</div><div class="baris modal-b"></div></div>`;
  const b = m.querySelector(".modal-b");
  butang.forEach(([t, fn], idx) => {
    const el = document.createElement("button"); el.textContent = t; if (idx) el.className = "kedua";
    if (tahan) { el.disabled = true; setTimeout(() => (el.disabled = false), DM.length * LAJU() + 300); }
    el.onclick = () => { m.remove(); if (fn) fn(); render(); };
    b.appendChild(el);
  });
  document.body.appendChild(m);
}
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

// ---------- Mula ----------
// Pasang data simpanan (dari storan, slot atau fail import) dengan migrasi. Pulangkan true jika berjaya.
async function pasangSimpanan(data) {
  S = data;
  if (S && S.kerusi) {
    S.ahli ??= 0; S.cd ??= {}; S.kutipan ??= true; S.potongan ??= 0;
    S.lantik ??= { pusat: null, negeri: null, kawasan: S.lantikan ? "ajk" : null }; delete S.lantikan;
    S.tawaran ??= []; S.barisan ??= {}; S.agama ??= "islam";
    if (typeof S.pjPusat === "string") S.pjPusat = { sayap: "induk", jaw: { tpresiden: "timbalan", npresiden: "naib", ajkpusat: "ajk" }[S.pjPusat] };
    if (typeof S.calonPusat === "string") S.calonPusat = null;
    S.pjNegeri ??= null; S.calonNegeri ??= null;
    S.agm ??= S.pemilihan > S.minggu ? S.pemilihan : S.minggu + 8; S.usul ??= []; S.usulLulus ??= []; S.mesyuarat ??= null;
    S.gabKerusi ??= {}; S.rujukan ??= []; S.ahliAwal ??= S.ahli;
    if (S.presiden && !S.pjPusat) S.pjPusat = { sayap: "induk", jaw: "ketua" };
    try { await muatDM(S.kerusi.nid); binaDM(); nasional(); semakKerajaan(true); segerakPRN(); } catch (e) { S = null; }
  } else S = null;
  return !!S;
}
(async () => {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SIMPAN)); } catch (e) { d = null; }
  try {
    await pasangSimpanan(d);
    try { render(); } catch (e) { console.error(e); TAB = "utama"; render(); } // cuba sekali lagi di tab utama
    window.__BOOT_OK = true;
  } catch (e) {
    console.error(e);
    (window.__BOOT_RALAT ||= []).push(String(e && (e.stack || e.message) || e).slice(0, 400));
    if (typeof bootPulih === "function") bootPulih("⚠️ Simpanan tidak dapat dibuka", "Simpanan permainan anda menghadapi ralat dengan versi game terkini. Cuba muat semula, atau mula baru (simpanan lama disandarkan, bukan dipadam).");
  }
})();
