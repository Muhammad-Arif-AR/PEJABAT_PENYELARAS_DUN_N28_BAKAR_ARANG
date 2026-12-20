// ============================================================
// GARIS MASA KERJAYA (P3, pakej 5.2)
// Semua peristiwa penting dalam kerjaya pemain direkod secara kekal (log biasa hanya menyimpan 120 entri):
//   - entri log bertanda "penting" dikelaskan secara automatik ikut jenis;
//   - perubahan jawatan parti dan kerajaan dikesan setiap minggu (dapat / hilang jawatan);
//   - keputusan pilihan raya dipautkan kepada log faktor PRU.
// Pemain boleh menapis ikut jenis dan tahun, dan membuka rekod asal setiap peristiwa
// (teks penuh, log dan berita minggu itu, punca perubahan atau pecahan faktor PRU).
// State: S.garisMasa [{ id, w, jenis, t, ref }], S._jawGM (snapshot jawatan minggu lepas)
// ============================================================
const JENIS_GM = {
  pilihanraya: { ikon: "🗳️", nama: "Pilihan raya" },
  jawatan: { ikon: "🎖️", nama: "Jawatan" },
  parti: { ikon: "🏛️", nama: "Parti dan gabungan" },
  krisis: { ikon: "⚠️", nama: "Krisis dan kontroversi" },
  pencapaian: { ikon: "🏆", nama: "Pencapaian" },
  peribadi: { ikon: "🧑", nama: "Peribadi dan keluarga" },
  lain: { ikon: "📌", nama: "Lain-lain" },
};
const HAD_GM = 400;
let GM_TAPIS = { jenis: "semua", tahun: "semua" };
function kelasGM(t) {
  const s = String(t).replace(/<[^>]+>/g, "");
  if (/🗳️|PRU|PRN|PRK|pilihan raya|undi|menang kerusi|kalah|calon/i.test(s)) return "pilihanraya";
  if (/SPRM|skandal|krisis|tular|disiasat|didakwa|mahkamah|digantung|dipecat|disiplin|undi tidak percaya|⚠️|😬|🚨/i.test(s)) return "krisis";
  if (/dilantik|jawatan|Exco|Menteri|Presiden|Ketua|Timbalan|Naib|AJK|Speaker|Senator|Datuk Bandar|ahli majlis|🎖️|👔/i.test(s)) return "jawatan";
  if (/parti|gabungan|keluar|sertai|lompat|bertukar|muafakat|PAS|UMNO|PKR|DAP|BERSATU|AMANAH|🏛️|🤝/.test(s)) return "parti";
  if (/🏆|pencapaian|anugerah|gelaran|darjah|cabaran berjaya/i.test(s)) return "pencapaian";
  if (/anak|kahwin|berkahwin|pasangan|isteri|suami|kesihatan|hospital|bersara|meninggal|pewaris|👶|💍|🌅|🕊️|👑/i.test(s)) return "peribadi";
  return "lain";
}
function tambahGM(jenis, t, ref = null, w = S.minggu) {
  if (!S || !t) return null;
  const L = (S.garisMasa ??= []), teks = String(t).replace(/<[^>]+>/g, "").trim();
  if (L.some((x) => x.w === w && x.t === teks)) return null;
  const e = { id: (S._idGM = (S._idGM || 0) + 1), w, jenis: JENIS_GM[jenis] ? jenis : "lain", t: teks, ref };
  L.push(e);
  if (L.length > HAD_GM) {
    // Buang entri "lain" yang paling lama dahulu supaya peristiwa utama kekal
    const i = L.findIndex((x) => x.jenis === "lain");
    L.splice(i >= 0 ? i : 0, 1);
  }
  return e;
}
// Snapshot semua jawatan (parti dan kerajaan) untuk dibanding setiap minggu
function jawatanGM() {
  const j = [];
  try { (typeof senaraiJawatan === "function" ? senaraiJawatan() : []).forEach((x) => x && j.push(x)); } catch (e) { /* abai */ }
  if (S.adun) j.push(`${typeof wakil === "function" ? wakil() : "Wakil rakyat"} ${typeof kerusiLabel === "function" ? kerusiLabel() : ""}`.trim());
  if (S.mb) j.push("Menteri Besar / Ketua Menteri");
  else if (S.exco?.length) j.push("Exco " + S.exco.map((x) => x.nama || x).join(", "));
  if (S.kabinet?.jaw) j.push({ pm: "Perdana Menteri", tpm: "Timbalan Perdana Menteri", menteri: "Menteri", tmenteri: "Timbalan Menteri" }[S.kabinet.jaw] + (S.kabinet.kem?.length ? ` (${S.kabinet.kem.map((k) => k.nama || k).join(", ")})` : ""));
  return j;
}
function semakJawatanGM() {
  const kini = jawatanGM(), lama = S._jawGM;
  S._jawGM = kini;
  if (!lama) return;
  const adaLogJaw = (S.garisMasa || []).some((x) => x.w === S.minggu && x.jenis === "jawatan");
  kini.filter((x) => !lama.includes(x)).forEach((x) => { if (!adaLogJaw) tambahGM("jawatan", `Memegang jawatan baharu: ${x}.`); });
  lama.filter((x) => !kini.includes(x)).forEach((x) => tambahGM("jawatan", `Tidak lagi memegang jawatan: ${x}.`));
  if (S._partiGM && S._partiGM !== S.parti) tambahGM("parti", `Bertukar parti daripada ${S._partiGM} kepada ${S.parti === "BEBAS" ? "calon bebas" : S.parti}.`);
  S._partiGM = S.parti;
}
// Isi garis masa untuk simpanan lama: daripada log penting dan rekod pilihan raya
function isiAwalGM() {
  if (S.garisMasa) return;
  S.garisMasa = [];
  tambahGM("lain", `Memulakan kerjaya politik sebagai ahli ${S.parti === "BEBAS" ? "bebas" : S.parti} di ${typeof kerusiLabel === "function" ? kerusiLabel() : "kawasan sendiri"}.`, null, 0);
  [...(S.log || [])].reverse().filter((l) => String(l.jenis).includes("penting")).forEach((l) => tambahGM(kelasGM(l.t), l.t, null, l.w));
  S._jawGM = jawatanGM(); S._partiGM = S.parti;
}
function tahunGM() { return [...new Set((S.garisMasa || []).map((x) => tarikh(x.w).tahun))].sort(); }
function kadGarisMasa() {
  if (!S) return "";
  isiAwalGM();
  const L = S.garisMasa;
  const bil = Object.keys(JENIS_GM).map((k) => [k, L.filter((x) => x.jenis === k).length]).filter(([, n]) => n);
  return `<section class="kad"><h3>🕰️ Garis masa kerjaya</h3><p class="kecil">${L.length} peristiwa direkod sejak ${tarikh(L[0]?.w ?? 0).bulanTeks}. ${bil.map(([k, n]) => `${JENIS_GM[k].ikon} ${n}`).join(" · ")}</p>
    ${L.slice(-3).reverse().map((e) => `<div class="baris-s"><span class="kecil">${JENIS_GM[e.jenis].ikon} ${esc(e.t)}</span><span class="kecil" style="white-space:nowrap">${tarikh(e.w).teks}</span></div>`).join("")}
    <button class="kecil" onclick="bukaGarisMasa()">🕰️ Buka garis masa penuh</button></section>`;
}
function senaraiGM() {
  const L = (S.garisMasa || []).filter((e) => (GM_TAPIS.jenis === "semua" || e.jenis === GM_TAPIS.jenis) && (GM_TAPIS.tahun === "semua" || tarikh(e.w).tahun === +GM_TAPIS.tahun)).slice().reverse();
  if (!L.length) return `<p class="kecil">Tiada peristiwa untuk tapisan ini.</p>`;
  let thn = null, h = "";
  L.forEach((e) => {
    const t = tarikh(e.w);
    if (t.tahun !== thn) { thn = t.tahun; h += `<h4 style="margin:.6em 0 .2em">${thn}</h4>`; }
    h += `<div class="baris-s gm-e"><span class="kecil">${JENIS_GM[e.jenis].ikon} <b>${t.teks}</b>: ${esc(e.t)}</span><button class="kecil kedua" style="white-space:nowrap" onclick="bukaRekodGM(${e.id})">Buka rekod</button></div>`;
  });
  return h;
}
function bukaGarisMasa() {
  isiAwalGM();
  const pil = (k, v, n) => `<option value="${v}" ${GM_TAPIS[k] === String(v) ? "selected" : ""}>${n}</option>`;
  modal("🕰️ Garis masa kerjaya", `<p class="kecil">Setiap peristiwa penting sejak anda mula berpolitik. Tapis ikut jenis dan tahun, kemudian buka rekod asal untuk melihat butiran penuh.</p>
    <div class="baris"><label class="kecil">Jenis <select id="gm-jenis" onchange="GM_TAPIS.jenis=this.value;document.querySelector('#gm-senarai').innerHTML=senaraiGM()">${pil("jenis", "semua", "Semua jenis")}${Object.entries(JENIS_GM).map(([k, j]) => pil("jenis", k, `${j.ikon} ${j.nama}`)).join("")}</select></label>
    <label class="kecil">Tahun <select id="gm-tahun" onchange="GM_TAPIS.tahun=this.value;document.querySelector('#gm-senarai').innerHTML=senaraiGM()">${pil("tahun", "semua", "Semua tahun")}${tahunGM().map((y) => pil("tahun", y, y)).join("")}</select></label></div>
    <div id="gm-senarai">${senaraiGM()}</div>`);
}
function bukaRekodGM(id) {
  const e = (S.garisMasa || []).find((x) => x.id === id); if (!e) return;
  if (e.ref?.faktor != null && typeof bukaFaktorPRU === "function") {
    const n = (S.faktorPRU || []).findIndex((f) => f.w === e.ref.faktor);
    if (n >= 0) return bukaFaktorPRU(n);
  }
  const log = (S.log || []).filter((l) => l.w === e.w && String(l.t).replace(/<[^>]+>/g, "") !== e.t);
  const berita = (S.berita || []).filter((b) => b.w === e.w);
  const sebab = S.sebab?.[e.w];
  const label = { sok: "Sokongan (mata purata)", pengaruh: "Pengaruh", integ: "Integriti", viral: "Tular" };
  modal(`${JENIS_GM[e.jenis].ikon} Rekod: ${tarikh(e.w).teks}`, `<p><b>${esc(e.t)}</b></p><p class="kecil">Jenis: ${JENIS_GM[e.jenis].nama}. Minggu permainan ke-${e.w}.</p>
    ${sebab ? `<h4>Punca perubahan minggu itu</h4>${Object.entries(sebab).map(([m, b]) => Object.entries(b).sort((a, c) => Math.abs(c[1]) - Math.abs(a[1])).slice(0, 3).map(([p, d]) => `<div class="baris-s"><span class="kecil">${label[m] || m}: ${esc(p)}</span><b class="${d >= 0 ? "hijau" : "merah"}">${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(2)}</b></div>`).join("")).join("")}` : ""}
    ${log.length ? `<h4>Log minggu yang sama</h4>${log.slice(0, 8).map((l) => `<p class="kecil">${l.t}</p>`).join("")}` : ""}
    ${berita.length ? `<h4>Berita minggu yang sama</h4>${berita.slice(0, 5).map((b) => `<p class="kecil">📰 ${esc(b.tajuk)}${b.media ? ` (${esc(b.media.nama || b.media)})` : ""}</p>`).join("")}` : ""}
    ${!sebab && !log.length && !berita.length ? `<p class="kecil">Butiran lain untuk minggu ini sudah tidak disimpan dalam log harian. Hanya ringkasan garis masa yang dikekalkan.</p>` : ""}`);
}
{
  const _lg = log;
  log = function log__garismasa(t, jenis = "") {
    const r = _lg.apply(this, arguments);
    try { if (S && String(jenis).includes("penting")) { if (!S.garisMasa) isiAwalGM(); tambahGM(kelasGM(t), t); } } catch (e) { console.error(e); }
    return r;
  };
  const _sp = selesaiPRN;
  selesaiPRN = function selesaiPRN__garismasa(hasil, tk, tl) {
    const r = _sp.apply(this, arguments);
    try {
      isiAwalGM();
      const k = (S.rekodPRN || []).slice(-1)[0], teks = k ? `${k.pr}: ${k.calon ? (k.menang ? `menang kerusi dengan ${Number(k.tk).toLocaleString("ms-MY")} undi berbanding ${Number(k.tl).toLocaleString("ms-MY")}` : `kalah dengan ${Number(k.tk).toLocaleString("ms-MY")} undi berbanding ${Number(k.tl).toLocaleString("ms-MY")}`) : "pilihan raya berlangsung tanpa anda bertanding"}.` : "Pilihan raya selesai.";
      const ref = S.faktorPRU?.[0] ? { faktor: S.faktorPRU[0].w } : null;
      const ada = S.garisMasa.find((x) => x.w === S.minggu && x.jenis === "pilihanraya");
      if (ada && ref && !ada.ref) ada.ref = ref;
      tambahGM("pilihanraya", teks, ref);
    } catch (e) { console.error(e); }
    return r;
  };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__garismasa() {
    const w0 = S?.minggu, r = _ms.apply(this, arguments);
    try { if (S && S.minggu !== w0) { isiAwalGM(); semakJawatanGM(); } } catch (e) { console.error(e); }
    return r;
  };
  const _kr = kadRekod;
  kadRekod = function kadRekod__garismasa() { return kadGarisMasa() + _kr.apply(this, arguments); };
}
