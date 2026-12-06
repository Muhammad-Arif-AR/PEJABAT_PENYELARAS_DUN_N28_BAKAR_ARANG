// ============================================================
// HALAMAN PENDAFTARAN BAHARU: "Borang Pencalonan"
// - 4 langkah: Kawasan → Watak → Parti → Semak & mula. Tiada pilihan diisi awal; butang Seterusnya dikunci
//   sehingga langkah lengkap.
// - Gaya kertas undi: setiap pilihan ialah baris dengan kotak undi; pilihan ditanda ✗ dakwat ungu.
// - Carian kawasan, kawasan rawak, profil kerusi, label "kubu kuat / kerusi panas" ikut parti.
// - Borang lama dikekalkan hanya untuk ujian automatik (window.MULA_UJIAN).
// ============================================================
const DAFTAR_ASAL = () => ({ langkah: 1, nid: null, pkod: null, dkod: null, cari: "", nama: "", jantina: null, umur: "", agama: null, latar: "", parti: null, senario: "biasa" });
let DAFTAR = DAFTAR_ASAL();
const LANGKAH_DAFTAR = ["Kawasan", "Watak", "Parti", "Semak"];
const tandaX = (on) => `<span class="kotak-undi${on ? " ditanda" : ""}" aria-hidden="true">${on ? `<svg viewBox="0 0 24 24"><path d="M5 5 L19 19 M19 5 L5 19"/></svg>` : ""}</span>`;
const pilihanUndi = (aktif, fn, isi, label) => `<button type="button" class="baris-undi${aktif ? " dipilih" : ""}" onclick="${fn}" role="radio" aria-checked="${aktif}" aria-label="${esc(label)}"><span class="isi-undi">${isi}</span>${tandaX(aktif)}</button>`;

