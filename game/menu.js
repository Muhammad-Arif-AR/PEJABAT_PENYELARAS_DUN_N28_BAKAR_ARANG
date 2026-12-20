// Menu utama: simpan, slot simpanan, eksport / import, permainan baru (reset) dan tetapan
const TETAPAN_KUNCI = "gpm_tetapan", SLOT_KUNCI = (n) => `gpm_slot_${n}`, BIL_SLOT = 3;
const TETAPAN_ASAL = { autosimpan: true, laju: "biasa", teks: "biasa", tema: "cerah", keputusanLain: true, sahkanMinggu: false };
let TETAPAN = { ...TETAPAN_ASAL };
try { TETAPAN = { ...TETAPAN_ASAL, ...JSON.parse(localStorage.getItem(TETAPAN_KUNCI) || "{}") }; } catch (e) { /* abai */ }
function simpanTetapan() { try { localStorage.setItem(TETAPAN_KUNCI, JSON.stringify(TETAPAN)); } catch (e) { /* abai */ } }
function terapTetapan() {
  const b = document.body; if (!b) return;
  b.classList.toggle("gelap", TETAPAN.tema === "gelap");
  b.classList.remove("teks-kecil", "teks-besar");
  if (TETAPAN.teks !== "biasa") b.classList.add("teks-" + TETAPAN.teks);
}
document.addEventListener("DOMContentLoaded", terapTetapan); terapTetapan();

