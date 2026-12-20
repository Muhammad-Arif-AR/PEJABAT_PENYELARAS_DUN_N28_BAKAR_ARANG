// ============================================================
// UI RINGKAS: header padat, bar navigasi bawah, butang terapung,
// tab Utama, tab Saya, Peta Kekuatan & petak DM, bottom sheet DM
// ============================================================

// ---------- Tahap sokongan (5 warna) ----------
const TAHAP_SOK = [
  { had: 38, nama: "Lemah", warna: "#c0392b", teks: "#fff" },
  { had: 46, nama: "Goyah", warna: "#e67e22", teks: "#fff" },
  { had: 52, nama: "Atas pagar", warna: "#f1c40f", teks: "#3a2f00" },
  { had: 60, nama: "Cerah", warna: "#7dcea0", teks: "#0f3d24" },
  { had: 1e9, nama: "Kubu", warna: "#1e8449", teks: "#fff" },
];
const tahapSok = (v) => TAHAP_SOK.find((t) => v < t.had);
const legendaTahap = () => `<div class="leg-tahap">${TAHAP_SOK.map((t, i) => `<span><i style="background:${t.warna}"></i>${t.nama}${i === 0 ? " &lt;38%" : i === 4 ? " ≥60%" : ""}</span>`).join("")}</div>`;
// Sokongan gabungan/parti pemain di sesuatu kerusi (ramalan hari ini)
function sokKita(k) {
  if (gab() === "BEBAS" && k.key !== kunciKerusiSaya()) return null;
  const u = ramalUndi(k), b = pengundiBlok(u, gab());
  return u[b] ?? 0;
}

// ---------- Header ----------
function headerUI() {
  const p = parti(), t = tarikh();
  const JS = jawatanBersusun(), jaw = JS.slice(0, 2).map((x) => x.t);
  if (JS.length > 2) jaw.push(`+${JS.length - 2} ▾`);
  if (!JS.length) jaw.push(S.calon ? "Calon " + namaPR() : "Ahli biasa");
  const sk = sokPurata(), ts = tahapSok(sk), baki = Math.max(0, S.prn - S.minggu);
  const meter = (lbl, nilai, pct, warna, klik) => `<div class="m"${klik ? ` onclick="${klik}"` : ""}><span>${lbl}</span><b>${nilai}</b><div class="mb"><i style="width:${clamp(pct, 0, 100)}%;background:${warna}"></i></div></div>`;
  return `<header class="hdr">
    <div class="top">
      <div class="top-kiri">${logo(32)}<div class="id"><div class="nama">${esc(namaPenuh())} <span class="tag" style="background:${p.warna}">${esc(p.id)}</span> <span class="tag gab">${esc(gab())}</span></div>
      <div class="sub jw" onclick="lihatJawatan()" title="Lihat semua jawatan">${esc(jaw.join(" · "))}</div></div></div>
      <div class="kanan"><div class="wang" id="wang-h">${RM(S.wang)}</div><div class="sub">${t.bulanTeks}</div></div>
      <button class="btn-menu" onclick="bukaMenu()" title="Menu" aria-label="Menu">☰</button>
    </div>
    <div class="meter">
      ${meter("Sokongan", sk.toFixed(1) + "%", sk, ts.warna, "TAB='kawasan';SUBTAB.kawasan='saya';render()")}
      ${meter("Pengaruh parti", Math.round(S.pengaruh), S.pengaruh, "#f2c14e", "TAB='parti';render()")}
      ${meter(jenisKerusi() === "parlimen" ? "PRU" : "PRN", S.minggu < S.prn ? baki + " mgg" : "Kini", 100 - (baki / 260) * 100, "#8fb3e0", "TAB='prn';render()")}
    </div>
  </header>`;
}

