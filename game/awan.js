// ============================================================
// SIMPANAN AWAN IKUT AKAUN CLAUDE (capability db + user)
// - Simpanan peribadi di data/users/<id>/: hanya pemain itu sendiri boleh membacanya (pemilik game pun tidak).
// - Dimampatkan (gzip + base64) dan dipecah kepada beberapa dokumen (had 256 KB setiap dokumen).
//   Dokumen meta ditulis TERAKHIR dengan token yang sama; muat hanya jika semua cebisan sepadan.
// - Auto-simpan ke awan selepas simpanan tempatan (paling kerap sekali seminit), dan bila tab disembunyikan.
// - Tiada awan (tidak log masuk / dibuka di luar claude.ai): simpanan dalam peranti seperti biasa.
// - Pelawat luar organisasi pada pautan awam hanya ada akses "lihat": tidak boleh menulis, jadi awan dimatikan.
// - Versi simpanan (S._versi) untuk penukaran automatik apabila struktur data berubah.
// ============================================================
const VERSI_SIMPAN = 2;
const AWAN_SLOT = "utama", AWAN_CEBIS = 200000, AWAN_SELANG = 60000;
let AWAN = null, AWAN_META = null, AWAN_STATUS = "tiada", AWAN_RALAT = ""; // tiada | sedia | menyimpan | ralat | dilarang
let _awanTimer = null, _awanTerakhir = 0, _awanJalan = false;

async function mampatAwan(str) {
  if (typeof CompressionStream === "undefined") return { gz: false, s: str };
  const st = new Blob([str]).stream().pipeThrough(new CompressionStream("gzip"));
  const buf = new Uint8Array(await new Response(st).arrayBuffer());
  let b = ""; for (let i = 0; i < buf.length; i += 0x8000) b += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return { gz: true, s: btoa(b) };
}
async function nyahmampatAwan(s, gz) {
  if (!gz) return s;
  const bin = atob(s), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
}
const awanDoc = (k) => AWAN.db.collection("data/users/" + AWAN.id).doc(k);

async function awanSimpan() {
  if (!AWAN || !S || _awanJalan || AWAN_STATUS === "dilarang") return false;
  _awanJalan = true; clearTimeout(_awanTimer); _awanTimer = null; AWAN_STATUS = "menyimpan"; segarAwanUI();
  try {
    simpan(true);
    const json = localStorage.getItem(SIMPAN) || JSON.stringify(S);
    const { gz, s } = await mampatAwan(json);
    const tok = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const n = Math.max(1, Math.ceil(s.length / AWAN_CEBIS));
    if (n > 40) throw { code: "terlalu_besar" };
    for (let i = 0; i < n; i++) await awanDoc(`${AWAN_SLOT}_c${i}`).set({ tok, i, d: s.slice(i * AWAN_CEBIS, (i + 1) * AWAN_CEBIS) });
    const meta = { tok, n, gz, saiz: json.length, masa: Date.now(), nama: namaPenuh(), parti: parti().id, kerusi: kerusiLabel(), minggu: S.minggu, versi: VERSI_SIMPAN };
    await awanDoc(AWAN_SLOT).set(meta);
    const lamaN = AWAN_META?.n || 0;
    AWAN_META = meta; _awanTerakhir = Date.now(); AWAN_STATUS = "sedia"; AWAN_RALAT = "";
    for (let i = n; i < lamaN; i++) { try { await awanDoc(`${AWAN_SLOT}_c${i}`).delete(); } catch (e) { /* abai */ } }
    return true;
  } catch (e) {
    AWAN_RALAT = e?.code || "ralat";
    AWAN_STATUS = AWAN_RALAT === "invalid_argument" || AWAN_RALAT === "not_granted" ? "dilarang" : "ralat";
    return false;
  } finally { _awanJalan = false; segarAwanUI(); }
}
async function awanMuatData() {
  const m = await awanDoc(AWAN_SLOT).get();
  if (!m.exists) return null;
  const meta = m.data(); let s = "";
  for (let i = 0; i < meta.n; i++) {
    const c = await awanDoc(`${AWAN_SLOT}_c${i}`).get(), d = c.data();
    if (!c.exists || !d || d.tok !== meta.tok) throw new Error("Simpanan awan tidak lengkap");
    s += d.d;
  }
  return JSON.parse(await nyahmampatAwan(s, meta.gz));
}
async function simpanAwanManual() {
  if (!S) return;
  const ok = await awanSimpan();
  toast(ok ? "☁️ Disimpan ke awan." : AWAN_STATUS === "dilarang" ? "Akaun anda tidak boleh menyimpan ke awan untuk game ini." : "❌ Gagal menyimpan ke awan. Cuba lagi sebentar.");
}
function muatAwan() {
  if (!AWAN) return toast("Simpanan awan tidak tersedia.");
  const buat = async () => {
    try {
      toast("☁️ Memuat dari awan...");
      const d = await awanMuatData();
      if (!d) return toast("Tiada simpanan di awan.");
      await gantiPermainan(d, "awan");
    } catch (e) { toast("❌ Simpanan awan tidak dapat dimuat. Cuba lagi sebentar."); }
  };
  if (S) sahkan("Muat simpanan awan?", "Permainan semasa dalam peranti ini akan diganti dengan simpanan di awan.", buat); else buat();
}
function jadualAwan() {
  if (!AWAN || !S || _awanJalan || AWAN_STATUS === "dilarang" || (typeof TETAPAN !== "undefined" && !TETAPAN.autosimpan)) return;
  clearTimeout(_awanTimer);
  _awanTimer = setTimeout(awanSimpan, Math.max(15000, AWAN_SELANG - (Date.now() - _awanTerakhir)));
}

