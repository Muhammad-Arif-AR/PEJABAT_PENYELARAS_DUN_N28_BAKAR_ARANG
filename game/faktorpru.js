// ============================================================
// LOG FAKTOR KEPUTUSAN PILIHAN RAYA (P1.3)
// Selepas malam pengiraan undi, peratus undi pemain di kerusinya dipecahkan kepada faktor
// yang sama digunakan oleh pengiraan (hariMengundi), ditimbang ikut bilangan pengundi setiap DM:
//   kekuatan parti di kerusi, komposisi kaum DM, kerja anda di kawasan (bonus DM), jentera,
//   tular, kemahiran strategi & data, integriti rendah, calon NPC, dan faktor hari mengundi (baki rawak).
// Faktor penentu ialah faktor terbesar yang, jika dibuang, akan menterbalikkan keputusan.
// State: S.faktorPRU = [{ w, kerusi, menang, kita, lawan, majoriti, faktor: [[nama, mata]], penentu }] (10 terakhir)
// ============================================================
function kiraFaktorPRU(hasil, tk, tl) {
  const g = gab(), jum = hasil.reduce((a, h) => a + h.kita + h.lawan + h.lain, 0) || 1;
  const F = { parti: 0, kaum: 0, kerja: 0, jentera: 0, tular: 0, kemahiran: 0, integ: 0, npc: 0 };
  hasil.forEach((h) => {
    const i = DM.indexOf(h.d), undi = h.kita + h.lawan + h.lain, wt = undi / jum;
    if (i < 0) return;
    const kp = sokKerusi(g), bs = base(DM[i]), sk = sok(i);
    F.parti += kp * wt; F.kaum += (bs - kp) * wt; F.kerja += (sk - bs) * wt;
    F.jentera += S.jentera * 0.35 * wt; F.tular += S.viral * 0.05 * wt;
    if (S.calon) { F.kemahiran += (lvl("strategi") * 0.2 + lvl("data") * 0.12) * wt; F.integ += (S.integ < 35 ? -3 : 0) * wt; }
    else F.npc += -2 * wt;
  });
  const kita = (tk / jum) * 100, lawan = (tl / jum) * 100;
  const dijelas = Object.values(F).reduce((a, b) => a + b, 0), rawak = kita - dijelas;
  const NAMA = { parti: "Kekuatan parti di kerusi (sentimen nasional dan negeri)", kaum: "Komposisi kaum pengundi DM", kerja: "Kerja anda di kawasan (aktiviti, aduan, bantuan)",
    jentera: "Jentera kempen", tular: "Tular di media sosial", kemahiran: "Kemahiran strategi dan data", integ: "Integriti rendah", npc: "Calon parti kurang dikenali (anda tidak bertanding)" };
  const faktor = Object.entries(F).filter(([, v]) => Math.abs(v) >= 0.05).map(([k, v]) => [NAMA[k], +v.toFixed(2)]);
  if (Math.abs(rawak) >= 0.05) faktor.push(["Faktor hari mengundi (keluar mengundi dan undi saat akhir)", +rawak.toFixed(2)]);
  faktor.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  // Faktor penentu: beza peratus antara calon ialah (kita - lawan); faktor x membalikkan keputusan jika 2|x| > beza
  const beza = kita - lawan, menang = tk > tl;
  const penentu = faktor.filter(([n]) => !n.startsWith("Kekuatan parti") && !n.startsWith("Komposisi kaum")).find(([, v]) => (menang ? v > 0 : v < 0) && 2 * Math.abs(v) > Math.abs(beza));
  return { w: S.minggu, kerusi: kerusiLabel(), menang, calon: !!S.calon, kita: +kita.toFixed(1), lawan: +lawan.toFixed(1), majoriti: Math.abs(tk - tl), faktor, penentu: penentu ? penentu[0] : null };
}
function htmlFaktorPRU(r) {
  const tanda = (v) => `<b class="${v >= 0 ? "hijau" : "merah"}">${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}</b>`;
  return `<h3>📊 Faktor keputusan: ${esc(r.kerusi)}</h3>
    <p class="kecil">Peratus undi ${r.calon ? "anda" : "calon parti anda"} <b>${r.kita}%</b> berbanding lawan <b>${r.lawan}%</b> (majoriti ${r.majoriti.toLocaleString()} undi). Angka ialah sumbangan setiap faktor kepada peratus undi, dalam mata peratus.</p>
    ${r.faktor.map(([n, v]) => `<div class="baris-s"><span>${esc(n)}</span>${tanda(v)}</div>`).join("")}
    <p class="kecil">${r.penentu ? `<b>Faktor penentu:</b> ${esc(r.penentu)}. Tanpa faktor ini, keputusan akan terbalik.` : r.menang ? "Tiada satu faktor yang menentukan sendiri kemenangan ini; ia hasil gabungan semua faktor." : "Tiada satu faktor yang menyebabkan kekalahan ini sendiri; jurang terlalu besar untuk ditutup oleh satu faktor."}</p>`;
}
function bukaFaktorPRU(n = 0) {
  const L = S.faktorPRU || [];
  if (!L.length) return modal("📊 Faktor keputusan pilihan raya", `<p class="kecil">Belum ada pilihan raya yang direkod. Faktor keputusan dipaparkan selepas malam pengiraan undi.</p>`);
  const r = L[n] || L[0];
  modal("📊 Faktor keputusan pilihan raya", `<p class="kecil">${tarikh(r.w).teks} · ${r.menang ? "Menang" : "Kalah"}</p>${htmlFaktorPRU(r)}${L.length > 1 ? `<div class="baris">${L.map((x, i) => `<button class="${i === n ? "" : "kedua"} kecil" onclick="this.closest('.modal').remove();bukaFaktorPRU(${i})">${tarikh(x.w).tahun}${x.menang ? " ✅" : " ❌"}</button>`).join("")}</div>` : ""}`);
}
{
  const _sp = selesaiPRN;
  selesaiPRN = function selesaiPRN__faktorpru(hasil, tk, tl, lawanNama, adaCalon) {
    let r = null;
    try { if (adaCalon) { r = kiraFaktorPRU(hasil, tk, tl); (S.faktorPRU ??= []).unshift(r); S.faktorPRU = S.faktorPRU.slice(0, 10); } } catch (e) { console.error(e); }
    const sebelum = new Set(document.querySelectorAll(".modal"));
    const hasilAsal = _sp.apply(this, arguments);
    if (r) {
      // Modal keputusan dibuka sedikit kemudian; tambah ringkasan faktor sebaik sahaja ia muncul
      let cuba = 0;
      const tambah = () => {
        const m = [...document.querySelectorAll(".modal")].find((x) => !sebelum.has(x) && /^Keputusan/.test(x.querySelector("h2")?.innerText || ""));
        const box = m?.querySelector(".modal-i");
        if (box) { if (!box.querySelector(".faktor-pru")) box.insertAdjacentHTML("beforeend", `<div class="faktor-pru">${htmlFaktorPRU(r)}</div>`); }
        else if (cuba++ < 20) setTimeout(tambah, 150);
      };
      tambah();
      log(`📊 Faktor keputusan ${r.kerusi}: ${r.faktor.slice(0, 3).map(([n, v]) => `${n} ${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`).join("; ")}.${r.penentu ? ` Faktor penentu: ${r.penentu}.` : ""}`, "penting");
    }
    return hasilAsal;
  };
  // Pautan daripada panel "Kenapa berubah?"
  const _bk = bukaKenapa;
  bukaKenapa = function bukaKenapa__faktorpru() {
    const r = _bk.apply(this, arguments);
    if (S.faktorPRU?.length) { const m = [...document.querySelectorAll(".modal")].pop(), box = m?.querySelector(".modal-i") || m; box?.insertAdjacentHTML("beforeend", `<div class="baris"><button class="kedua" onclick="this.closest('.modal').remove();bukaFaktorPRU(0)">📊 Faktor keputusan pilihan raya</button></div>`); }
    return r;
  };
}
