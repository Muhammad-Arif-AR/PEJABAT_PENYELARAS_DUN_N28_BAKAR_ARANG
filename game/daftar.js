// ============================================================
// HALAMAN PENDAFTARAN BAHARU: "Borang Pencalonan"
// - 4 langkah: Kawasan → Watak → Parti → Semak & mula. Tiada pilihan diisi awal; butang Seterusnya dikunci
//   sehingga langkah lengkap.
// - Gaya kertas undi: setiap pilihan ialah baris dengan kotak undi; pilihan ditanda ✗ dakwat ungu.
// - Carian kawasan, kawasan rawak, profil kerusi, label "kubu kuat / kerusi panas" ikut parti.
// - Borang lama dikekalkan hanya untuk ujian automatik (window.MULA_UJIAN).
// ============================================================
const PS_ASAL = () => ({ nama: "", sing: "", warna: null, ideologi: null, cara: null, templat: null, unit: null, gelaran: null, sayap: {} });
const DAFTAR_ASAL = () => ({ langkah: 1, nid: null, pkod: null, dkod: null, cari: "", nama: "", jantina: null, umur: "", agama: null, latar: "", parti: null, cariParti: "", senario: "biasa", ps: PS_ASAL() });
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
  if (i === 3) return DAFTAR.parti === PS_ID ? !bakiPS() : !!DAFTAR.parti;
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
  if (L === 3) return DAFTAR.parti === PS_ID ? bakiPS() : DAFTAR.parti ? "" : "Pilih parti";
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
    <div class="daftar-cari"><input id="daftar-cari" type="search" placeholder="Cari DUN atau Parlimen" value="${esc(DAFTAR.cari)}" oninput="cariKawasanDaftar(this.value)" autocomplete="off"><button type="button" class="kedua" onclick="kawasanRawak()">🎲 Rawak</button></div>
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
    ${Object.keys(latar).length ? `<div class="daftar-kumpulan"><div class="daftar-label">Kerjaya sebelum politik <span>(pilihan)</span></div><div class="senarai-undi">${[["", { nama: "Tiada", teks: "Mula tanpa bonus · gaji asas RM5,000/minggu" }], ...Object.entries(latar)].map(([k, L]) => pilihanUndi(DAFTAR.latar === k, `setDaftar('latar','${k}')`, `<b>${esc(L.nama)}</b><span>${esc(L.teks)}</span>`, L.nama)).join("")}</div></div>` : ""}`;
}
const BLOK_DAFTAR = [["PN", "Perikatan Nasional"], ["PH", "Pakatan Harapan"], ["BN", "Barisan Nasional"], ["GPS", "Gabungan Parti Sarawak"], ["GRS", "Gabungan Rakyat Sabah"]];
const wilayahParti = (x) => x.tempatan || (x.id === "WARISAN" ? "sabah" : null);
const padanCariParti = (x, q) => !q || `${x.id} ${x.nama}`.toLowerCase().includes(q.trim().toLowerCase());
function tapisParti(q) {
  DAFTAR.cariParti = q;
  document.querySelectorAll(".kumpulan-parti").forEach((k) => {
    let ada = 0;
    k.querySelectorAll("[data-cari]").forEach((b) => { const ok = !q.trim() || b.dataset.cari.includes(q.trim().toLowerCase()); b.hidden = !ok; ada += ok; });
    k.hidden = !ada;
  });
  const t = document.querySelector("#parti-tiada"); if (t) t.hidden = !!document.querySelector(".kumpulan-parti:not([hidden])");
}
function kumpulanParti() {
  const blok = new Set(BLOK_DAFTAR.map((b) => b[0]));
  const K = BLOK_DAFTAR.map(([g, n]) => [`${n} (${g})`, PARTI.filter((x) => x.gab === g)]);
  const solo = PARTI.filter((x) => !blok.has(x.gab));
  K.push(["Tanpa gabungan: nasional & Semenanjung", solo.filter((x) => !wilayahParti(x))]);
  K.push(["Tanpa gabungan: Sarawak", solo.filter((x) => wilayahParti(x) === "sarawak")]);
  K.push(["Tanpa gabungan: Sabah", solo.filter((x) => wilayahParti(x) === "sabah")]);
  return K.filter((k) => k[1].length);
}
function langkahParti() {
  const P = DAFTAR.parti && PARTI.find((x) => x.id === DAFTAR.parti), q = DAFTAR.cariParti || "";
  const baris = (x) => { const lb = labelKerusiParti(x.id), ok = padanCariParti(x, q);
    return pilihanUndi(DAFTAR.parti === x.id, `setDaftar('parti','${x.id}')`, `<b>${esc(x.id)}</b><span>${esc(x.nama)}</span>${lb ? `<em class="lb-${lb[0]}">${lb[1]}</em>` : ""}`, `${x.id} ${x.nama}`)
      .replace('<button type="button" class="baris-undi', `<button type="button" data-cari="${esc(`${x.id} ${x.nama}`.toLowerCase())}"${ok ? "" : " hidden"} class="baris-undi`); };
  const K = kumpulanParti(), adaPadan = K.some(([, L]) => L.some((x) => padanCariParti(x, q)));
  return `<h2 class="daftar-h">Parti mana yang anda sertai?</h2>
    <div class="daftar-kumpulan"><div class="daftar-label">Tubuh parti sendiri</div><div class="senarai-undi tanpa-had">${pilihanUndi(DAFTAR.parti === PS_ID, `setDaftar('parti','${PS_ID}')`, `<b>✨ Parti baharu</b><span>Anda Presiden pengasas. Guna templat sedia ada atau reka struktur sendiri.</span>`, "Tubuh parti baharu")}</div></div>
    ${DAFTAR.parti === PS_ID ? borangPS() : ""}
    <div class="daftar-kumpulan"><div class="daftar-label">Atau sertai parti berdaftar <span>(${PARTI.length} parti, rekod SPR)</span></div>
      <input id="daftar-cari-parti" type="search" placeholder="Cari nama atau singkatan parti" value="${esc(q)}" oninput="tapisParti(this.value)" autocomplete="off">
      <p class="daftar-nota">Label di sebelah parti menunjukkan prestasi parti atau gabungannya di kerusi pilihan anda pada pilihan raya lepas.</p></div>
    ${P && P.id === "PAS" && DAFTAR.agama === "bukan" ? `<p class="daftar-amaran">Ahli PAS mesti Melayu Islam. Anda akan menjadi ahli bersekutu, dan hanya layak dalam Dewan Himpunan Pendukung PAS (DHPP).</p>` : ""}
    ${K.map(([t, L]) => `<div class="daftar-kumpulan kumpulan-parti"${L.some((x) => padanCariParti(x, q)) ? "" : " hidden"}><div class="daftar-label">${esc(t)} <span>${L.length} parti</span></div><div class="senarai-undi">${L.map(baris).join("")}</div></div>`).join("")}
    <p class="daftar-nota" id="parti-tiada"${adaPadan ? " hidden" : ""}>Tiada parti sepadan. Cuba nama lain, atau tubuh parti sendiri di atas.</p>
    `;
}
function langkahSemak() {
  const { n, p, d } = kerusiDaftar(), sendiri = DAFTAR.parti === PS_ID, P = sendiri ? null : PARTI.find((x) => x.id === DAFTAR.parti), lb = sendiri ? null : labelKerusiParti(DAFTAR.parti);
  const L = typeof LATAR === "object" ? LATAR[DAFTAR.latar] : null;
  const baris = (t, v, i) => `<div class="semak-baris"><div><span>${t}</span><b>${v}</b></div><button type="button" class="pautan" onclick="keLangkah(${i})">Ubah</button></div>`;
  const sen = typeof SENARIO === "object" ? SENARIO : null;
  return `<h2 class="daftar-h">Semak borang pencalonan</h2>
    <div class="semak">
      ${baris("Kerusi", esc(d ? `${d.kod} ${d.nama} (${p.kod} ${p.nama}), ${n.nama}` : `${p.kod} ${p.nama}, ${n.nama}`), 1)}
      ${baris("Calon", `${esc(DAFTAR.nama.trim())}, ${DAFTAR.jantina === "P" ? "perempuan" : "lelaki"}, ${+DAFTAR.umur} tahun, ${DAFTAR.agama === "islam" ? "Islam" : "bukan Islam"}${L ? `, bekas ${esc(L.nama.replace(/^\S+\s/, "").toLowerCase())}` : ""}`, 2)}
      ${sendiri ? baris("Parti baharu", `<i class="ps-lencana" style="background:${esc(DAFTAR.ps.warna)}"></i>${esc(singPS())}, ${esc(DAFTAR.ps.nama.trim())} (${esc(DAFTAR.ps.ideologi)}, bebas)<br><small>${esc(ringkasStrukturPS())}</small>`, 3) : baris("Parti", `${esc(P.id)}, ${esc(P.nama)} (${P.gab === P.id ? "tanpa gabungan" : esc(P.gab)})${lb ? ` <em class="lb-${lb[0]}">${lb[1]}</em>` : ""}`, 3)}
    </div>
    ${sen ? `<div class="daftar-kumpulan"><label class="daftar-label" for="f-senario">Cara bermula</label><select id="f-senario" onchange="DAFTAR.senario=this.value;document.querySelector('#daftar-senario-teks').textContent=SENARIO[this.value].teks">${Object.entries(sen).map(([k, s]) => `<option value="${k}" ${DAFTAR.senario === k ? "selected" : ""}>${esc(s.nama)}</option>`).join("")}</select><p class="daftar-nota" id="daftar-senario-teks">${esc(sen[DAFTAR.senario]?.teks || "")}</p></div>` : ""}
    ${sendiri ? `<p class="daftar-nota">Yuran pendaftaran RoS RM8,000 ditolak daripada wang permulaan. Parti bermula dengan 30 ahli; anda boleh memohon masuk gabungan dalam menu Politik → Gabungan.</p>` : ""}
    <input type="hidden" id="f-latar" value="${esc(DAFTAR.latar)}">
    <p class="daftar-nota">Nama negeri, kerusi, DM dan parti adalah sebenar (warta SPR). Semua watak NPC adalah rekaan.</p>`;
}
function mulaDaftar() {
  if (!langkahLengkap(4)) return;
  const { n, p, d } = kerusiDaftar();
  let parti = DAFTAR.parti;
  if (parti === PS_ID) { PS_MULA = binaPartiSendiri(); parti = PS_MULA.id; }
  gameBaru({ nid: n.id, pkod: p.kod, dkod: d?.kod || null, nama: DAFTAR.nama.trim(), jantina: DAFTAR.jantina, umur: DAFTAR.umur, agama: DAFTAR.agama, parti });
  DAFTAR = DAFTAR_ASAL();
}
// ---------- Tubuh parti sendiri semasa pendaftaran (dengan templat sedia ada atau tanpa templat) ----------
const PS_ID = "__SENDIRI__";
let PS_MULA = null; // parti yang akan dipasang oleh gameBaru
const PS_WARNA = ["#6a1b9a", "#00897b", "#e65100", "#1565c0", "#c62828", "#2e7d32", "#f9a825", "#37474f"];
const PS_IDEOLOGI = () => ["Islamik", "Nasionalis Melayu", "Multikaum", "Reformis", "Sosialis", `Kenegerian (${kerusiDaftar().n?.nama || "negeri"})`];
const PS_UNIT = ["Bahagian", "Cabang", "Kawasan", "Divisyen", "Zon"];
const PS_GELARAN = ["Ketua", "Pengerusi", "Yang Dipertua"];
const PS_SAYAP = [
  { id: "pemuda", nama: "Pemuda", syarat: "pemuda", teks: "Ahli berumur 40 tahun ke bawah" },
  { id: "wanita", nama: "Wanita", syarat: "wanita", teks: "Ahli perempuan" },
  { id: "puteri", nama: "Puteri", syarat: "puteri", teks: "Ahli perempuan berumur 35 tahun ke bawah" },
  { id: "ulama", nama: "Dewan Ulama", syarat: "ulama", teks: "Ahli berkemahiran agama (tahap 4)" },
  { id: "pendukung", nama: "Dewan Pendukung", syarat: "pendukung", teks: "Ahli bukan Islam" },
];
const PS_TEMPLAT = [["UMNO", "Struktur gaya UMNO"], ["PKR", "Struktur gaya PKR"], ["PAS", "Struktur gaya PAS"], ["UMUM", "Struktur umum"]];
const singPS = () => (DAFTAR.ps.sing || "").trim().toUpperCase();
function teksAtasWarna(hex) {
  const h = (hex || "#888888").replace("#", ""), [r, g, b] = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? "#1b2433" : "#fff";
}
function bakiPS() {
  const ps = DAFTAR.ps, sing = singPS();
  const larang = new Set(["BEBAS", "PN", "PH", "BN", "GPS", "GRS", "SENDIRI", ...PARTI.map((x) => x.id), ...(typeof PARTI_NYATA !== "undefined" ? PARTI_NYATA.map((x) => x.id) : [])]);
  if (ps.nama.trim().length < 3) return "Isi nama parti";
  if (PARTI.some((x) => x.nama.toLowerCase() === ps.nama.trim().toLowerCase())) return "Nama parti sudah digunakan";
  if (!/^[A-Z0-9]{2,8}$/.test(sing)) return "Singkatan 2–8 huruf";
  if (larang.has(sing)) return `Singkatan ${sing} sudah digunakan`;
  if (!ps.warna) return "Pilih warna parti";
  if (!ps.ideologi) return "Pilih ideologi";
  if (!ps.cara) return "Pilih struktur parti";
  if (ps.cara === "templat" && !ps.templat) return "Pilih templat";
  if (ps.cara === "sendiri" && !ps.unit) return "Pilih nama unit";
  if (ps.cara === "sendiri" && !ps.gelaran) return "Pilih gelaran ketua";
  return "";
}
function setPS(k, v, semula = true) {
  DAFTAR.ps[k] = v;
  if (k === "cara") { DAFTAR.ps.templat = null; DAFTAR.ps.unit = null; DAFTAR.ps.gelaran = null; DAFTAR.ps.sayap = v === "sendiri" ? { pemuda: true, wanita: true } : {}; }
  if (semula) return renderMula();
  kemasButangDaftar();
  const el = document.querySelector("#ps-pratonton"); if (el) el.innerHTML = pratontonPS();
}
function togolSayapPS(id) { DAFTAR.ps.sayap[id] = !DAFTAR.ps.sayap[id]; renderMula(); }
function ringkasSayap(t, key) {
  const re = new RegExp(`\\b${key}\\b`, "g");
  return t.sayap.slice(1).map((x) => x.nama.replace(re, "").replace(t.unit, "").replace(/\s+/g, " ").trim()).join(", ");
}
function strukturPS() {
  const ps = DAFTAR.ps, sing = singPS() || "PARTI";
  if (ps.cara === "templat" && ps.templat && TEMPLAT[ps.templat]) {
    const t = TEMPLAT[ps.templat], re = new RegExp(`\\b${ps.templat}\\b`, "g");
    const sayap = t.sayap.map((x) => ({ ...x, nama: x.nama.replace(re, sing).replace(/\s+/g, " ").trim(), ketua: x.ketua.replace(re, sing) }));
    if (!sayap[0].nama.includes(sing)) sayap[0].nama = `${sing} ${t.unit}`;
    return { unit: t.unit, ketuaNegeri: t.ketuaNegeri, sayap };
  }
  if (ps.cara === "sendiri" && ps.unit && ps.gelaran) {
    const u = ps.unit, sayap = [{ id: "induk", nama: `${sing} ${u}`, ketua: `${ps.gelaran} ${u}` }];
    PS_SAYAP.forEach((x) => { if (ps.sayap[x.id]) sayap.push({ id: x.id, nama: `${x.nama} ${u}`, ketua: `Ketua ${x.nama} ${u}`, syarat: x.syarat }); });
    return { unit: u, ketuaNegeri: `${ps.gelaran === "Yang Dipertua" ? "Pesuruhjaya" : "Pengerusi"} {parti} {negeri}`, sayap };
  }
  return null;
}
function ringkasStrukturPS() {
  const ps = DAFTAR.ps, st = strukturPS(); if (!st) return "";
  const asal = ps.cara === "templat" ? (PS_TEMPLAT.find((x) => x[0] === ps.templat)?.[1] || "Templat") : "Struktur reka sendiri";
  return `${asal}: unit ${st.unit}, ${st.sayap.length - 1 ? `${st.sayap.length - 1} sayap` : "tiada sayap"}`;
}
function pratontonPS() {
  const ps = DAFTAR.ps, st = strukturPS(), sing = singPS() || "???", w = ps.warna || "#8a96a8";
  return `<div class="ps-kad"><div class="ps-logo" style="background:${esc(w)};color:${teksAtasWarna(w)}">${esc(sing)}</div><div class="ps-kad-isi"><b>${esc(ps.nama.trim() || "Nama parti")}</b><span>${esc(ps.ideologi || "Ideologi belum dipilih")} · bebas daripada gabungan</span><span>Anda: Presiden pengasas</span></div></div>
    ${st ? `<ol class="ps-struktur">${st.sayap.map((x, i) => `<li class="${i ? "" : "induk"}"><b>${esc(x.nama)}</b><span>${esc(x.ketua)}</span></li>`).join("")}<li class="negeri"><b>Peringkat negeri</b><span>${esc(st.ketuaNegeri.replace("{parti}", sing).replace("{negeri}", kerusiDaftar().n?.nama || ""))}</span></li></ol>` : `<p class="daftar-nota ps-kosong">Pilih struktur untuk melihat carta jawatan parti anda.</p>`}`;
}
function borangPS() {
  const ps = DAFTAR.ps, lain = ps.warna && !PS_WARNA.includes(ps.warna);
  let h = `<div class="borang-ps">
    <div class="daftar-kumpulan"><label class="daftar-label" for="ps-nama">Nama parti</label><input id="ps-nama" value="${esc(ps.nama)}" placeholder="cth. Parti Harapan Desa" maxlength="50" oninput="setPS('nama', this.value, false)" autocomplete="off"></div>
    <div class="daftar-kumpulan"><label class="daftar-label" for="ps-sing">Singkatan <span>(2–8 huruf)</span></label><input id="ps-sing" class="ps-sing" value="${esc(ps.sing)}" placeholder="cth. PHD" maxlength="8" oninput="this.value=this.value.toUpperCase().replace(/[^A-Z0-9]/g,'');setPS('sing', this.value, false)" autocomplete="off" autocapitalize="characters"></div>
    <div class="daftar-kumpulan"><div class="daftar-label">Warna parti</div><div class="ps-warna" role="radiogroup" aria-label="Warna parti">${PS_WARNA.map((w) => `<button type="button" class="ps-swatch${ps.warna === w ? " dipilih" : ""}" style="background:${w}" onclick="setPS('warna','${w}')" role="radio" aria-checked="${ps.warna === w}" aria-label="Warna ${w}"></button>`).join("")}<label class="ps-swatch ps-lain${lain ? " dipilih" : ""}" ${lain ? `style="background:${esc(ps.warna)}"` : ""} title="Warna lain"><input type="color" value="${esc(ps.warna || "#6a1b9a")}" onchange="setPS('warna', this.value)" aria-label="Pilih warna lain"><span aria-hidden="true">+</span></label></div></div>
    <div class="daftar-kumpulan"><div class="daftar-label">Ideologi</div><div class="grid-undi dua">${PS_IDEOLOGI().map((t, i) => pilihanUndi(ps.ideologi === t, `setPS('ideologi', PS_IDEOLOGI()[${i}])`, `<b>${esc(t)}</b>`, t)).join("")}</div></div>
    <div class="daftar-kumpulan"><div class="daftar-label">Struktur parti</div><div class="grid-undi dua">
      ${pilihanUndi(ps.cara === "templat", `setPS('cara','templat')`, `<b>Guna templat</b><span>Ikut struktur parti yang sudah mapan</span>`, "Guna templat sedia ada")}
      ${pilihanUndi(ps.cara === "sendiri", `setPS('cara','sendiri')`, `<b>Tanpa templat</b><span>Reka unit, gelaran dan sayap sendiri</span>`, "Tanpa templat")}
    </div></div>`;
  if (ps.cara === "templat") h += `<div class="daftar-kumpulan"><div class="daftar-label">Pilih templat</div><div class="senarai-undi tanpa-had">${PS_TEMPLAT.map(([k, t]) => { const T = TEMPLAT[k]; return pilihanUndi(ps.templat === k, `setPS('templat','${k}')`, `<b>${esc(t)}</b><span>Unit ${esc(T.unit)}. Sayap: ${esc(ringkasSayap(T, k))}</span>`, t); }).join("")}</div>
    <p class="daftar-nota">Hanya struktur jawatan yang disalin. Nama ${["UMNO", "PKR", "PAS"].includes(ps.templat) ? esc(ps.templat) : "parti asal"} diganti dengan singkatan parti anda, dan peraturan khas parti asal tidak terpakai.</p></div>`;
  if (ps.cara === "sendiri") h += `<div class="daftar-kumpulan"><div class="daftar-label">Nama unit di peringkat kawasan</div><div class="grid-undi">${PS_UNIT.map((u) => pilihanUndi(ps.unit === u, `setPS('unit','${u}')`, `<b>${u}</b>`, u)).join("")}</div></div>
    <div class="daftar-kumpulan"><div class="daftar-label">Gelaran ketua unit</div><div class="grid-undi">${PS_GELARAN.map((g) => pilihanUndi(ps.gelaran === g, `setPS('gelaran','${g}')`, `<b>${g}</b>`, g)).join("")}</div></div>
    <div class="daftar-kumpulan"><div class="daftar-label">Sayap parti <span>(tandakan yang mahu ditubuhkan)</span></div><div class="senarai-undi tanpa-had">${PS_SAYAP.map((x) => pilihanUndi(!!ps.sayap[x.id], `togolSayapPS('${x.id}')`, `<b>${esc(x.nama)}</b><span>${esc(x.teks)}</span>`, x.nama).replace('role="radio"', 'role="checkbox"')).join("")}</div></div>`;
  h += `<div class="daftar-label">Pratonton</div><div class="ps-pratonton" id="ps-pratonton">${pratontonPS()}</div></div>`;
  return h;
}
function binaPartiSendiri() {
  const ps = DAFTAR.ps, st = strukturPS();
  TEMPLAT.SENDIRI = st;
  return { id: singPS(), nama: ps.nama.trim(), warna: ps.warna, ideologi: ps.ideologi, templat: "SENDIRI", struktur: st, asalTemplat: ps.cara === "templat" ? ps.templat : null,
    gab: "BEBAS", lulus: true, siap: 0, ditubuhMula: true };
}
{
  // parti() mengenali parti ciptaan sendiri sebaik sahaja gameBaru membina S
  const _parti = parti;
  parti = function parti__daftar() { if (S && !S.partiBaru && PS_MULA && S.parti === PS_MULA.id) S.partiBaru = PS_MULA; return _parti.apply(this, arguments); };
  // struktur reka sendiri disimpan dalam S.partiBaru.struktur; daftarkan semula selepas muat simpanan
  const _tpl = templat;
  templat = function templat__daftar() { const st = S?.partiBaru?.lulus && S.partiBaru.struktur; if (st && TEMPLAT.SENDIRI !== st) TEMPLAT.SENDIRI = st; return _tpl.apply(this, arguments); };
  const _gbPS = gameBaru;
  gameBaru = async function (f) {
    const ps = PS_MULA && f && f.parti === PS_MULA.id ? PS_MULA : null;
    try {
      const r = await _gbPS.apply(this, arguments);
      if (ps && S && S.parti === ps.id && !S.presiden) {
        S.presiden = true; S.pjPusat = { sayap: "induk", jaw: "ketua" };
        S.tabung = { pusat: 5000 }; isiTabung(); S.tabung.pusat = 5000;
        S.ahli = 30; S.ahliAwal = 30; ubahWang(-Math.min(S.wang, 8000), "Kos pendaftaran parti baru"); S.pengaruh = Math.max(S.pengaruh, 30);
        log(`🏛️ ${ps.nama} (${ps.id}) telah didaftarkan oleh RoS (yuran RM8,000). Anda Presiden pengasas parti ${ps.ideologi} ini. Parti masih kecil dan bebas daripada gabungan: bina jentera atau mohon masuk gabungan dalam menu Politik → Gabungan.`, "penting");
        simpan(); render();
      }
      return r;
    } finally { PS_MULA = null; }
  };
  // Parti NPC baharu tidak boleh menggunakan singkatan parti pemain
  if (typeof lahirPartiNPC === "function") {
    const _lahir = lahirPartiNPC;
    lahirPartiNPC = function lahirPartiNPC__daftar() {
      const pb = S?.partiBaru, tumpang = pb && !PARTI.some((x) => x.id === pb.id) ? { id: pb.id, nama: pb.nama, gab: "BEBAS", templat: "UMUM", tumpang: true } : null;
      if (tumpang) PARTI.push(tumpang);
      try { return _lahir.apply(this, arguments); } finally { if (tumpang) { const i = PARTI.indexOf(tumpang); if (i >= 0) PARTI.splice(i, 1); } }
    };
  }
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
  renderMula = function renderMula__daftar() {
    if (window.MULA_UJIAN) return _rmLama.apply(this, arguments); // borang lama untuk ujian automatik sahaja
    renderDaftar();
  };
  const pasang = () => { if (!S && typeof MALAYSIA !== "undefined" && MALAYSIA.length && document.querySelector("#app .mula")) renderMula(); };
  pasang(); document.addEventListener("DOMContentLoaded", pasang);
}