// ---------- Paparan ----------
function teksStatusAwan() {
  return { menyimpan: "Sedang menyimpan…", ralat: "Simpanan terakhir gagal; akan dicuba semula.", dilarang: "", sedia: "" }[AWAN_STATUS] || "";
}
function kadAwan() {
  let isi;
  if (!AWAN) isi = `<p class="kecil">Simpanan awan tidak tersedia di sini. Ia berfungsi apabila game dibuka di claude.ai sambil log masuk. Simpanan dalam peranti dan fail eksport masih boleh digunakan.</p>`;
  else if (AWAN_STATUS === "dilarang") isi = `<p class="kecil">Akaun anda hanya ada akses lihat untuk game ini, jadi tidak boleh menyimpan ke awan. Minta pemilik game menambah anda sebagai Contributor. Simpanan dalam peranti masih berfungsi.</p>`;
  else {
    const m = AWAN_META;
    isi = `<p class="kecil">Disimpan pada akaun Claude anda dan boleh dimuat di peranti lain. Hanya anda boleh membacanya.${TETAPAN.autosimpan ? " Auto-simpan ke awan aktif (paling kerap sekali seminit)." : ""}</p>
      <p class="kecil">${m ? `Di awan: <b>${esc(m.nama)}</b> · ${esc(m.parti)} · ${esc(m.kerusi)} · minggu ${m.minggu + 1} · ${masaTeks(m.masa)}` : "Belum ada simpanan di awan."}</p>
      ${teksStatusAwan() ? `<p class="kecil ${AWAN_STATUS === "ralat" ? "merah" : ""}">${teksStatusAwan()}</p>` : ""}
      <div class="baris">${S ? `<button onclick="simpanAwanManual()" ${AWAN_STATUS === "menyimpan" ? "disabled" : ""}>☁️ Simpan ke awan</button>` : ""}${m ? `<button class="kedua" onclick="muatAwan()">Muat dari awan</button>` : ""}</div>`;
  }
  return `<section class="kad" id="awan-kad"><h3>☁️ Simpanan awan</h3>${isi}</section>`;
}
function bannerAwan() {
  const m = AWAN_META;
  if (S || !AWAN || !m) return "";
  return `<div class="awan-banner" id="awan-banner"><div><b>☁️ Sambung permainan dari awan</b><span>${esc(m.nama)} · ${esc(m.parti)} · ${esc(m.kerusi)} · minggu ${m.minggu + 1}</span></div><button type="button" class="emas" onclick="muatAwan()">Sambung</button></div>`;
}
function segarAwanUI() {
  const k = document.querySelector("#awan-kad"); if (k) k.outerHTML = kadAwan();
  const hero = document.querySelector(".daftar-hero");
  if (hero) { document.querySelector("#awan-banner")?.remove(); hero.insertAdjacentHTML("beforeend", bannerAwan()); }
}

{
  // Simpan: tetapkan versi, kemudian jadualkan simpanan awan
  const _sp = simpan;
  simpan = function simpan__awan() {
    if (S) S._versi = VERSI_SIMPAN;
    const r = _sp.apply(this, arguments);
    if (!_awanJalan) jadualAwan();
    return r;
  };
  // Muat: penukaran versi simpanan lama
  const _ps = pasangSimpanan;
  pasangSimpanan = async function (data) {
    if (data && data.kerusi && (data._versi || 1) < VERSI_SIMPAN) {
      // v1 → v2: tiada perubahan struktur; hanya tanda versi
      data._versi = VERSI_SIMPAN;
    }
    return _ps.apply(this, arguments);
  };
  // Menu Simpanan: kad awan selepas "Permainan semasa"
  const _mS = menuSimpanan;
  menuSimpanan = function menuSimpanan__awan() {
    const h = _mS.apply(this, arguments), tanda = `<section class="kad"><h3>🗂️ Slot simpanan</h3>`;
    return h.includes(tanda) ? h.replace(tanda, kadAwan() + tanda) : kadAwan() + h;
  };
  // Halaman pendaftaran: banner sambung dari awan
  const _rd = renderDaftar;
  renderDaftar = function renderDaftar__awan() { const r = _rd.apply(this, arguments); segarAwanUI(); return r; };
  // Tab disembunyikan: simpan segera jika ada simpanan tertunda
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && _awanTimer) awanSimpan(); });
  // Sambung ke awan (jika tersedia)
  (async () => {
    try {
      if (!window.claude || typeof window.claude.use !== "function") return;
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      AWAN = { db, id }; AWAN_STATUS = "sedia";
      try { if ((await user.can("data.write")) === false) AWAN_STATUS = "dilarang"; } catch (e) { /* tidak diberitahu */ }
      try { const m = await awanDoc(AWAN_SLOT).get(); AWAN_META = m.exists ? m.data() : null; } catch (e) { /* abai */ }
      segarAwanUI();
    } catch (e) { AWAN = null; }
  })();
}
