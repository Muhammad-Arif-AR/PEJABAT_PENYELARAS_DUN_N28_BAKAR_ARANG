// ============================================================
// ANTARA MUKA (cadangan U — UI/UX, Panduan Induk KERUSI 2.0)
// - Kad "Hari ini" di atas Utama: menjawab siapa pemain, jawatan, wang, pengaruh, stamina,
//   integriti, isu menunggu, masa ke pilihan raya dan SATU tindakan utama seterusnya.
// - Kotak kesan standard sebelum tindakan besar: kos, masa, risiko dan kesan.
// - Susun atur komputer lebar: kandungan Utama dua lajur (CSS .utama-grid).
// ============================================================
function kotakKesan({ kos, masa, risiko, kesan } = {}) {
  const baris = (ik, t, v, k = "") => (v ? `<div class="kk-baris"><span>${ik} ${t}</span><b class="${k}">${v}</b></div>` : "");
  const isi = baris("💰", "Kos", kos) + baris("⏳", "Masa", masa) + baris("⚠️", "Risiko", risiko, "merah") + baris("📈", "Kesan", kesan);
  return isi ? `<div class="kotak-kesan" role="group" aria-label="Kos, masa, risiko dan kesan">${isi}</div>` : "";
}
// sahkan() dengan kotak kesan: sahkanTindakan(tajuk, teks, kesanObj, fn, ya)
function sahkanTindakan(tajuk, teks, kesan, fn, ya = "Ya") {
  sahkan(tajuk, teks, fn, ya);
  const m = [...document.querySelectorAll(".modal.sahkan")].pop();
  m?.querySelector(".modal-i")?.insertAdjacentHTML("beforeend", kotakKesan(kesan));
}
function jawatanUtamaTeks() {
  try { const L = jawatanBersusun(); return L.length ? L.slice().sort((a, b) => (b.skor || 0) - (a.skor || 0))[0].t : "Ahli biasa"; } catch (e) { return "Ahli biasa"; }
}
function kadHariIni() {
  if (!S) return "";
  const L = typeof senaraiMasalah === "function" ? senaraiMasalah() : [];
  const segera = L.filter((x) => x.baki <= 4).length, kira = {};
  L.forEach((x) => (kira[x.jenis] = (kira[x.jenis] || 0) + 1));
  const lagiPR = S.prn != null ? Math.max(0, S.prn - S.minggu) : null;
  const chip = (ik, t, v, k = "") => `<span class="hi-chip ${k}"><span>${ik} ${t}</span><b>${v}</b></span>`;
  const utama = L[0];
  const tindakan = utama
    ? `<button class="hi-utama" onclick="${utama.go || ""}render()">${utama.ik || "▶"} ${esc(utama.t).slice(0, 80)}${utama.baki != null ? ` <span class="kecil">(${utama.baki} minggu lagi)</span>` : ""}</button>`
    : `<p class="kecil">✅ Tiada perkara menunggu. Anda boleh terus ke bulan seterusnya atau merancang aktiviti di kawasan.</p>`;
  return `<section class="kad pusat-keputusan hari-ini">
    <div class="baris-s"><h3 style="margin:0">🧭 Hari ini · ${esc(tarikh().bulanTeks)}</h3>${L.length ? `<button class="kecil kedua" onclick="bukaPusatKeputusan()">Buka</button>` : ""}</div>
    <div class="hi-chips">
      ${chip("💼", "Jawatan", esc(jawatanUtamaTeks()))}
      ${chip("💪", "Stamina", `tahap ${typeof lvl === "function" ? lvl("stamina") : 1}`)}
      ${chip("🛡️", "Integriti", Math.round(S.integ ?? 50), (S.integ ?? 50) < 40 ? "rendah" : "")}
      ${lagiPR != null ? chip("🗳️", jenisKerusi() === "dun" ? "PRN" : "PRU", `${lagiPR} minggu`, lagiPR <= 8 ? "rendah" : "") : ""}
    </div>
    ${L.length ? `<p class="kecil"><b>${L.length}</b> perkara menunggu${segera ? `, <b class="merah">${segera} tamat dalam 4 minggu</b>` : ""}. ${Object.entries(kira).map(([k, n]) => `${n} ${NAMA_JENIS_MASALAH[k] || k}`).join(" · ")}</p><p class="kecil hi-label">Tindakan utama seterusnya:</p>` : ""}
    ${tindakan}
  </section>`;
}
{
  // Ganti kad Pusat Keputusan dengan kad Hari ini (kandungan lama dikekalkan di dalamnya)
  kadPusatKeputusan = function kadPusatKeputusan__antaramuka() { return kadHariIni(); };
  // Utama: bungkus kad dalam grid supaya komputer lebar memaparkan dua lajur
  const _vu = vUtama;
  vUtama = function vUtama__antaramuka() {
    const h = _vu.apply(this, arguments);
    const i = h.indexOf("</section>");
    if (i < 0) return h;
    const j = i + "</section>".length; // kad Hari ini kekal penuh lebar di atas
    return h.slice(0, j) + `<div class="utama-grid">${h.slice(j)}</div>`;
  };
  // Tindakan besar: paparkan kos, masa, risiko dan kesan sebelum disahkan
  const _lp = lompatParti;
  lompatParti = function lompatParti__antaramuka(id) {
    const r = _lp.apply(this, arguments);
    const m = [...document.querySelectorAll(".modal")].pop();
    m?.querySelector(".modal-i")?.insertAdjacentHTML("beforeend", kotakKesan({
      kos: "Semua jawatan parti gugur",
      masa: S.adun ? "PRK dalam kira-kira 9 minggu" : "Serta-merta",
      risiko: `${S.adun ? "Kerusi dikosongkan; " : ""}dilabel "katak" oleh lawan`,
      kesan: "Pengaruh parti bermula semula pada 10; sokongan semua DM turun",
    }));
    return r;
  };
  if (typeof sahkanReset === "function") sahkanReset = function sahkanReset__antaramuka() {
    sahkanTindakan("Reset permainan?", "Permainan semasa akan dipadam dan anda kembali ke skrin pilihan kawasan. Slot simpanan tidak terjejas.",
      { kos: "Semua kemajuan permainan semasa", masa: "Serta-merta", risiko: "Tidak boleh dibatalkan selepas disahkan" },
      () => { localStorage.removeItem(SIMPAN); S = null; tutupMenu(); TAB = "utama"; render(); toast("🔄 Permainan direset."); }, "Ya, reset");
  };
}
