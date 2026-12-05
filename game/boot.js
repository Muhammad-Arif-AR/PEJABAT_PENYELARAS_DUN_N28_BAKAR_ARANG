// ============================================================
// PENGAWAL PERMULAAN: jika game gagal dimuatkan (skrip tidak sampai, ralat pada
// simpanan lama, sambungan perlahan), pemain melihat sebab & pilihan pemulihan
// dan bukannya skrin kosong / memuatkan tanpa henti.
// ============================================================
window.__BOOT_OK = false;
window.__BOOT_RALAT = [];
window.addEventListener("error", (e) => {
  if (window.__BOOT_OK) return;
  const t = e.target;
  if (t && t.tagName === "SCRIPT") window.__BOOT_RALAT.push("Fail tidak dapat dimuatkan: " + (t.getAttribute("src") || "?"));
  else window.__BOOT_RALAT.push(String(e.message || e.error || "ralat").slice(0, 200));
}, true);
function bootSandarDanMulaBaru() {
  try {
    const k = "gpm_malaysia_v2", lama = localStorage.getItem(k);
    if (lama) localStorage.setItem(k + "_sandaran_" + Date.now(), lama);
    localStorage.removeItem(k);
  } catch (e) { /* abai */ }
  location.reload();
}
function bootSalinSimpanan() {
  let d = ""; try { d = localStorage.getItem("gpm_malaysia_v2") || ""; } catch (e) { /* abai */ }
  if (!d) return alert("Tiada simpanan.");
  const ok = () => alert("Simpanan disalin ke papan klip. Tampal & simpan di tempat selamat (boleh diimport semula melalui ☰ Menu).");
  if (navigator.clipboard) navigator.clipboard.writeText(d).then(ok, () => prompt("Salin teks ini:", d)); else prompt("Salin teks ini:", d);
}
function bootPulih(tajuk, sebab) {
  const app = document.getElementById("app"); if (!app) return;
  const r = (window.__BOOT_RALAT || []).slice(-5);
  app.innerHTML = `<div class="boot-pulih"><h2>${tajuk}</h2><p>${sebab}</p>
    ${r.length ? `<details open><summary>Butiran teknikal</summary><pre>${r.map((x) => String(x).replace(/[<>&]/g, "")).join("\n")}</pre></details>` : ""}
    <button onclick="location.reload()">🔄 Muat semula</button>
    <button onclick="bootSalinSimpanan()">📋 Salin simpanan</button>
    <button onclick="if(confirm('Mula permainan baru? Simpanan semasa akan disandarkan (tidak dipadam terus).'))bootSandarDanMulaBaru()">🆕 Mula baru (sandarkan simpanan)</button>
    <p class="kecil">Simpanan dalam slot ☰ Menu tidak terjejas.</p></div>`;
}
setTimeout(() => {
  if (window.__BOOT_OK) return;
  bootPulih("⏳ Game masih belum dapat dibuka", window.__BOOT_RALAT.length
    ? "Ada ralat semasa memuatkan game. Cuba muat semula; jika masih gagal, simpanan lama mungkin tidak serasi."
    : "Sambungan mungkin perlahan. Tunggu sebentar atau tekan Muat semula.");
}, 20000);