function tutupMenu() { document.querySelectorAll(".modal.menu").forEach((m) => m.remove()); }
function bukaMenu(tab) {
  tutupMenu();
  const m = document.createElement("div");
  m.className = "modal menu";
  m.onclick = (e) => { if (e.target === m) tutupMenu(); };
  m.innerHTML = `<div class="modal-k"><div class="menu-h"><h2>☰ Menu</h2><button class="kedua kecil" onclick="tutupMenu()" aria-label="Tutup">✕</button></div>
    <div class="togol menu-t">${[["simpan", "💾 Simpanan"], ["tetapan", "⚙️ Tetapan"], ["info", "ℹ️ Info"]].map(([id, n]) => `<button class="${(tab || "simpan") === id ? "aktif" : ""}" onclick="bukaMenu('${id}')">${n}</button>`).join("")}</div>
    <div class="modal-i">${({ simpan: menuSimpanan, tetapan: menuTetapan, info: menuInfo })[tab || "simpan"]()}</div></div>`;
  document.body.appendChild(m);
}
const masaTeks = (ms) => ms ? new Date(ms).toLocaleString("ms-MY", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-";
function metaSlot(n) { try { const d = JSON.parse(localStorage.getItem(SLOT_KUNCI(n))); return d ? d._meta : null; } catch (e) { return null; } }
function menuSimpanan() {
  const ada = !!S;
  let h = "";
  if (ada) h += `<section class="kad"><h3>💾 Permainan semasa</h3>
    <p class="kecil"><b>${esc(namaPenuh())}</b> · ${esc(parti().id)} · ${esc(kerusiLabel())} · Minggu ${S.minggu + 1} (${tarikh().teks})<br>Disimpan terakhir: ${masaTeks(S._disimpan)}${TETAPAN.autosimpan ? " · auto-simpan aktif" : " · <b class='merah'>auto-simpan dimatikan</b>"}</p>
    <div class="baris"><button onclick="simpanManual()">💾 Simpan sekarang</button><button class="kedua" onclick="eksportSimpanan()">⬇️ Eksport ke fail</button></div></section>`;
  h += `<section class="kad"><h3>🗂️ Slot simpanan</h3><p class="kecil">Simpan salinan permainan dalam slot supaya boleh kembali kemudian atau cuba strategi lain.</p>`;
  for (let n = 1; n <= BIL_SLOT; n++) {
    const m = metaSlot(n);
    h += `<div class="slot"><div><b>Slot ${n}</b><div class="kecil">${m ? `${esc(m.nama)} · ${esc(m.parti)} · ${esc(m.kerusi)} · minggu ${m.minggu + 1} · ${masaTeks(m.masa)}` : "Kosong"}</div></div>
      <div class="baris">${ada ? `<button class="kecil" onclick="simpanSlot(${n})">Simpan di sini</button>` : ""}${m ? `<button class="kedua kecil" onclick="muatSlot(${n})">Muat</button><button class="kedua kecil" onclick="padamSlot(${n})">Padam</button>` : ""}</div></div>`;
  }
  h += `</section><section class="kad"><h3>⬆️ Import</h3><p class="kecil">Muat permainan daripada fail simpanan (.json) yang dieksport sebelum ini.</p>
    <input type="file" id="f-import" accept=".json,application/json" onchange="importSimpanan(this.files[0])"></section>`;
  if (ada) h += `<section class="kad bahaya"><h3>🔄 Permainan baru / Reset</h3><p class="kecil">Padam permainan semasa dan mula semula dari pilihan kawasan. Slot simpanan tidak dipadam.</p>
    <button class="merah-btn" onclick="sahkanReset()">🗑️ Reset & mula permainan baru</button></section>`;
  return h;
}
function pilihanTetapan(kunci, label, opsyen, nota) {
  return `<div class="tetapan"><div><b>${label}</b>${nota ? `<div class="kecil">${nota}</div>` : ""}</div><div class="togol">${opsyen.map(([v, n]) => `<button class="${TETAPAN[kunci] === v ? "aktif" : ""}" onclick="ubahTetapan('${kunci}',${JSON.stringify(v).replace(/"/g, "&quot;")})">${n}</button>`).join("")}</div></div>`;
}
function menuTetapan() {
  return `<section class="kad">
    ${pilihanTetapan("autosimpan", "Auto-simpan", [[true, "Hidup"], [false, "Mati"]], "Simpan automatik selepas setiap tindakan. Jika dimatikan, guna butang Simpan dalam menu.")}
    ${pilihanTetapan("tema", "Tema", [["cerah", "☀️ Cerah"], ["gelap", "🌙 Gelap"]])}
    ${pilihanTetapan("teks", "Saiz teks", [["kecil", "Kecil"], ["biasa", "Biasa"], ["besar", "Besar"]])}
    ${pilihanTetapan("laju", "Kelajuan pengiraan undi", [["perlahan", "Perlahan"], ["biasa", "Biasa"], ["pantas", "Pantas"]], "Malam pengiraan undi satu DM demi satu.")}
    ${pilihanTetapan("keputusanLain", "Papar keputusan pilihan raya lain", [[true, "Ya"], [false, "Log sahaja"]], "Tetingkap keputusan PRU / PRN negeri lain.")}
    ${pilihanTetapan("sahkanMinggu", "Sahkan sebelum bulan seterusnya", [[true, "Ya"], [false, "Tidak"]], "Elak tertekan butang Bulan Seterusnya secara tidak sengaja.")}
    <div class="baris"><button class="kedua" onclick="TETAPAN={...TETAPAN_ASAL};simpanTetapan();terapTetapan();bukaMenu('tetapan');toast('Tetapan asal dipulihkan.')">↺ Pulihkan tetapan asal</button></div></section>`;
}
function menuInfo() {
  return `<section class="kad">${logoPenuh()}<p class="kecil">Simulasi politik: bermula sebagai ahli parti biasa, bina sokongan di DM, bertanding PRU / PRN dan naik ke jawatan kerajaan.</p>
    <ul class="kecil"><li>Tekan <b>Bulan Seterusnya</b> untuk memajukan masa ke awal bulan depan.</li><li>Simpanan disimpan dalam pelayar ini. Gunakan <b>Eksport</b> untuk menyimpan ke fail atau memindahkan ke peranti lain.</li><li>Watak NPC dan tokoh dalam permainan adalah rekaan.</li></ul></section>`;
}
function ubahTetapan(k, v) { TETAPAN[k] = v; simpanTetapan(); terapTetapan(); if (k === "autosimpan" && v && S) simpan(); bukaMenu("tetapan"); if (S) render(); }
function simpanManual() { simpan(true); toast("💾 Permainan disimpan."); bukaMenu("simpan"); }
function namaFail() { return `politik-malaysia_${(S.nama || "watak").replace(/[^a-z0-9]+/gi, "-")}_minggu${S.minggu + 1}.json`; }
function eksportSimpanan() {
  simpan(true);
  const blob = new Blob([JSON.stringify(S)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = namaFail();
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast("⬇️ Fail simpanan dieksport.");
}
async function gantiPermainan(data, sumber) {
  const lama = S;
  const ok = await pasangSimpanan(JSON.parse(JSON.stringify(data)));
  if (!ok) { S = lama; return toast("❌ Fail simpanan tidak sah atau rosak."); }
  delete S._meta; simpan(true); tutupMenu(); TAB = "utama"; render(); toast(`📂 Permainan dimuat (${sumber}).`);
}
function importSimpanan(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => { let d; try { d = JSON.parse(r.result); } catch (e) { return toast("❌ Fail bukan simpanan yang sah."); } sahkan("Muat fail simpanan?", "Permainan semasa akan diganti. Simpan dalam slot dahulu jika mahu menyimpannya.", () => gantiPermainan(d, file.name)); };
  r.readAsText(file);
}
function simpanSlot(n) {
  const buat = () => {
    simpan(true);
    const d = { ...S, _meta: { nama: S.nama, parti: parti().id, kerusi: kerusiLabel(), minggu: S.minggu, masa: Date.now() } };
    try { localStorage.setItem(SLOT_KUNCI(n), JSON.stringify(d)); toast(`💾 Disimpan di Slot ${n}.`); } catch (e) { toast("❌ Storan pelayar penuh."); }
    bukaMenu("simpan");
  };
  if (metaSlot(n)) sahkan(`Tulis ganti Slot ${n}?`, "Simpanan lama dalam slot ini akan diganti.", buat); else buat();
}
function muatSlot(n) {
  let d; try { d = JSON.parse(localStorage.getItem(SLOT_KUNCI(n))); } catch (e) { d = null; }
  if (!d) return toast("Slot kosong.");
  const buat = () => gantiPermainan(d, "Slot " + n);
  if (S) sahkan(`Muat Slot ${n}?`, "Kemajuan permainan semasa yang belum disimpan dalam slot akan hilang.", buat); else buat();
}
function padamSlot(n) { sahkan(`Padam Slot ${n}?`, "Simpanan ini tidak boleh dipulihkan.", () => { localStorage.removeItem(SLOT_KUNCI(n)); bukaMenu("simpan"); }); }
function sahkanReset() {
  sahkan("Reset permainan?", "Permainan semasa akan dipadam dan anda kembali ke skrin pilihan kawasan. Slot simpanan tidak terjejas.", () => {
    localStorage.removeItem(SIMPAN); S = null; tutupMenu(); TAB = "utama"; render(); toast("🔄 Permainan direset.");
  }, "Ya, reset");
}
// Kotak pengesahan ringkas (di atas menu)
function sahkan(tajuk, teks, fn, ya = "Ya") {
  const m = document.createElement("div"); m.className = "modal sahkan";
  m.innerHTML = `<div class="modal-k"><h2>${esc(tajuk)}</h2><div class="modal-i"><p>${esc(teks)}</p></div><div class="baris modal-b"><button class="ya">${esc(ya)}</button><button class="kedua">Batal</button></div></div>`;
  m.querySelector(".ya").onclick = () => { m.remove(); fn(); };
  m.querySelector(".kedua").onclick = () => m.remove();
  document.body.appendChild(m);
}
// Perkara penting yang mesti diselesaikan sebelum ke minggu seterusnya
function perkaraPenting() {
  const L = [], pergi = (tab, sub) => `TAB='${tab}';${sub ? `SUBTAB['${tab}']='${sub}';` : ""}`;
  if (adaParti()) {
    if (S.mesyuarat && !S.mesyuarat.siap) L.push({ t: `📋 ${namaMesyuarat()}: buat keputusan agenda "${agM(S.mesyuarat).t}"`, go: pergi("parti", "mesyuarat") });
    if (templat() && S.minggu >= S.agm - 4 && !S.usul?.length && S.usulTiada !== S.agm) L.push({ t: `🏛️ ${namaAGM()} (${tarikh(S.agm).teks}): hantar usul atau pilih "tiada usul"`, go: pergi("parti", "mesyuarat") });
    if (templat() && S.minggu >= S.pemilihan - 4 && S.calonJawatan === undefined) L.push({ t: `🗳️ Pemilihan parti (${tarikh(S.pemilihan).teks}): hantar borang pencalonan (atau pilih tidak bertanding)`, go: pergi("parti", "pemilihan") });
    if (S.tawaran?.length) L.push({ t: `📩 ${S.tawaran.length} tawaran lantikan parti menunggu jawapan`, go: pergi("parti", "lantikan") });
  }
  if (typeof bersihMesyGab === "function") bersihMesyGab();
  if (S.cadGab && !S.cadGab.hasil && S.minggu > S.cadGab.w) L.push({ t: `📋 ${namaMesyPimpinan()}: bentang cadangan ${teksCadGab(S.cadGab)}`, go: pergi("parti", "gabungan") });
  if (S.mesyGab && !S.mesyGab.siap) L.push({ t: `🤝 Mesyuarat Majlis Presiden ${gab()}: putuskan agenda${S.mesyGab.usul.some((u) => !u.hasil) ? " & undi usul" : ""}`, go: pergi("parti", "gabungan") });
  if (typeof adaRundingSaya === "function" && adaRundingSaya().length) L.push({ t: "🏛️ Rundingan pembentukan kerajaan menunggu keputusan anda", go: pergi("kerajaan") });
  return L;
}
function notisPenting(L) {
  modal("⚠️ Perkara penting belum selesai", `<p>Anda <b>tidak boleh</b> ke minggu seterusnya selagi perkara berikut belum diselesaikan:</p>
    ${L.map((x) => `<button class="pilihan" onclick="document.querySelectorAll('.modal').forEach(m=>m.remove());${x.go}render();window.scrollTo(0,0)">${esc(x.t)} →</button>`).join("")}`);
}
function tekanMinggu() {
  const L = perkaraPenting(); if (L.length) return notisPenting(L);
  if (TETAPAN.sahkanMinggu) return sahkan("Minggu seterusnya?", `Majukan ke minggu ${S.minggu + 2}.`, () => mingguSeterusnya(), "Ya, teruskan");
  mingguSeterusnya();
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { const s = document.querySelector(".modal.sahkan"); if (s) s.remove(); else tutupMenu(); } });
