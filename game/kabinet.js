// ============================================================
// MENTERI & TIMBALAN MENTERI, serta JADUAL GAJI & ELAUN
// Syarat: parti dalam Kerajaan Persekutuan, dan pemain Ahli Parlimen ATAU Senator.
// Exco / MB tidak boleh menjadi Menteri: perlu pilih negeri atau persekutuan.
// ============================================================
function mp() { return !!(S.adun && jenisKerusi() === "parlimen"); }
function kabinet() { return S.kabinet?.jaw || null; }
function gelaranKabinet() {
  const k = S.kabinet; if (!k?.jaw) return null;
  return `${k.jaw === "menteri" ? "Menteri" : "Timbalan Menteri"} ${k.kem.join(" & ")}`;
}
function layakKabinet() { return kerajaanPusatKita() && (mp() || senator()); }
function peluangKabinet(jaw) {
  const ada = (x) => (x ? 1 : 0);
  let p = -20 + S.pengaruh * 0.5 + lvl("rangkaian") * 3 + lvl("ekonomi") * 2 + lvl("pentadbiran") * 2
    + ada(S.presiden) * 40 + ada(S.pjPusat) * 15 + ada(S.lantik?.pusat) * 8 + ada(S.gabKerusi?.pusat?.pemain) * 15 + ada(mp()) * 10 - (100 - S.integ) * 0.2;
  if (jaw === "menteri") p -= 18;
  return clamp(p, 2, 90);
}
function danaKabinet() { const k = S.kabinet; return k?.jaw === "menteri" ? 600000 * k.kem.length : k?.jaw === "tmenteri" ? 250000 : 0; }
function pilihKementerian(n) {
  const kem = []; while (kem.length < n) { const x = pick(KEMENTERIAN); if (!kem.includes(x)) kem.push(x); }
  return kem;
}
// PM (NPC) membuat tawaran. sebab: "Pembentukan kabinet" / "Rombakan kabinet" dsb.
function tawaranKabinet(sebab) {
  if (!layakKabinet()) return false;
  let jaw = null;
  if (Math.random() * 100 < peluangKabinet("menteri")) jaw = "menteri";
  else if (Math.random() * 100 < peluangKabinet("tmenteri")) jaw = "tmenteri";
  if (!jaw) return false;
  // PM boleh menggabungkan kementerian: Menteri kadang-kadang memegang 2 kementerian
  const kem = pilihKementerian(jaw === "menteri" && Math.random() < 0.3 ? 2 : 1);
  const nama = `${jaw === "menteri" ? "Menteri" : "Timbalan Menteri"} ${kem.join(" & ")}`;
  const terima = () => {
    if (S.exco) { log(`Anda melepaskan jawatan ${S.mb ? gelaranKetua() : "Exco"} untuk menjadi ${nama}.`, "penting"); S.exco = null; S.mb = false; S.danaNegeri = 0; }
    S.kabinet = { ...S.kabinet, jaw, kem, dana: 0 }; S.kabinet.dana = danaKabinet();
    S.pengaruh = clamp(S.pengaruh + (jaw === "menteri" ? 10 : 6), 0, 100);
    log(`🏛️ Anda mengangkat sumpah sebagai ${nama}!`, "baik penting"); simpan(); render();
  };
  const html = `<p>${esc(sebab)}: Perdana Menteri menawarkan anda jawatan <b>${esc(nama)}</b>.</p>
    <ul class="kecil"><li>Elaun tambahan ${RM(GAJI_KERAJAAN[jaw])} sebulan</li><li>Dana kementerian ${RM(jaw === "menteri" ? 600000 * kem.length : 250000)} setahun (boleh digunakan sebagai sumber dana)</li>${kem.length > 1 ? "<li>PM menggabungkan dua kementerian di bawah anda</li>" : ""}</ul>
    ${S.exco ? `<p class="merah">⚠️ Anda ${S.mb ? gelaranKetua() : "Exco"}. Exco/MB tidak boleh menjadi Menteri: jika terima, jawatan negeri dilepaskan.</p>` : ""}`;
  modal("🏛️ Tawaran Kabinet", html, [["Terima", terima], ["Tolak", () => { log(`Anda menolak tawaran ${nama}.`); simpan(); }]]);
  return true;
}
function semakKabinet() {
  S.kabinet ??= { jaw: null, kem: [], dana: 0, semak: S.minggu + 52, cuba: false };
  const k = S.kabinet;
  if (k.jaw && !layakKabinet()) {
    log(`🏛️ Anda tidak lagi ${gelaranKabinet()} (${!kerajaanPusatKita() ? "parti bukan lagi Kerajaan Persekutuan" : "bukan lagi Ahli Parlimen atau Senator"}).`, "buruk");
    k.jaw = null; k.kem = []; k.dana = 0;
  }
  if (S.minggu >= k.semak) {
    k.semak = S.minggu + 52; k.cuba = false;
    if (k.jaw) {
      if (S.integ < 40 || S.sprm > 5) {
        log(`🏛️ Rombakan kabinet: anda digugurkan sebagai ${gelaranKabinet()} (isu integriti).`, "buruk");
        k.jaw = null; k.kem = []; k.dana = 0;
      } else if (k.jaw === "tmenteri" && Math.random() * 100 < peluangKabinet("menteri") * 0.7) {
        k.jaw = "menteri"; k.kem = pilihKementerian(1); k.dana = danaKabinet(); S.pengaruh = clamp(S.pengaruh + 6, 0, 100);
        log(`🏛️ Rombakan kabinet: anda dinaikkan sebagai ${gelaranKabinet()}!`, "baik penting");
        modal("🏛️ Rombakan Kabinet", `<p>Anda <b>dinaikkan pangkat</b> sebagai <b>${esc(gelaranKabinet())}</b>.</p>`);
      } else log("🏛️ Rombakan kabinet: anda kekal dalam kabinet.");
    } else tawaranKabinet("Rombakan kabinet");
  }
}
function lobiKabinet() {
  const k = S.kabinet; if (k.jaw || k.cuba || !layakKabinet()) return;
  if (!bayar(8000, "sendiri")) return render();
  k.cuba = true; xp("rangkaian", 12);
  const asal = S.pengaruh; S.pengaruh = clamp(S.pengaruh + 20, 0, 100); // kesan lobi
  const ok = tawaranKabinet("Hasil lobi anda");
  S.pengaruh = asal;
  if (!ok) { log("❌ Lobi untuk jawatan dalam kabinet tidak berjaya.", "buruk"); toast("Lobi tidak berjaya. Cuba lagi selepas rombakan seterusnya."); }
  simpan(); render();
}
function programKementerian() {
  const k = S.kabinet; if (!k?.jaw) return;
  if (sejukLagi("kementerian", 4)) return render();
  const kos = k.jaw === "menteri" ? 100000 : 50000;
  if (k.dana < kos) return toast("Dana kementerian tak cukup.");
  k.dana -= kos; kesanSemua(k.jaw === "menteri" ? 1.5 : 1); S.pengaruh = clamp(S.pengaruh + 1.5, 0, 100);
  xp("pentadbiran", 12); xp("media", 6);
  log(`🏛️ Lawatan kerja ${gelaranKabinet()} dan pengumuman projek di ${S.kerusi.pnama} (${RM(kos)} dana kementerian).`, "baik");
  simpan(); render();
}
function kadKabinet() {
  S.kabinet ??= { jaw: null, kem: [], dana: 0, semak: S.minggu + 52, cuba: false };
  const k = S.kabinet;
  let h = `<section class="kad"><h3>🏛️ Menteri & Timbalan Menteri</h3><p class="kecil">Dilantik Perdana Menteri daripada Ahli Parlimen atau Senator parti Kerajaan Persekutuan. PM menentukan bilangan kementerian dan boleh menggabungkannya. Exco/MB tidak boleh menjadi Menteri. Rombakan kabinet setiap tahun (seterusnya ${tarikh(k.semak).teks}).</p>`;
  if (k.jaw) {
    h += `<p>✅ <b>${esc(gelaranKabinet())}</b> · elaun tambahan ${RM(GAJI_KERAJAAN[k.jaw])}/bln</p><p>Dana kementerian: <b>${RM(k.dana)}</b> (boleh dipilih sebagai sumber dana)</p>
      <button onclick="programKementerian()">🚗 Lawatan kerja & umum projek (${RM(k.jaw === "menteri" ? 100000 : 50000)} dana)</button> <span class="kecil">(sebulan sekali)</span>`;
  } else if (!layakKabinet()) {
    h += `<p class="kecil">Tidak layak: ${!kerajaanPusatKita() ? "parti anda bukan Kerajaan Persekutuan" : "anda perlu menjadi Ahli Parlimen atau Senator"}.</p>`;
  } else {
    h += `<p class="kecil">Peluang: Menteri ~${Math.round(peluangKabinet("menteri"))}% · Timbalan Menteri ~${Math.round(peluangKabinet("tmenteri"))}%</p>`;
    h += k.cuba ? `<p class="kecil">Lobi sudah dibuat sebelum rombakan ini.</p>` : `<button onclick="lobiKabinet()">🙋 Lobi Perdana Menteri (RM8,000)</button>`;
  }
  return h + `</section>`;
}