// ---------- Bar navigasi bawah & butang terapung ----------
function adaJawatanKerajaan() {
  return !!(S.adun || S.exco || S.mb || kabinet() || senator() || ahliMajlis() || Object.keys(S.glc?.jawatan || {}).length ||
    (typeof adaRundingSaya === "function" && S.nas && adaRundingSaya().length));
}
function prDekat() { return !!(S.calon || fasaPRN() !== "awal" || S.prn - S.minggu <= 16 || S._tdgK); }
function navBawah() {
  const pp = typeof perkaraPenting === "function" ? perkaraPenting() : [];
  const nIsu = (S.isuL?.length || 0) + (S.isu ? 1 : 0) + S.aduan.length;
  const nParti = pp.filter((x) => x.go.includes("'parti'")).length;
  const runding = typeof adaRundingSaya === "function" && S.nas && adaRundingSaya().length;
  const L = [
    ["utama", "🏠", "Utama", pp.length],
    ["kawasan", "🗺️", "Kawasan", 0],
    ["isu", "📰", "Isu", nIsu],
    ["berita", "🗞️", "Berita", (S.berita || []).filter((b) => b.pemain && !b.resp && S.minggu <= b.tamat).length],
    ["parti", "🏛️", "Parti", nParti],
    ...(adaJawatanKerajaan() || TAB === "kerajaan" ? [["kerajaan", "🏢", "Kerajaan", runding ? "●" : 0]] : []),
    ...(prDekat() || TAB === "prn" ? [["prn", "🗳️", jenisKerusi() === "parlimen" ? "PRU" : "PRN", 0]] : []),
    ["saya", "👤", "Saya", 0],
  ];
  const aktif = { dm: "kawasan", aduan: "isu" }[TAB] || TAB;
  return `<nav class="navb">${L.map(([id, ik, n, b]) => `<button class="${aktif === id ? "aktif" : ""}" onclick="TAB='${id}';render()" aria-label="${n}"><span class="ik">${ik}</span><span class="lb">${n}</span>${b ? `<i class="lencana-n">${b}</i>` : ""}</button>`).join("")}</nav>`;
}
function fabUI() {
  const n = typeof penting === "function" ? penting().length : typeof perkaraPenting === "function" ? perkaraPenting().length : 0;
  return `<footer><button class="besar fab${n ? " sekat" : ""}" onclick="tekanBulan()">${n ? `⚠️ ${n} perkara penting belum selesai` : "Bulan Seterusnya ▶"}</button></footer>`;
}

// ---------- Animasi ----------
let _wangPapar = null, _wangAnim = 0;
function animasiWang() {
  const el = document.getElementById("wang-h"); if (!el) return;
  const ke = S.wang, dari = _wangPapar ?? ke; _wangPapar = ke;
  cancelAnimationFrame(_wangAnim);
  if (dari === ke || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.textContent = RM(dari); el.classList.add(ke > dari ? "naik" : "turun");
  const t0 = performance.now(), D = 450;
  const langkah = (t) => {
    const f = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - f, 3);
    el.textContent = RM(Math.round(dari + (ke - dari) * e));
    if (f < 1) _wangAnim = requestAnimationFrame(langkah); else setTimeout(() => el.classList.remove("naik", "turun"), 250);
  };
  _wangAnim = requestAnimationFrame(langkah);
}
// Header mengecil bila skrol ke bawah (dengan histerisis supaya tidak berkelip)
window.addEventListener("scroll", () => {
  const y = window.scrollY, b = document.body;
  if (y > 90 && !b.classList.contains("kecut")) b.classList.add("kecut");
  else if (y < 20 && b.classList.contains("kecut")) b.classList.remove("kecut");
}, { passive: true });

// ---------- Ringkasan minggu lepas ----------
const snapMinggu = () => ({ sok: sokPurata(), wang: S.wang, peng: S.pengaruh, aduan: S.aduan.map((a) => a.id), isu: (S.isuL || []).length + (S.isu ? 1 : 0) });
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__ui() {
    const awal = S && !_kiraJalan && !S.tamat ? (S._awalMgg || snapMinggu()) : null, w = S?.minggu;
    const r = _ms.apply(this, arguments);
    if (awal && S && S.minggu !== w) {
      const kini = snapMinggu(), lama = new Set(awal.aduan);
      S.ringkasMinggu = { w: S.minggu, sok: kini.sok - awal.sok, wang: kini.wang - awal.wang, peng: kini.peng - awal.peng, baru: kini.aduan.filter((id) => !lama.has(id)).length + Math.max(0, kini.isu - awal.isu) };
      S._awalMgg = kini;
    }
    return r;
  };
}

