// ============================================================
// PETA GEOGRAFI SEBENAR (sempadan Parlimen & DUN daripada geodata terbuka DOSM)
// - Geometri disimpan berasingan dalam data/peta/*.js (dijana oleh alat/bina_peta.py) dan
//   dimuat secara malas: peta seluruh negara dahulu, Parlimen + DUN sesebuah negeri apabila dibuka.
// - Kunci geometri = kod SPR (P.001, N.01); dipadankan dengan kerusi game melalui nid + kod.
// - Mod warna: parti menang, saiz majoriti, kerajaan/pembangkang, sokongan gabungan anda.
// - Keputusan dan sokongan ialah SIMULASI game, bukan statistik rasmi.
// State UI: S.petaGeo = { negeri, lapis, mod, pilih }
// ============================================================
const PETA_GEO_MUAT = {};
function muatPetaGeo(nama) {
  if (window.PETA_GEO?.[nama]) return Promise.resolve(window.PETA_GEO[nama]);
  if (PETA_GEO_MUAT[nama]) return PETA_GEO_MUAT[nama];
  return (PETA_GEO_MUAT[nama] = new Promise((ok, gagal) => {
    const sc = document.createElement("script");
    sc.src = `data/peta/${nama}.js`;
    sc.onload = () => (window.PETA_GEO?.[nama] ? ok(window.PETA_GEO[nama]) : gagal(new Error("Fail peta kosong")));
    sc.onerror = () => { delete PETA_GEO_MUAT[nama]; gagal(new Error("Fail peta gagal dimuat")); };
    document.body.appendChild(sc);
  }));
}
const MOD_PETA_GEO = [
  ["menang", "🏆 Parti menang"],
  ["majoriti", "📏 Saiz majoriti"],
  ["kerajaan", "🏛️ Kerajaan/pembangkang"],
  ["sokongan", "📊 Sokongan anda"],
];
const modPetaAktif = () => { const G = petaGeoS(); return (S.petaMod ?? "kita") === "kita" ? (G.modKita ??= "sokongan") : G.mod; };
function petaGeoS() {
  const G = (S.petaGeo ??= { negeri: null, lapis: "parlimen", mod: "menang", pilih: null });
  if (G.negeri && NEGERI_TANPA_DUN.includes(G.negeri) && G.lapis === "dun") G.lapis = "parlimen";
  return G;
}
// Kerusi game bagi kunci geometri
function kerusiGeo(jenis, nid, kod, pkod) {
  const B = semuaKerusi().byKey;
  return jenis === "parlimen" ? B[`P|${nid}|${kod}`] : B[`D|${nid}|${pkod}|${kod}`];
}
// Undi & pemenang mengikut mod peta sedia ada (keputusan terkini atau ramalan)
function undiGeo(k) {
  const ramal = S.petaMod !== "semasa"; // "Kekuatan kita" dan "Ramalan" guna ramalan hari ini
  const u = ramal ? ramalUndi(k) : undiBlokKini(nasional().hasil[k.key] || k.undi || {}, k);
  const w = ramal ? pemenangKerusi(u) : kerusiSemasa([k]).menang[k.key];
  const urut = Object.entries(u).sort((a, b) => b[1] - a[1]);
  const jum = urut.reduce((a, [, v]) => a + v, 0) || 1;
  const pct = (v) => (v / jum) * 100;
  return { u, w: w || "LAIN", urut, majoriti: urut.length > 1 ? pct(urut[0][1]) - pct(urut[1][1]) : 100, pct };
}
function kerajaanUntuk(k) { return k.jenis === "parlimen" ? kerajaanPusat() : kerajaanNegeriDi(k.nid); }
function warnaGeo(k, mod) {
  const r = undiGeo(k);
  if (mod === "menang") return { f: WARNA_GAB[r.w] || "#999", o: 1 };
  if (mod === "majoriti") return { f: WARNA_GAB[r.w] || "#999", o: r.majoriti < 5 ? 0.35 : r.majoriti < 15 ? 0.65 : 1 };
  if (mod === "kerajaan") return { f: kerajaanUntuk(k).includes(r.w) ? "#2e8b57" : "#c0392b", o: 1 };
  // sokongan gabungan pemain: satu rona, cerah ke gelap
  const g = typeof gab === "function" ? gab() : null, v = g && r.u[g] != null ? r.pct(r.u[g]) : 0;
  const t = clamp(v / 60, 0, 1);
  return { f: `hsl(212, 70%, ${Math.round(92 - t * 60)}%)`, o: 1 };
}
function legendaGeo(mod) {
  const kotak = (w, t, o = 1) => `<span class="peta-geo-leg"><i style="background:${w};opacity:${o}"></i>${t}</span>`;
  if (mod === "menang") return [...blokLegenda(), "LAIN"].map((g) => kotak(g === "LAIN" ? WARNA_GAB.LAIN || "#999" : warnaBlok(g), g === "LAIN" ? "Lain / Bebas" : esc(namaBlok(g)))).join("");
  if (mod === "majoriti") return kotak("#666", "Tipis (bawah 5%)", 0.35) + kotak("#666", "Sederhana (5% hingga 15%)", 0.65) + kotak("#666", "Selesa (lebih 15%)", 1) + `<span class="kecil">Warna ikut parti menang.</span>`;
  if (mod === "kerajaan") return kotak("#2e8b57", "Dimenangi gabungan kerajaan") + kotak("#c0392b", "Dimenangi pembangkang");
  return [0, 15, 30, 45, 60].map((v) => kotak(`hsl(212, 70%, ${Math.round(92 - (v / 60) * 60)}%)`, v === 60 ? "60%+" : v + "%")).join("") + `<span class="kecil">Peratus undi ${esc(typeof gab === "function" ? gab() : "gabungan anda")}.</span>`;
}
// Bina SVG
function svgGeo(paths, vb, jenis, nid, dP, nidP, garis) {
  const G = petaGeoS(), saya = S.kerusi;
  let isi = "", atas = "";
  for (const [kod, d] of Object.entries(paths)) {
    const n = nid || nidP?.[kod];
    const k = kerusiGeo(jenis, n, kod, dP?.[kod]);
    if (!k) { isi += `<path d="${d}" class="pg-tiada"/>`; continue; }
    const { f, o } = warnaGeo(k, modPetaAktif());
    const milik = saya && k.nid === saya.nid && k.pkod === saya.pkod && (jenis === "parlimen" ? !saya.dkod : k.dkod === saya.dkod);
    const p = `<path d="${d}" data-k="${k.key}" fill="${f}" fill-opacity="${o}" class="${G.pilih === k.key ? "pg-pilih" : ""}${milik ? " pg-saya" : ""}"><title>${esc(k.dnama || k.pnama)} (${k.dkod || k.pkod})</title></path>`;
    if (milik || G.pilih === k.key) atas += p; else isi += p;
  }
  return `<svg class="peta-geo-svg" viewBox="${vb}" role="img" aria-label="Peta ${jenis === "parlimen" ? "kawasan Parlimen" : "kawasan DUN"}" onclick="klikPetaGeo(event)">${isi}${garis || ""}${atas}</svg>`;
}
function klikPetaGeo(e) {
  const key = e.target?.closest?.("path[data-k]")?.dataset.k; if (!key) return;
  const G = petaGeoS(); G.pilih = G.pilih === key ? null : key; render();
}
function bukaNegeriGeo(nid) { const G = petaGeoS(); G.negeri = nid || null; G.pilih = null; if (!nid) G.lapis = "parlimen"; render(); }
function tukarPetaGeo(medan, nilai) { const G = petaGeoS(); if (medan === "mod" && (S.petaMod ?? "kita") === "kita") medan = "modKita"; G[medan] = nilai; if (medan === "lapis") G.pilih = null; render(); }
function cariPetaGeo(teks) {
  const q = String(teks || "").trim().toLowerCase(); if (!q) return;
  const K = semuaKerusi(), semua = [...K.P, ...K.D];
  const k = semua.find((x) => (x.dkod || x.pkod).toLowerCase() === q) || semua.find((x) => (x.dnama || x.pnama).toLowerCase() === q) || semua.find((x) => (x.dnama || x.pnama).toLowerCase().includes(q));
  if (!k) return toast(`Tiada kawasan bernama "${teks}".`);
  const G = petaGeoS(); G.negeri = k.nid; G.lapis = k.jenis; G.pilih = k.key; render();
}
function panelGeo(k) {
  const r = undiGeo(k), ramal = S.petaMod !== "semasa", kj = kerajaanUntuk(k);
  const nama = k.dnama ? `${k.dkod} ${k.dnama}` : `${k.pkod} ${k.pnama}`;
  const bar = `<div class="bar-undi">${r.urut.map(([g, v]) => `<span style="width:${r.pct(v)}%;background:${WARNA_GAB[g] || "#999"}"></span>`).join("")}</div>`;
  const milik = S.kerusi && k.nid === S.kerusi.nid && k.pkod === S.kerusi.pkod && (k.jenis === "parlimen" ? !S.kerusi.dkod : k.dkod === S.kerusi.dkod);
  return `<div class="peta-geo-panel">
    <div class="baris-s"><span><b>${esc(nama)}</b>${milik ? " · ⭐ kerusi anda" : ""}<br><span class="kecil">${k.jenis === "parlimen" ? "Parlimen" : "DUN"} · ${esc(k.nnama)}${k.dnama ? ` · dalam ${esc(k.pkod)} ${esc(k.pnama)}` : ""}</span></span>
    <button class="kedua kecil" onclick="petaGeoS().pilih=null;render()" aria-label="Tutup panel">✕</button></div>
    <p class="kecil">${ramal ? "Ramalan jika mengundi sekarang" : "Keputusan terkini"}: <b style="color:${WARNA_GAB[r.w] || "#555"}">${esc(r.w)}</b> · majoriti ${r.majoriti.toFixed(1)}% · ${kj.includes(r.w) ? "pihak kerajaan" : "pihak pembangkang"}</p>
    ${bar}<p class="kecil">${r.urut.slice(0, 4).map(([g, v]) => `${esc(g)} ${r.pct(v).toFixed(1)}%`).join(" · ")}${k.pemilih ? ` · ${Number(k.pemilih).toLocaleString()} pemilih` : ""}</p>
    <div class="baris"><button class="kecil" onclick="S.jelajah={nid:'${k.nid}',pkod:'${k.pkod}',dkod:${k.dkod ? `'${k.dkod}'` : "null"},dm:0,skop:'${k.jenis}'};SUBTAB.kawasan='jelajah';render()">🔎 Jelajah kawasan ini</button>${!petaGeoS().negeri ? `<button class="kedua kecil" onclick="bukaNegeriGeo('${k.nid}')">🗺️ Buka peta ${esc(k.nnama)}</button>` : ""}</div>
  </div>`;
}
function kadPetaGeo() {
  const G = petaGeoS(), nid = G.negeri, fail = nid || "malaysia";
  const data = window.PETA_GEO?.[fail];
  const negeriPilih = MALAYSIA.filter((n) => n.parlimen?.length).map((n) => `<option value="${n.id}" ${n.id === nid ? "selected" : ""}>${esc(n.nama)}</option>`).join("");
  let h = `<section class="kad peta-geo"><h3>🗺️ Peta Kawasan ${nid ? esc(cariNegeri(nid)?.nama || nid) : "Seluruh Malaysia"}</h3>
    <div class="peta-geo-alat">
      <select aria-label="Pilih negeri" onchange="bukaNegeriGeo(this.value)"><option value="">🇲🇾 Seluruh Malaysia</option>${negeriPilih}</select>
      <select aria-label="Warna peta ikut" onchange="tukarPetaGeo('mod', this.value)">${MOD_PETA_GEO.map(([v, t]) => `<option value="${v}" ${modPetaAktif() === v ? "selected" : ""}>${t}</option>`).join("")}</select>
      ${nid && !NEGERI_TANPA_DUN.includes(nid) ? `<div class="togol"><button class="${G.lapis === "parlimen" ? "aktif" : ""}" onclick="tukarPetaGeo('lapis','parlimen')">Parlimen</button><button class="${G.lapis === "dun" ? "aktif" : ""}" onclick="tukarPetaGeo('lapis','dun')">DUN</button></div>` : ""}
      <form class="peta-geo-cari" onsubmit="event.preventDefault();cariPetaGeo(this.q.value)"><input name="q" placeholder="Cari kawasan atau kod (cth. P.001)" aria-label="Cari kawasan"><button class="kedua kecil">Cari</button></form>
    </div>`;
  if (!data) {
    muatPetaGeo(fail).then(() => render()).catch(() => { G.gagal = true; render(); });
    h += `<p class="kecil">${G.gagal ? "Peta tidak dapat dimuat. Semak sambungan dan cuba lagi." : "Memuat peta…"}</p></section>`;
    return h;
  }
  G.gagal = false;
  if (!nid) {
    const garis = Object.values(data.n).map((d) => `<path d="${d}" class="pg-negeri"/>`).join("");
    h += svgGeo(data.p, data.vb, "parlimen", null, null, data.nidP, garis);
    h += `<p class="kecil">Ketik kawasan untuk butiran. Kawasan bandar kecil (Kuala Lumpur, Putrajaya, Pulau Pinang) lebih jelas dalam peta negeri.</p>`;
  } else if (G.lapis === "dun") {
    const garis = Object.values(data.p).map((d) => `<path d="${d}" class="pg-parlimen"/>`).join("");
    h += svgGeo(data.d, data.vb, "dun", nid, data.dP, null, garis);
    h += `<p class="kecil">Garis tebal: sempadan Parlimen. <button class="kedua kecil" onclick="bukaNegeriGeo('')">← Seluruh Malaysia</button></p>`;
  } else {
    h += svgGeo(data.p, data.vb, "parlimen", nid, null, null, "");
    h += `<p class="kecil"><button class="kedua kecil" onclick="bukaNegeriGeo('')">← Seluruh Malaysia</button></p>`;
  }
  const kp = G.pilih && semuaKerusi().byKey[G.pilih];
  if (kp) h += panelGeo(kp);
  h += `<div class="peta-geo-legenda">${legendaGeo(modPetaAktif())}${S.kerusi ? `<span class="peta-geo-leg"><i class="pg-saya-ikon"></i>Kerusi anda</span>` : ""}</div>
    <p class="kecil pudar">Sempadan kawasan: Jabatan Perangkaan Malaysia (DOSM), Lesen Data Terbuka, diringkaskan untuk paparan game dan bukan peta rasmi. Keputusan, ramalan dan sokongan ialah simulasi game.</p></section>`;
  return h;
}
// Pasang dalam tab Peta: peta sebenar di atas, petak kerusi lama dilipat di bawah
{
  const _vp = vPeta;
  vPeta = function vPeta__petageo(...a) {
    const h = _vp.apply(this, a);
    if ((S.petaMod ?? "kita") === "kita") {
      // Kekuatan kita: peta sebenar di bawah togol mod, petak kekuatan lama dilipat
      const i = h.indexOf("</section>") + "</section>".length;
      if (i < "</section>".length) return h;
      return h.slice(0, i) + kadPetaGeo() + `<details class="kad petak-lipat"><summary><b>▦ Petak kekuatan mengikut negeri (paparan lama)</b></summary>${h.slice(i)}</details>`;
    }
    const i = h.indexOf("</section>") + "</section>".length;
    const L = h.indexOf('<div class="kad kecil">', i), j = L < 0 ? i : h.indexOf("</div>", L) + "</div>".length;
    return h.slice(0, i) + kadPetaGeo() + `<details class="kad petak-lipat"><summary><b>▦ Petak kerusi mengikut negeri (paparan lama)</b></summary>${h.slice(i, j)}</details>` + h.slice(j);
  };
}