// ---------- Jadual gaji & elaun semua jawatan ----------
function jadualElaun() {
  const G = GAJI_KERAJAAN, baris = (a, b) => `<div class="baris-s"><span>${a}</span><b>${b}</b></div>`;
  const t = templat();
  let h = `<section class="kad"><details><summary><b>💵 Jadual gaji & elaun semua jawatan (sebulan)</b></summary>
    <p class="kecil">Angka ialah <b>anggaran untuk game</b>, bukan kadar rasmi. Semua elaun dicampur jika memegang beberapa jawatan.</p>
    <h3>Asas</h3>${baris("Gaji asas (semua pemain)", RM(GAJI_ASAS))}
    <h3>Kerajaan & wakil rakyat</h3>
    ${baris("ADUN", RM(G.adun))}${baris("Ahli Parlimen", RM(G.mp))}${baris("Senator", RM(G.senator))}
    ${baris("Exco (tambahan atas ADUN)", "+" + RM(G.exco))}${baris(gelaranKetua() + " (tambahan atas ADUN)", "+" + RM(G.mb))}
    ${baris("Timbalan Menteri (tambahan atas Ahli Parlimen/Senator)", "+" + RM(G.tmenteri))}${baris("Menteri (tambahan atas Ahli Parlimen/Senator)", "+" + RM(G.menteri))}
    ${baris("Ahli Majlis (PBT)", RM(G.majlis))}
    <h3>Parti: Pusat</h3>${Object.values(PUSAT_INDUK).map((j) => baris(j.nama, RM(j.elaun))).join("")}
    ${baris("Ketua / Timbalan / Naib / AJK sayap Pusat", Object.values(PUSAT_SAYAP).map((j) => RM(j.elaun)).join(" / "))}
    ${LANTIKAN.pusat.map((j) => baris(esc(isiNama(j.nama)) + " (lantikan)", RM(j.elaun))).join("")}
    <h3>Parti: Negeri</h3>${LANTIKAN.negeri.map((j) => baris(esc(isiNama(j.nama)) + " (lantikan)", RM(j.elaun))).join("")}
    ${baris("Ketua / Timbalan / Naib / AJK sayap Negeri", Object.values(NEGERI_SAYAP).map((j) => RM(j.elaun)).join(" / "))}
    <h3>Parti: ${esc(t?.unit || "Kawasan")}</h3>
    ${JAWATAN_SAYAP.map((j) => baris(`${j.id === "ketua" ? "Ketua" : j.id === "ajk" ? "AJK" : j.nama({ ketua: "" }).trim()} (badan induk ×1.3)`, `${RM(j.elaun)} (${RM(j.elaun * 1.3)})`)).join("")}
    ${LANTIKAN.kawasan.map((j) => baris(esc(isiNama(j.nama)) + " (lantikan)", RM(j.elaun))).join("")}
    <h3>Gabungan</h3>${baris("Pengerusi gabungan Kawasan / Negeri / Pusat", `${RM(ELAUN_GABUNGAN.kawasan)} / ${RM(ELAUN_GABUNGAN.negeri)} / ${RM(ELAUN_GABUNGAN.pusat)}`)}
    <p class="kecil">Elaun parti dibayar daripada tabung parti dalam dunia sebenar; dalam game ia masuk terus ke duit anda.</p>
  </details></section>`;
  return h;
}
function gajiKerajaan() {
  const G = GAJI_KERAJAAN; let g = 0;
  if (S.adun) g += mp() ? G.mp : G.adun;
  if (S.exco) g += S.mb ? G.mb : G.exco;
  if (senator()) g += G.senator;
  if (kabinet()) g += G[kabinet()];
  if (ahliMajlis()) g += G.majlis;
  return g;
}