// ---------- Tab Utama ----------
function itemTindakan() {
  const L = (typeof perkaraPenting === "function" ? perkaraPenting() : []).map((x) => ({ ik: "⚠️", w: "#fde4e2", t: x.t.replace(/^\S+\s/, ""), s: "Mesti diselesaikan sebelum minggu seterusnya", go: x.go }));
  const I = isuL(), segI = I.filter((x) => bakiIsu(x) <= 1).length;
  if (I.length) L.push({ ik: "📰", w: "#fde4e2", t: `${I.length} isu semasa perlu respons`, s: segI ? `${segI} tamat minggu depan` : "Pilih respons sebelum tamat tempoh", go: "TAB='isu';SUBTAB.isu='isu';" });
  if (S.aduan.length) {
    const seg = S.aduan.filter((x) => x.had - x.umur <= 1).length;
    L.push({ ik: "📢", w: "#fff4d6", t: `${S.aduan.length} aduan & permohonan rakyat`, s: seg ? `${seg} hampir tular` : "Selesaikan atau rujuk ke agensi", go: "TAB='isu';SUBTAB.isu='aduan';" });
  }
  if (S.calon && !S.manifesto && fasaPRN() === "kempen") L.push({ ik: "📜", w: "#e3ecf7", t: "Umumkan manifesto calon", s: "Tempoh kempen sedang berjalan", go: "TAB='prn';" });
  const lemah = DM.map((d, i) => sok(i)).filter((v) => v < 38).length;
  if (lemah) L.push({ ik: "🔴", w: "#fde4e2", t: `${lemah} DM lemah di kawasan anda`, s: "Ketik untuk lihat peta DM", go: "TAB='kawasan';SUBTAB.kawasan='saya';" });
  return L;
}
function vUtama() {
  const L = itemTindakan(), r = S.ringkasMinggu;
  const baris = (x) => `<button class="tind" onclick="${x.go}render();window.scrollTo(0,0)"><span class="ic" style="background:${x.w}">${x.ik}</span><span class="tx"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="go">›</span></button>`;
  const tanda = (v, f) => (v >= 0.05 ? "▲ " : v <= -0.05 ? "▼ " : "") + f(Math.abs(v));
  const wn = (v, pos, neg) => (v >= 0.05 ? pos : v <= -0.05 ? neg : "#5f6b7a");
  const petakR = (lbl, nilai, warna) => `<div class="pr" style="background:${warna}"><span>${lbl}</span><b>${nilai}</b></div>`;
  // Peta mini
  const dmS = DM.map((d, i) => sok(i)), dmLemah = dmS.filter((v) => v < 38).length, dmGoyah = dmS.filter((v) => v >= 38 && v < 46).length;
  let kLemah = null;
  if (gab() !== "BEBAS") { const K = semuaKerusi(); kLemah = K.P.filter((k) => (sokKita(k) ?? 100) < 46).length; }
  const log5 = S.log.slice(0, 5);
  return `<section class="kad"><h3>⚡ Perlu tindakan${L.length ? ` (${L.length})` : ""}</h3>
    ${L.length ? L.slice(0, 7).map(baris).join("") : `<p class="kecil">✅ Tiada perkara mendesak. Teruskan kerja di kawasan atau tekan <b>Bulan Seterusnya</b>.</p>`}</section>
  <section class="kad"><h3>📊 Bulan lepas</h3>
    ${r ? `<div class="petak-r">
      ${petakR("Sokongan", tanda(r.sok, (v) => v.toFixed(1) + "%"), wn(r.sok, "#1a9c5b", "#c0392b"))}
      ${petakR("Wang", (r.wang >= 0 ? "+" : "−") + RM(Math.abs(r.wang)).replace("RM", "RM"), "#12355b")}
      ${petakR("Pengaruh", tanda(r.peng, (v) => v.toFixed(1)), wn(r.peng, "#b8860b", "#8a5a00"))}
      ${petakR("Isu/aduan baharu", r.baru, r.baru ? "#d9534f" : "#5f6b7a")}</div>` : `<p class="kecil">Ringkasan muncul selepas anda tekan <b>Bulan Seterusnya</b>.</p>`}
    ${typeof bukaKenapa === "function" ? `<div class="baris"><button class="kedua" onclick="bukaKenapa(4)">❓ Kenapa berubah?</button></div>` : ""}</section>
  <section class="kad peta-mini" onclick="TAB='kawasan';SUBTAB.kawasan='saya';render();window.scrollTo(0,0)"><h3>🗺️ Peta kekuatan</h3>
    <div class="pm-dm">${DM.map((d, i) => { const t = tahapSok(dmS[i]); return `<i style="background:${t.warna}" title="${esc(d.nama)} ${dmS[i].toFixed(0)}%"></i>`; }).join("")}</div>
    <p class="kecil">Kawasan anda: <b class="merah">${dmLemah} lemah</b> · <b style="color:#c66a10">${dmGoyah} goyah</b> daripada ${DM.length} DM${kLemah != null ? ` · Malaysia: <b>${kLemah}</b> kerusi Parlimen di bawah 46% untuk ${esc(gab())}` : ""}</p>
    <div class="baris"><button class="kedua" onclick="event.stopPropagation();TAB='kawasan';SUBTAB.kawasan='peta';S.petaMod='kita';render();window.scrollTo(0,0)">🗺️ Peta seluruh Malaysia ›</button></div></section>
  <section class="kad"><h3>📌 Status</h3><div class="status-c">
    <span>Viral <b class="${S.viral >= 0 ? "hijau" : "merah"}">${S.viral >= 0 ? "+" : ""}${Math.round(S.viral)}</b></span>
    <span>Jentera <b>${S.jentera}/10</b></span>
    <span>Kerajaan ${jenisKerusi() === "dun" ? "negeri" : "pusat"} <b>${esc(S.kerajaan.join(" + "))}</b></span>
    <span>Persekutuan <b>${esc(kerajaanPusat().join(" + "))}</b></span></div></section>
  <section class="kad"><h3>🧭 Pintasan</h3><div class="pintas">
    ${[["🏠", "Kawasan Saya", "TAB='kawasan';SUBTAB.kawasan='saya'"], ["🗺️", "Peta Malaysia", "TAB='kawasan';SUBTAB.kawasan='peta'"], ["🎁", "Bantuan", "TAB='kawasan';SUBTAB.kawasan='bantuan'"],
      ["📰", "Isu & Aduan", "TAB='isu'"], ["🏛️", "Parti", "TAB='parti'"], ["🏢", "Kerajaan", "TAB='kerajaan'"], ["🗳️", namaPR(), "TAB='prn'"],
      ["💵", "Kewangan", "TAB='saya';SUBTAB.saya='kewangan'"], ["📚", "Kemahiran", "TAB='saya';SUBTAB.saya='kemahiran'"], ["📜", "Log penuh", "TAB='log'"]]
      .map(([ik, n, go]) => `<button onclick="${go};render();window.scrollTo(0,0)"><span>${ik}</span>${esc(n)}</button>`).join("")}</div></section>
  <section class="kad"><h3>📜 Log terkini</h3>${log5.map((l) => `<div class="kecil log-i ${l.jenis}"><b>M${l.w + 1}</b> ${esc(l.t)}</div>`).join("") || `<p class="kecil">Tiada rekod lagi.</p>`}
    <div class="baris"><button class="kedua" onclick="TAB='log';render();window.scrollTo(0,0)">Lihat semua ›</button></div></section>`;
}