function kerusiDaftar() {
  const n = DAFTAR.nid && cariNegeri(DAFTAR.nid), p = n && DAFTAR.pkod && n.parlimen.find((x) => x.kod === DAFTAR.pkod);
  const d = p && DAFTAR.dkod && p.dun.find((x) => x.kod === DAFTAR.dkod);
  return { n, p, d, siap: !!(n && p && (d || !p.dun.length)) };
}
function langkahLengkap(i) {
  if (i === 1) return kerusiDaftar().siap;
  if (i === 2) { const u = +DAFTAR.umur; return DAFTAR.nama.trim().length >= 2 && DAFTAR.jantina && DAFTAR.agama && u >= 21 && u <= 80; }
  if (i === 3) return !!DAFTAR.parti;
  return langkahLengkap(1) && langkahLengkap(2) && langkahLengkap(3);
}
function setDaftar(k, v, semula = true) {
  DAFTAR[k] = v;
  if (k === "nid") { DAFTAR.pkod = null; DAFTAR.dkod = null; DAFTAR.cari = ""; }
  if (k === "pkod") DAFTAR.dkod = null;
  if (semula) renderMula(); else kemasButangDaftar();
}
function keLangkah(i) { if (i > DAFTAR.langkah && !langkahLengkap(DAFTAR.langkah)) return; DAFTAR.langkah = i; renderMula(); document.querySelector(".daftar")?.scrollIntoView({ block: "start" }); }
function kemasButangDaftar() {
  const b = document.querySelector("#daftar-seterus"); if (b) b.disabled = !langkahLengkap(DAFTAR.langkah);
  const s = document.querySelector("#daftar-baki"); if (s) s.textContent = bakiDaftar();
}
function bakiDaftar() {
  const L = DAFTAR.langkah;
  if (L === 1) { const { n, p } = kerusiDaftar(); return !n ? "Pilih negeri" : !p ? "Pilih kerusi Parlimen" : !kerusiDaftar().siap ? "Pilih kerusi DUN" : ""; }
  if (L === 2) return DAFTAR.nama.trim().length < 2 ? "Isi nama watak" : !DAFTAR.jantina ? "Pilih jantina" : !(+DAFTAR.umur >= 21 && +DAFTAR.umur <= 80) ? "Isi umur 21–80" : !DAFTAR.agama ? "Pilih agama" : "";
  if (L === 3) return DAFTAR.parti ? "" : "Pilih parti";
  return "";
}
function kawasanRawak() {
  const n = pick(MALAYSIA), p = pick(n.parlimen), d = p.dun.length ? pick(p.dun) : null;
  DAFTAR.nid = n.id; DAFTAR.pkod = p.kod; DAFTAR.dkod = d?.kod || null; DAFTAR.cari = ""; renderMula();
}
function cariKawasanDaftar(q) {
  DAFTAR.cari = q;
  const el = document.querySelector("#daftar-hasil-cari"); if (!el) return;
  el.innerHTML = senaraiCari(q);
}
function senaraiCari(q) {
  q = q.trim().toLowerCase(); if (q.length < 2) return "";
  const L = [];
  MALAYSIA.forEach((n) => n.parlimen.forEach((p) => {
    if ((p.kod + " " + p.nama).toLowerCase().includes(q) && !p.dun.length) L.push({ n, p, d: null });
    p.dun.forEach((d) => { if ((d.kod + " " + d.nama + " " + p.nama).toLowerCase().includes(q)) L.push({ n, p, d }); });
  }));
  if (!L.length) return `<p class="daftar-nota">Tiada kerusi sepadan dengan "${esc(q)}". Cuba nama lain, atau pilih negeri di bawah.</p>`;
  return L.slice(0, 8).map(({ n, p, d }) => `<button type="button" class="hasil-cari" onclick="DAFTAR.nid='${n.id}';DAFTAR.pkod='${p.kod}';DAFTAR.dkod=${d ? `'${d.kod}'` : "null"};DAFTAR.cari='';renderMula()"><b>${esc(d ? `${d.kod} ${d.nama}` : `${p.kod} ${p.nama}`)}</b><span>${esc(d ? `${p.kod} ${p.nama}, ${n.nama}` : n.nama)}</span></button>`).join("");
}
function profilKerusi() {
  const { n, p, d } = kerusiDaftar(); if (!p) return "";
  const info = d || p, hasil = d ? d.prn : p.pru, k = kaumNorm(info.kaum || { melayu: 50, cina: 30, india: 10, lain: 10 });
  const undi = hasil ? Object.entries(hasil.undi).sort((a, b) => b[1] - a[1]).slice(0, 4) : [];
  const warna = { melayu: "#12355b", cina: "#d4a017", india: "#5a2d82", lain: "#8a96a8" };
  return `<div class="profil-kerusi">
    <div class="pk-tajuk">${esc(d ? `${d.kod} ${d.nama}` : `${p.kod} ${p.nama}`)}</div>
    <div class="pk-sub">${esc(d ? `${p.kod} ${p.nama}, ` : "")}${esc(n.nama)} · ${(info.pemilih || 0).toLocaleString()} pemilih${d?.ndm ? ` · ${d.ndm} daerah mengundi` : ""}</div>
    <div class="pk-bar" role="img" aria-label="Komposisi kaum">${Object.entries(k).map(([x, v]) => `<i style="width:${v}%;background:${warna[x]}"></i>`).join("")}</div>
    <div class="pk-legenda">${Object.entries(k).map(([x, v]) => `<span><i style="background:${warna[x]}"></i>${x[0].toUpperCase() + x.slice(1)} ${v.toFixed(0)}%</span>`).join("")}</div>
    ${undi.length ? `<div class="pk-undi">${undi.map(([g, v]) => `<div><span>${esc(g)}</span><b style="width:${v}%"></b><em>${v}%</em></div>`).join("")}</div><div class="pk-sub">Keputusan pilihan raya ${hasil.tahun}</div>` : `<div class="pk-sub">Tiada data keputusan lepas.</div>`}
  </div>`;
}
function labelKerusiParti(id) {
  const { p, d } = kerusiDaftar(), hasil = d ? d.prn : p?.pru, P = PARTI.find((x) => x.id === id);
  if (!hasil || !P) return "";
  const L = Object.entries(hasil.undi).sort((a, b) => b[1] - a[1]), kita = hasil.undi[P.gab] ?? hasil.undi[P.id] ?? 0;
  if (L[0] && (L[0][0] === P.gab || L[0][0] === P.id)) return kita - (L[1]?.[1] ?? 0) > 15 ? ["kubu", "Kubu kuat"] : ["panas", "Kerusi panas (menang tipis)"];
  return kita && L[0][1] - kita < 8 ? ["panas", "Kerusi panas (kalah tipis)"] : ["lawan", "Kawasan lawan"];
}

function langkahKawasan() {
  const { n, p, d } = kerusiDaftar();
  let h = `<h2 class="daftar-h">Di mana anda mahu bertanding?</h2>
    <p class="daftar-nota">Cari terus nama kerusi, atau pilih negeri dahulu.</p>
    <div class="daftar-cari"><input id="daftar-cari" type="search" placeholder="Cari nama DUN atau Parlimen" value="${esc(DAFTAR.cari)}" oninput="cariKawasanDaftar(this.value)" autocomplete="off"><button type="button" class="kedua" onclick="kawasanRawak()">🎲 Rawak</button></div>
    <div id="daftar-hasil-cari">${senaraiCari(DAFTAR.cari)}</div>
    <div class="daftar-kumpulan"><div class="daftar-label">Negeri</div><div class="grid-undi">${MALAYSIA.map((x) => pilihanUndi(n?.id === x.id, `setDaftar('nid','${x.id}')`, `<b>${esc(x.nama)}</b>`, x.nama)).join("")}</div></div>`;
  if (n) h += `<div class="daftar-kumpulan"><div class="daftar-label">Kerusi Parlimen di ${esc(n.nama)}</div><div class="senarai-undi">${n.parlimen.map((x) => pilihanUndi(p?.kod === x.kod, `setDaftar('pkod','${x.kod}')`, `<b>${esc(x.nama)}</b><span>${esc(x.kod)}${x.dun.length ? ` · ${x.dun.length} DUN` : ""}</span>`, `${x.kod} ${x.nama}`)).join("")}</div></div>`;
  if (p && p.dun.length) h += `<div class="daftar-kumpulan"><div class="daftar-label">Kerusi DUN dalam ${esc(p.nama)}</div><div class="senarai-undi">${p.dun.map((x) => pilihanUndi(d?.kod === x.kod, `setDaftar('dkod','${x.kod}')`, `<b>${esc(x.nama)}</b><span>${esc(x.kod)}</span>`, `${x.kod} ${x.nama}`)).join("")}</div></div>`;
  else if (p) h += `<p class="daftar-nota">${esc(n.nama)} tiada DUN: anda akan bertanding kerusi Parlimen pada PRU.</p>`;
  if (kerusiDaftar().siap) h += profilKerusi();
  return h;
}
function langkahWatak() {
  const latar = typeof LATAR === "object" ? LATAR : {};
  return `<h2 class="daftar-h">Siapa calon kita?</h2>
    <div class="daftar-kumpulan"><label class="daftar-label" for="daftar-nama">Nama watak</label><input id="daftar-nama" value="${esc(DAFTAR.nama)}" placeholder="cth. Ahmad bin Ali" maxlength="40" oninput="setDaftar('nama', this.value, false)" autocomplete="off"></div>
    <div class="daftar-kumpulan"><div class="daftar-label">Jantina</div><div class="grid-undi dua">${[["L", "Lelaki"], ["P", "Perempuan"]].map(([v, t]) => pilihanUndi(DAFTAR.jantina === v, `setDaftar('jantina','${v}')`, `<b>${t}</b>`, t)).join("")}</div></div>
    <div class="daftar-kumpulan"><label class="daftar-label" for="daftar-umur">Umur (21–80)</label><div class="daftar-umur"><button type="button" class="kedua" onclick="setDaftar('umur', String(clamp((+DAFTAR.umur || 33) - 1, 21, 80)))" aria-label="Kurang umur">−</button><input id="daftar-umur" type="number" inputmode="numeric" min="21" max="80" value="${esc(DAFTAR.umur)}" placeholder="—" oninput="setDaftar('umur', this.value, false)"><button type="button" class="kedua" onclick="setDaftar('umur', String(clamp((+DAFTAR.umur || 31) + 1, 21, 80)))" aria-label="Tambah umur">+</button></div></div>
    <div class="daftar-kumpulan"><div class="daftar-label">Agama</div><div class="grid-undi dua">${[["islam", "Islam"], ["bukan", "Bukan Islam"]].map(([v, t]) => pilihanUndi(DAFTAR.agama === v, `setDaftar('agama','${v}')`, `<b>${t}</b>`, t)).join("")}</div></div>
    ${Object.keys(latar).length ? `<div class="daftar-kumpulan"><div class="daftar-label">Kerjaya sebelum politik <span>(pilihan)</span></div><div class="senarai-undi">${[["", { nama: "Tiada", teks: "Mula tanpa bonus" }], ...Object.entries(latar)].map(([k, L]) => pilihanUndi(DAFTAR.latar === k, `setDaftar('latar','${k}')`, `<b>${esc(L.nama)}</b><span>${esc(L.teks)}</span>`, L.nama)).join("")}</div></div>` : ""}`;
}
function langkahParti() {
  const P = DAFTAR.parti && PARTI.find((x) => x.id === DAFTAR.parti);
  const gabs = [...new Set(PARTI.map((x) => x.gab))];
  return `<h2 class="daftar-h">Parti mana yang anda sertai?</h2>
    <p class="daftar-nota">Label di sebelah parti menunjukkan prestasi gabungannya di kerusi pilihan anda pada pilihan raya lepas.</p>
    ${gabs.map((g) => `<div class="daftar-kumpulan"><div class="daftar-label">${esc(g)}</div><div class="senarai-undi">${PARTI.filter((x) => x.gab === g).map((x) => { const lb = labelKerusiParti(x.id); return pilihanUndi(DAFTAR.parti === x.id, `setDaftar('parti','${x.id}')`, `<b>${esc(x.id)}</b><span>${esc(x.nama)}</span>${lb ? `<em class="lb-${lb[0]}">${lb[1]}</em>` : ""}`, `${x.id} ${x.nama}`); }).join("")}</div></div>`).join("")}
    ${P && P.id === "PAS" && DAFTAR.agama === "bukan" ? `<p class="daftar-amaran">Ahli PAS mesti Melayu Islam. Anda akan menjadi ahli bersekutu, dan hanya layak dalam Dewan Himpunan Pendukung PAS (DHPP).</p>` : ""}
    <p class="daftar-nota">Mahu tubuh parti sendiri? Mulakan sebagai ahli mana-mana parti, kemudian buka tab Parti → Parti Baru.</p>`;
}
function langkahSemak() {
  const { n, p, d } = kerusiDaftar(), P = PARTI.find((x) => x.id === DAFTAR.parti), lb = labelKerusiParti(DAFTAR.parti);
  const L = typeof LATAR === "object" ? LATAR[DAFTAR.latar] : null;
  const baris = (t, v, i) => `<div class="semak-baris"><div><span>${t}</span><b>${v}</b></div><button type="button" class="pautan" onclick="keLangkah(${i})">Ubah</button></div>`;
  const sen = typeof SENARIO === "object" ? SENARIO : null;
  return `<h2 class="daftar-h">Semak borang pencalonan</h2>
    <div class="semak">
      ${baris("Kerusi", esc(d ? `${d.kod} ${d.nama} (${p.kod} ${p.nama}), ${n.nama}` : `${p.kod} ${p.nama}, ${n.nama}`), 1)}
      ${baris("Calon", `${esc(DAFTAR.nama.trim())}, ${DAFTAR.jantina === "P" ? "perempuan" : "lelaki"}, ${+DAFTAR.umur} tahun, ${DAFTAR.agama === "islam" ? "Islam" : "bukan Islam"}${L ? `, bekas ${esc(L.nama.replace(/^\S+\s/, "").toLowerCase())}` : ""}`, 2)}
      ${baris("Parti", `${esc(P.id)}, ${esc(P.nama)} (${esc(P.gab)})${lb ? ` <em class="lb-${lb[0]}">${lb[1]}</em>` : ""}`, 3)}
    </div>
    ${sen ? `<div class="daftar-kumpulan"><label class="daftar-label" for="f-senario">Cara bermula</label><select id="f-senario" onchange="DAFTAR.senario=this.value;document.querySelector('#daftar-senario-teks').textContent=SENARIO[this.value].teks">${Object.entries(sen).map(([k, s]) => `<option value="${k}" ${DAFTAR.senario === k ? "selected" : ""}>${esc(s.nama)}</option>`).join("")}</select><p class="daftar-nota" id="daftar-senario-teks">${esc(sen[DAFTAR.senario]?.teks || "")}</p></div>` : ""}
    <input type="hidden" id="f-latar" value="${esc(DAFTAR.latar)}">
    <p class="daftar-nota">Nama negeri, kerusi, DM dan parti adalah sebenar (warta SPR). Semua watak NPC adalah rekaan.</p>`;
}
function mulaDaftar() {
  if (!langkahLengkap(4)) return;
  const { n, p, d } = kerusiDaftar();
  gameBaru({ nid: n.id, pkod: p.kod, dkod: d?.kod || null, nama: DAFTAR.nama.trim(), jantina: DAFTAR.jantina, umur: DAFTAR.umur, agama: DAFTAR.agama, parti: DAFTAR.parti });
  DAFTAR = DAFTAR_ASAL();
}
function renderDaftar() {
  const L = DAFTAR.langkah, isi = [langkahKawasan, langkahWatak, langkahParti, langkahSemak][L - 1]();
  $("#app").innerHTML = `<div class="daftar">
    <div class="daftar-hero">${logoPenuh(true)}<p>Bermula sebagai ahli parti akar umbi. Menangi kerusi anda, dan teruskan perjalanan ke Putrajaya.</p>
      <button type="button" class="pautan terang" onclick="bukaMenu()">Muat simpanan atau import fail</button></div>
    <div class="kertas-undi">
      <ol class="kemajuan" aria-label="Langkah pendaftaran">${LANGKAH_DAFTAR.map((t, i) => `<li class="${i + 1 === L ? "kini" : ""}"><button type="button" onclick="keLangkah(${i + 1})" ${i + 1 > L && !langkahLengkap(L) ? "disabled" : ""} aria-current="${i + 1 === L ? "step" : "false"}">${tandaX(i + 1 < L && langkahLengkap(i + 1))}<span>${i + 1}. ${t}</span></button></li>`).join("")}</ol>
      <div class="langkah-isi">${isi}</div>
      <div class="daftar-kaki">
        ${L > 1 ? `<button type="button" class="kedua" onclick="keLangkah(${L - 1})">◀ Kembali</button>` : "<span></span>"}
        <div class="daftar-kanan"><span id="daftar-baki" class="daftar-baki">${bakiDaftar()}</span>
        ${L < 4 ? `<button type="button" id="daftar-seterus" class="emas" onclick="keLangkah(${L + 1})" ${langkahLengkap(L) ? "" : "disabled"}>Seterusnya ▶</button>` : `<button type="button" class="emas besar-mula" onclick="mulaDaftar()" ${langkahLengkap(4) ? "" : "disabled"}>Mula ▶</button>`}</div>
      </div>
    </div></div>`;
  try { if (typeof terjemah === "function") terjemah(document.body); } catch (e) { /* abai */ }
}
{
  const _rmLama = renderMula;
  renderMula = function () {
    if (window.MULA_UJIAN) return _rmLama.apply(this, arguments); // borang lama untuk ujian automatik sahaja
    renderDaftar();
  };
  const pasang = () => { if (!S && typeof MALAYSIA !== "undefined" && MALAYSIA.length && document.querySelector("#app .mula")) renderMula(); };
  pasang(); document.addEventListener("DOMContentLoaded", pasang);
}