// ---------- Tab Saya ----------
function vSaya() {
  return subTab("saya", [["kewangan", "💵 Kewangan & Harta", vKewangan, true], ["kemahiran", "📚 Kemahiran", vKemahiran, true]]);
}

// ---------- Petak DM (Kawasan Saya) & bottom sheet ----------
function kadPetakDM() {
  const s = DM.map((d, i) => sok(i));
  const lemah = DM.map((d, i) => ({ d, v: s[i] })).filter((x) => x.v < 38).sort((a, b) => a.v - b.v);
  return `<section class="kad"><h3>🗺️ Peta DM · sokongan anda</h3>${legendaTahap()}
    <div class="petak-dm">${DM.map((d, i) => { const t = tahapSok(s[i]), n = S.aduan.filter((a) => a.dm === i).length; return `<button class="pdm" style="background:${t.warna};color:${t.teks}" onclick="sheetDM(${i})"><b>${s[i].toFixed(0)}%</b><span>${esc(d.nama)}</span>${n ? `<i class="lencana-n">${n}</i>` : ""}</button>`; }).join("")}</div>
    ${lemah.length ? `<div class="amaran-dm">⚠️ <b>${lemah.length} DM lemah:</b> ${lemah.map((x) => `${esc(x.d.nama)} ${x.v.toFixed(0)}%`).join(", ")}. Ketik petak untuk pilih tindakan.</div>` : `<p class="kecil">✅ Tiada DM lemah. Ketik petak untuk pilih tindakan.</p>`}</section>`;
}
function isiSheetDM(i) {
  const d = DM[i], s = sok(i), t = tahapSok(s), aduan = S.aduan.filter((a) => a.dm === i), ms = musimSemasa();
  const projek = typeof projekDM === "function" ? projekDM(i) : "";
  return `<p class="kecil">${esc(d.kod)} · Pusat mengundi: ${esc(d.pusat || "-")}<br>~${d.pemilih.toLocaleString()} pemilih · Melayu ${d.kaum.melayu}% · Cina ${d.kaum.cina}% · India ${d.kaum.india}% · Lain ${d.kaum.lain}%</p>
    <p><b style="color:${t.warna === "#f1c40f" ? "#a07800" : t.warna}">${t.nama} · ${s.toFixed(1)}%</b></p>${bar(s, t.warna)}
    <div class="baris">Bayar guna: ${pilihSumber("src-sheet")}</div>
    <div class="aksi-sheet">${AKSI_SAYA.map((A) => `<button class="pilihan" onclick="aksiSheet('${A.id}',${i})"><b>${A.ikon} ${esc(A.nama)}</b> <span class="kecil">${RM(A.kos)}${A.ket ? " · " + esc(A.ket) : ""}</span></button>`).join("")}</div>
    <h3>📢 Aduan di ${esc(d.nama)} (${aduan.length})</h3>${aduan.length ? aduan.map(kadAduan).join("") : `<p class="kecil">Tiada aduan di DM ini. 👍</p>`}
    ${ms.map((m) => `<h3>🎁 ${esc(m.nama)}</h3><p class="kecil">${esc(m.barang)} · ${RM(m.seunit)} seunit</p><div class="baris">${inputUnit(m, 50)}</div><div class="baris">${pilihSumber("bm-src-" + m.id)}<button onclick="S.dmPilih=${i};agihBantuan('${m.id}')">Agih di ${esc(d.nama)}</button></div>`).join("")}
    ${projek}
    <p class="kecil">Aktiviti yang sama berulang di DM yang sama semakin kurang berkesan. Semasa kempen, kesan aktiviti calon lebih besar. Rekod rujukan agensi di menu Kawasan → Aduan & Permohonan.</p>`;
}
function sheetDM(i) {
  document.querySelector(".modal.sheet-dm")?.remove();
  S.dmPilih = i;
  modal(`📍 ${esc(DM[i].nama)}`, isiSheetDM(i), [["Tutup", null]]);
  const m = document.body.lastElementChild; m.classList.add("sheet-dm"); m.dataset.dm = i;
}
// Kemas kini kandungan panel DM selepas sebarang tindakan (panel kekal terbuka)
function segarSheet() {
  const m = document.querySelector(".modal.sheet-dm"); if (!m || !S) return;
  const i = +m.dataset.dm; if (!DM[i]) return m.remove();
  const isi = m.querySelector(".modal-i"), y = isi.scrollTop, src = $("#src-sheet")?.value;
  isi.innerHTML = isiSheetDM(i); isi.scrollTop = y;
  const sel = $("#src-sheet"); if (sel && src && [...sel.options].some((o) => o.value === src)) sel.value = src;
  m.querySelector("h2").textContent = `📍 ${DM[i].nama}`;
}
function aksiSheet(id, i) {
  if (id === "ceramah") ceramah(i); else if (id === "ziarah") ziarah(i); else aktivitiDM(id, i);
}

// ---------- Peta Kekuatan: mod "Kekuatan kita" ----------
function petaKekuatan() {
  if (gab() === "BEBAS") return `<section class="kad"><p class="kecil">Mod Kekuatan kita memerlukan parti atau gabungan. Calon bebas hanya boleh melihat kawasan sendiri.</p></section>`;
  const K = semuaKerusi(), jenis = (S.petaJenis ??= "P");
  let h = `<section class="kad"><h3>🎯 Kekuatan ${esc(gab())} · ramalan hari ini</h3>
    <div class="togol"><button class="${jenis === "P" ? "aktif" : ""}" onclick="S.petaJenis='P';render()">Parlimen</button><button class="${jenis === "D" ? "aktif" : ""}" onclick="S.petaJenis='D';render()">DUN</button></div>
    ${legendaTahap()}<p class="kecil">Setiap petak = satu kerusi, warna ikut anggaran sokongan ${esc(gab())}. Ketik negeri untuk senarai kerusi; ketik kerusi untuk butiran.</p></section>`;
  const pilih = (S.petaNegeri ??= S.kerusi.nid);
  PETA_WILAYAH.forEach(([wil, senarai]) => {
    let w = "";
    senarai.forEach((nid) => {
      const n = cariNegeri(nid); if (!n) return;
      const s = (jenis === "P" ? K.P : K.D).filter((k) => k.nid === nid); if (!s.length) return;
      const v = s.map((k) => sokKita(k)), avg = v.reduce((a, b) => a + b, 0) / v.length, ta = tahapSok(avg);
      const nl = v.filter((x) => x < 38).length, ng = v.filter((x) => x >= 38 && x < 46).length;
      w += `<div class="peta-n kk ${nid === pilih ? "pilih" : ""}" onclick="S.petaNegeri='${nid}';render()">
        <div class="peta-k"><b>${esc(n.nama.replace("W.P. ", ""))}</b><em style="background:${ta.warna};color:${ta.teks}">${avg.toFixed(0)}%</em></div>
        <div class="peta-p">${s.map((k, j) => `<span class="petak" style="background:${tahapSok(v[j]).warna}" title="${esc(k.label)} ${v[j].toFixed(0)}%" onclick="event.stopPropagation();infoKerusiKita('${k.key}')"></span>`).join("")}</div>
        <div class="peta-g">${nl ? `🔴 ${nl} lemah` : ""}${nl && ng ? " · " : ""}${ng ? `🟠 ${ng} goyah` : ""}${!nl && !ng ? "✅ kukuh" : ""}</div></div>`;
    });
    if (w) h += `<div class="peta-wil">${wil}</div><div class="peta">${w}</div>`;
  });
  const n = cariNegeri(pilih), sn = (jenis === "P" ? K.P : K.D).filter((k) => k.nid === pilih).map((k) => ({ k, v: sokKita(k) })).sort((a, b) => a.v - b.v);
  if (sn.length) h += `<section class="kad"><h3>${jenis === "P" ? "Parlimen" : "DUN"} ${esc(n.nama)} · paling lemah dahulu</h3>${sn.map(({ k, v }) => { const t = tahapSok(v); return `<div class="baris-s klik" onclick="infoKerusiKita('${k.key}')"><span><span class="petak" style="background:${t.warna}"></span> ${esc(k.label)}</span><b style="color:${t.warna === "#f1c40f" ? "#a07800" : t.warna}">${v.toFixed(0)}% · ${t.nama}</b></div>`; }).join("")}</section>`;
  return h;
}
function infoKerusiKita(key) {
  const k = semuaKerusi().byKey[key]; if (!k) return;
  const u = ramalUndi(k), v = sokKita(k), t = tahapSok(v), sem = kerusiSemasa([k]).menang[key];
  const urut = Object.entries(u).sort((a, b) => b[1] - a[1]);
  modal(`${k.jenis === "dun" ? "📜" : "🏛️"} ${esc(k.label)}`, `<p class="kecil">${esc(labelPenuh(k))}</p>
    <p>Sokongan ${esc(gab())}: <b style="color:${t.warna === "#f1c40f" ? "#a07800" : t.warna}">${v.toFixed(1)}% · ${t.nama}</b></p>${bar(v, t.warna)}
    <p class="kecil">Penyandang semasa: <b style="color:${WARNA_GAB[sem] || "#555"}">${sem}</b> · Ramalan hari ini: ${urut.slice(0, 3).map(([g, x]) => `<b style="color:${WARNA_GAB[g] || "#555"}">${g}</b> ${x.toFixed(0)}%`).join(" · ")}</p>`,
    [["🔎 Jelajah kerusi ini", () => { S.jelajah = { nid: k.nid, pkod: k.pkod, dkod: k.dkod || null, dm: 0, skop: k.dkod ? "dun" : "parlimen" }; TAB = "kawasan"; SUBTAB.kawasan = "jelajah"; window.scrollTo(0, 0); }], ["Tutup", null]]);
}
