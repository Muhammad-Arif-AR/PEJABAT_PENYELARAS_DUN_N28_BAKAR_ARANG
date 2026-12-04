// ============================================================
// MENTERI & TIMBALAN MENTERI, serta JADUAL GAJI & ELAUN
// Syarat: parti dalam Kerajaan Persekutuan, dan pemain Ahli Parlimen ATAU Senator.
// Exco / MB tidak boleh menjadi Menteri: perlu pilih negeri atau persekutuan.
// ============================================================
function mp() { return !!(S.adun && jenisKerusi() === "parlimen"); }
function kabinet() { return S.kabinet?.jaw || null; }
function gelaranKabinet() {
  const k = S.kabinet; if (!k?.jaw) return null;
  if (k.jaw === "pm") return "Perdana Menteri" + (k.kem.length ? ` & Menteri ${k.kem.join(" & ")}` : "");
  if (k.jaw === "tpm") return "Timbalan Perdana Menteri" + (k.kem.length ? ` & Menteri ${k.kem.join(" & ")}` : "");
  return `${k.jaw === "menteri" ? "Menteri" : "Timbalan Menteri"} ${k.kem.join(" & ")}`;
}
// Gandaan hasil perbahasan belanjawan (maksimum +50%), set semula selepas pilihan raya
function gandaPeruntukan() { return 1 + (S.tambahPeruntukan || 0); }
// Wakil kerajaan: baki dibawa ke hadapan. Wakil pembangkang: peruntukan khas pembangkang, hangus jika tidak habis dalam setahun.
function pembangkang() { return !!S.adun && !kerajaanNegeri(); }
function peruntukanWakil() {
  if (!S.adun) return 0;
  const asas = kerajaanNegeri() ? (mp() ? PERUNTUKAN.mp : PERUNTUKAN.adun) : (mp() ? PERUNTUKAN.mpPembangkang : PERUNTUKAN.adunPembangkang);
  return Math.round(asas * gandaPeruntukan() * (!mp() && kerajaanNegeri() ? gandaAdunNegeri() : 1)); // Belanjawan Negeri menentukan peruntukan ADUN kerajaan
}
function danaPortfolio() { return S.exco ? Math.round((S.mb ? PERUNTUKAN.mb : PERUNTUKAN.exco) * gandaPeruntukan() * gandaAdunNegeri()) : 0; }
function danaKhas() { const j = S.kabinet?.jaw; return j === "pm" || j === "tpm" ? Math.round(PERUNTUKAN[j] * gandaPeruntukan()) : 0; }
// Peruntukan tahunan: baki dibawa ke hadapan
function peruntukanTahunan() {
  const b = [];
  const w = peruntukanWakil();
  if (w && pembangkang()) {
    if (S.peruntukan > 0) log(`🔥 Baki peruntukan khas pembangkang ${RM(S.peruntukan)} hangus kerana tidak digunakan dalam tahun lepas.`, "buruk");
    S.peruntukan = w; b.push(`peruntukan khas pembangkang ${RM(w)}`);
  } else if (w) { S.peruntukan += w; b.push(`${wakil()} ${RM(w)}`); }
  const d = danaPortfolio(); if (d) { S.danaNegeri += d + (S.tambahanDana || 0); b.push(`portfolio ${RM(d + (S.tambahanDana || 0))}`); }
  S.tambahanDana = 0;
  if (ahliMajlis()) { const m = Math.round(PERUNTUKAN.majlis * gandaPeruntukan()); S.majlis.dana = (S.majlis.dana || 0) + m; b.push(`Ahli Majlis ${RM(m)}`); }
  if (kabinet()) {
    const k = danaKabinet(), kh = danaKhas();
    S.kabinet.dana += k; if (k) b.push(`kementerian ${RM(k)}`);
    if (kh) { S.kabinet.khas = (S.kabinet.khas || 0) + kh; b.push(`peruntukan khas ${RM(kh)}`); }
  }
  if (b.length) log(`💰 Peruntukan tahunan diterima: ${b.join(", ")}. ${pembangkang() ? "Peruntukan pembangkang tidak dibawa ke hadapan." : "Baki tahun lepas dibawa ke hadapan."}`, "baik");
}
function layakKabinet() { return kerajaanPusatKita() && (mp() || senator()); }
function peluangKabinet(jaw) {
  const ada = (x) => (x ? 1 : 0);
  let p = -20 + S.pengaruh * 0.5 + lvl("rangkaian") * 3 + lvl("ekonomi") * 2 + lvl("pentadbiran") * 2
    + ada(S.presiden) * 40 + ada(S.pjPusat) * 15 + ada(S.lantik?.pusat) * 8 + ada(S.gabKerusi?.pusat?.pemain) * 15 + ada(mp()) * 10 - (100 - S.integ) * 0.2;
  if (jaw === "menteri") p -= 18;
  return clamp(p, 2, 90);
}
function danaKabinet() {
  const k = S.kabinet; if (!k?.jaw) return 0;
  const asas = k.jaw === "tmenteri" ? PERUNTUKAN.tmenteri : k.kem.length ? PERUNTUKAN.menteri : 0;
  return Math.round(asas * gandaPeruntukan());
}
// PM perlu sokongan majoriti (majoriti.js). TPM pula dilantik terus oleh Perdana Menteri:
// tidak semestinya Presiden, tetapi pemimpin kanan dan berpengaruh lebih berpeluang.
function peluangTPM() {
  if (!mp() || !kerajaanPusatKita() || kabinet() === "pm" || kabinet() === "tpm") return 0;
  const ada = (x) => (x ? 1 : 0);
  const kanan = ada(S.presiden) * 25 + ada(S.pjPusat && S.pjPusat.sayap === "induk" && ["ketua", "timbalan"].includes(S.pjPusat.jaw)) * 15 + ada(S.gabKerusi?.pusat?.pemain) * 15;
  return clamp(-15 + S.pengaruh * 0.3 + lvl("rangkaian") * 2 + lvl("pentadbiran") * 2 + kanan + ada(kabinet() === "menteri") * 10 - (100 - S.integ) * 0.2, 2, 70);
}
// Kewangan memerlukan kemahiran Ekonomi; "Kewangan II" hanya untuk Menteri; satu orang tidak memegang kedua-duanya
function pilihKementerian(n, jaw = "menteri") {
  const kem = [];
  for (let i = 0; kem.length < n && i < 200; i++) {
    const x = pick(KEMENTERIAN);
    if (kem.includes(x) || (x.startsWith("Kewangan") && kem.some((k) => k.startsWith("Kewangan")))) continue;
    if (x === "Kewangan II" && jaw === "tmenteri") continue;
    if (x.startsWith("Kewangan") && jaw !== "tmenteri" && lvl("ekonomi") < 4 && Math.random() < 0.8) continue;
    kem.push(x);
  }
  return kem;
}
// PM (NPC) membuat tawaran. sebab: "Pembentukan kabinet" / "Rombakan kabinet" dsb.
function tawaranKabinet(sebab) {
  if (!layakKabinet()) return false;
  if (kabinet() === "pm" || kabinet() === "tpm") return false;
  let jaw = null;
  if (Math.random() * 100 < peluangTPM()) jaw = "tpm";
  else if (Math.random() * 100 < peluangKabinet("menteri")) jaw = "menteri";
  else if (Math.random() * 100 < peluangKabinet("tmenteri")) jaw = "tmenteri";
  if (!jaw) return false;
  // PM boleh menggabungkan kementerian: Menteri kadang-kadang memegang 2 kementerian
  const kem = jaw === "pm" ? (Math.random() < 0.5 ? ["Kewangan"] : []) : pilihKementerian(jaw === "menteri" && Math.random() < 0.3 ? 2 : 1, jaw);
  const nama = jaw === "pm" ? "Perdana Menteri" + (kem.length ? " & Menteri " + kem[0] : "") : jaw === "tpm" ? `Timbalan Perdana Menteri & Menteri ${kem[0]}`
    : `${jaw === "menteri" ? "Menteri" : "Timbalan Menteri"} ${kem.join(" & ")}`;
  const terima = () => {
    if (S.exco) { log(`Anda melepaskan jawatan ${S.mb ? gelaranKetua() : "Exco"} untuk menjadi ${nama}.`, "penting"); S.exco = null; S.mb = false; S.danaNegeri = 0; }
    S.kabinet = { ...S.kabinet, jaw, kem, dana: 0, khas: 0 }; S.kabinet.dana = danaKabinet(); S.kabinet.khas = danaKhas();
    S.pengaruh = clamp(S.pengaruh + ({ pm: 20, tpm: 14, menteri: 10, tmenteri: 6 })[jaw], 0, 100);
    log(`🏛️ Anda mengangkat sumpah sebagai ${nama}!`, "baik penting"); simpan(); render();
  };
  const danaK = jaw === "tmenteri" ? PERUNTUKAN.tmenteri : kem.length ? PERUNTUKAN.menteri : 0;
  const html = `<p>${esc(sebab)}: ${jaw === "pm" ? "Yang di-Pertuan Agong berpuas hati anda mendapat sokongan majoriti Dewan Rakyat dan melantik anda sebagai" : "Perdana Menteri menawarkan anda jawatan"} <b>${esc(nama)}</b>.</p>
    <ul class="kecil"><li>Elaun tambahan ${RM(MGG(GAJI_KERAJAAN[jaw]))} seminggu</li>${danaK ? `<li>Dana kementerian ${RM(danaK)} setahun</li>` : ""}${jaw === "pm" || jaw === "tpm" ? `<li>Peruntukan khas ${RM(PERUNTUKAN[jaw])} setahun</li>` : ""}<li>Dana boleh digunakan untuk semua perbelanjaan; baki dibawa ke tahun depan tetapi hangus semasa PRU</li>${kem.length > 1 ? "<li>PM menggabungkan dua kementerian di bawah anda</li>" : ""}</ul>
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
      if (k.jaw === "pm") log("🏛️ Sebagai Perdana Menteri, anda merombak kabinet anda.");
      else if (S.integ < 40 || S.sprm > 5) {
        log(`🏛️ Rombakan kabinet: anda digugurkan sebagai ${gelaranKabinet()} (isu integriti).`, "buruk");
        k.jaw = null; k.kem = []; k.dana = 0;
      } else if (k.jaw === "menteri" && Math.random() * 100 < peluangTPM() * 0.5) {
        k.kem = k.kem.slice(0, 1); k.jaw = "tpm"; k.dana = danaKabinet(); k.khas = danaKhas(); S.pengaruh = clamp(S.pengaruh + 8, 0, 100);
        log(`🏛️ Rombakan kabinet: Perdana Menteri melantik anda sebagai ${gelaranKabinet()}!`, "baik penting");
        modal("🏛️ Rombakan Kabinet", `<p>Perdana Menteri melantik anda sebagai <b>${esc(gelaranKabinet())}</b>, dengan peruntukan khas ${RM(PERUNTUKAN.tpm)} setahun.</p>`);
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
  const kos = k.jaw === "tmenteri" ? 50000 : 100000;
  if (k.dana < kos) return toast("Dana kementerian tak cukup.");
  k.dana -= kos; kesanSemua(k.jaw === "tmenteri" ? 1 : 1.5); S.pengaruh = clamp(S.pengaruh + 1.5, 0, 100);
  xp("pentadbiran", 12); xp("media", 6);
  log(`🏛️ Lawatan kerja ${gelaranKabinet()} dan pengumuman projek di ${S.kerusi.pnama} (${RM(kos)} dana kementerian).`, "baik");
  simpan(); render();
}
function kadKabinet() {
  S.kabinet ??= { jaw: null, kem: [], dana: 0, semak: S.minggu + 52, cuba: false };
  const k = S.kabinet;
  let h = `<section class="kad"><h3>🏛️ Kabinet: PM, TPM, Menteri & Timbalan Menteri</h3><p class="kecil">Perdana Menteri ialah Ahli Parlimen yang mendapat <b>sokongan majoriti</b> (tidak semestinya Presiden parti terkuat; lihat kad Sokongan Majoriti). <b>TPM dilantik terus oleh Perdana Menteri</b>: pemimpin kanan dan berpengaruh lebih berpeluang. Menteri dan Timbalan Menteri dilantik Perdana Menteri daripada Ahli Parlimen atau Senator parti Kerajaan Persekutuan. PM menentukan bilangan kementerian dan boleh menggabungkannya. Exco/MB tidak boleh menjadi Menteri. Rombakan kabinet setiap tahun (seterusnya ${tarikh(k.semak).teks}).</p>`;
  if (k.jaw) {
    h += `<p>✅ <b>${esc(gelaranKabinet())}</b> · elaun tambahan ${RM(MGG(GAJI_KERAJAAN[k.jaw]))}/mgg</p><p>Dana kementerian: <b>${RM(k.dana)}</b>${k.khas ? ` · Peruntukan khas: <b>${RM(k.khas)}</b>` : ""}</p><p class="kecil">Boleh digunakan untuk semua perbelanjaan (pilih dalam senarai sumber dana). Baki dibawa ke tahun depan, hangus semasa PRU.</p>
      ${k.dana >= (k.jaw === "tmenteri" ? 50000 : 100000) ? `<button onclick="programKementerian()">🚗 Lawatan kerja & umum projek (${RM(k.jaw === "tmenteri" ? 50000 : 100000)} dana)</button> <span class="kecil">(sebulan sekali)</span>` : ""}`;
  } else if (!layakKabinet()) {
    h += `<p class="kecil">Tidak layak: ${!kerajaanPusatKita() ? "parti anda bukan Kerajaan Persekutuan" : "anda perlu menjadi Ahli Parlimen atau Senator"}.</p>`;
  } else {
    h += `<p class="kecil">Peluang tawaran: ${peluangTPM() ? `TPM ~${Math.round(peluangTPM())}% · ` : ""}Menteri ~${Math.round(peluangKabinet("menteri"))}% · Timbalan Menteri ~${Math.round(peluangKabinet("tmenteri"))}%</p>`;
    h += k.cuba ? `<p class="kecil">Lobi sudah dibuat sebelum rombakan ini.</p>` : `<button onclick="lobiKabinet()">🙋 Lobi Perdana Menteri (RM8,000)</button>`;
  }
  return h + `</section>`;
}

// ---------- Jadual gaji & elaun semua jawatan ----------
function jadualElaun() {
  const RMW = (v) => RM(MGG(v)), G = GAJI_KERAJAAN, baris = (a, b) => `<div class="baris-s"><span>${a}</span><b>${b}</b></div>`;
  const t = templat();
  let h = `<section class="kad"><details><summary><b>💵 Jadual gaji & elaun semua jawatan (seminggu)</b></summary>
    <p class="kecil">Angka ialah <b>anggaran untuk game</b>, bukan kadar rasmi. Gaji & elaun <b>dibayar setiap minggu</b> (kadar bulanan × 12 ÷ 52). Semua elaun dicampur jika memegang beberapa jawatan.</p>
    <h3>Asas</h3>${baris("Gaji asas (semua pemain)", RMW(GAJI_ASAS))}
    <h3>Kerajaan & wakil rakyat</h3>
    ${baris("ADUN", RMW(G.adun))}${baris("Ahli Parlimen", RMW(G.mp))}${baris("Senator", RMW(G.senator))}
    ${baris("Exco (tambahan atas ADUN)", "+" + RMW(G.exco))}${baris(gelaranKetua() + " (tambahan atas ADUN)", "+" + RMW(G.mb))}
    ${baris("Timbalan Menteri (tambahan atas Ahli Parlimen/Senator)", "+" + RMW(G.tmenteri))}${baris("Menteri (tambahan atas Ahli Parlimen/Senator)", "+" + RMW(G.menteri))}
    ${baris("Timbalan Perdana Menteri (tambahan atas Ahli Parlimen)", "+" + RMW(G.tpm))}${baris("Perdana Menteri (tambahan atas Ahli Parlimen)", "+" + RMW(G.pm))}
    ${baris("Ahli Majlis (PBT)", RMW(G.majlis))}
    ${baris("Pengerusi / Pengarah Urusan / CEO GLC", RMW(JAWATAN_GLC.pengerusi.elaun))}${baris("Ahli Lembaga Pengarah GLC (setiap lembaga)", RMW(JAWATAN_GLC.alp.elaun))}
    <h3>Peruntukan & dana tahunan</h3><p class="kecil">Baki dibawa ke tahun depan; hangus semasa pilihan raya. Boleh ditambah melalui perbahasan belanjawan.</p>
    ${baris("Peruntukan ADUN kerajaan", RM(PERUNTUKAN.adun))}${baris("Peruntukan Ahli Parlimen kerajaan", RM(PERUNTUKAN.mp))}
    ${baris("Dana Exco", RM(PERUNTUKAN.exco))}${baris("Dana " + gelaranKetua(), RM(PERUNTUKAN.mb))}
    ${baris("Dana kementerian: Timbalan Menteri", RM(PERUNTUKAN.tmenteri))}${baris("Dana kementerian: Menteri (setiap kementerian)", RM(PERUNTUKAN.menteri))}
    ${baris("Peruntukan khas ADUN pembangkang (hangus jika tak habis)", RM(PERUNTUKAN.adunPembangkang))}${baris("Peruntukan khas Ahli Parlimen pembangkang (hangus jika tak habis)", RM(PERUNTUKAN.mpPembangkang))}
    ${baris("Peruntukan Ahli Majlis", RM(PERUNTUKAN.majlis))}${baris("Peruntukan khas Pengerusi / Pengarah Urusan / CEO GLC (tidak hangus)", RM(JAWATAN_GLC.pengerusi.peruntukan))}${baris("Peruntukan khas ALP GLC, setiap lembaga (tidak hangus)", RM(JAWATAN_GLC.alp.peruntukan))}${baris("Peruntukan khas TPM", RM(PERUNTUKAN.tpm))}${baris("Peruntukan khas PM", RM(PERUNTUKAN.pm))}
    <h3>Parti: Pusat</h3>${Object.values(PUSAT_INDUK).map((j) => baris(j.nama, RMW(j.elaun))).join("")}
    ${baris("Ketua / Timbalan / Naib / AJK sayap Pusat", Object.values(PUSAT_SAYAP).map((j) => RMW(j.elaun)).join(" / "))}
    ${LANTIKAN.pusat.map((j) => baris(esc(isiNama(j.nama)) + " (lantikan)", RMW(j.elaun))).join("")}
    <h3>Parti: Negeri</h3>${LANTIKAN.negeri.map((j) => baris(esc(isiNama(j.nama)) + " (lantikan)", RMW(j.elaun))).join("")}
    ${baris("Ketua / Timbalan / Naib / AJK sayap Negeri", Object.values(NEGERI_SAYAP).map((j) => RMW(j.elaun)).join(" / "))}
    <h3>Parti: ${esc(t?.unit || "Kawasan")}</h3>
    ${JAWATAN_SAYAP.map((j) => baris(`${j.id === "ketua" ? "Ketua" : j.id === "ajk" ? "AJK" : j.nama({ ketua: "" }).trim()} (sayap / badan induk ×${GANDA_INDUK})`, `${RMW(j.elaun)} / ${RMW(j.elaun * GANDA_INDUK)}`)).join("")}
    ${LANTIKAN.kawasan.map((j) => baris(esc(isiNama(j.nama)) + " (lantikan)", RMW(j.elaun))).join("")}
    <h3>Gabungan</h3>${baris("Pengerusi gabungan Kawasan / Negeri / Pusat", `${RMW(ELAUN_GABUNGAN.kawasan)} / ${RMW(ELAUN_GABUNGAN.negeri)} / ${RMW(ELAUN_GABUNGAN.pusat)}`)}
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

// ---------- Perbahasan belanjawan: tuntut tambahan peruntukan ----------
function bolehBahasBelanjawan() { const t = tarikh(); return (S.adun || senator()) && [10, 11].includes(t.bulan) && S.bahasTahun !== t.tahun; }
function peluangBahas() {
  if (S.mb || kabinet() === "pm") return 100; // MB/PM menyediakan belanjawan sendiri
  return clamp(35 + lvl("pidato") * 4 + lvl("ekonomi") * 3 + S.pengaruh * 0.2 + (kerajaanNegeri() || kabinet() ? 15 : 0), 5, 95);
}
function bahasBelanjawan() {
  if (!bolehBahasBelanjawan()) return;
  const t = tarikh(); S.bahasTahun = t.tahun; xp("pidato", 10); xp("ekonomi", 12);
  const dewan = mp() || senator() || kabinet() ? "Parlimen" : "DUN " + S.kerusi.nnama;
  if (Math.random() * 100 < peluangBahas()) {
    S.tambahPeruntukan = Math.min(0.5, (S.tambahPeruntukan || 0) + 0.1);
    log(`📊 Perbahasan Belanjawan ${t.tahun + 1} di ${dewan}: tuntutan anda diterima. Peruntukan dan dana anda naik ${Math.round(S.tambahPeruntukan * 100)}% mulai tahun depan.`, "baik");
    modal("📊 Perbahasan Belanjawan", `<p>Tuntutan anda dalam perbahasan Belanjawan ${t.tahun + 1} di ${esc(dewan)} <b>diterima</b>.</p><p>Semua peruntukan dan dana anda akan naik <b>${Math.round(S.tambahPeruntukan * 100)}%</b> mulai tahun depan (maksimum 50%, set semula selepas pilihan raya).</p>`);
  } else {
    log(`📊 Tuntutan tambahan peruntukan dalam perbahasan Belanjawan ${t.tahun + 1} tidak diterima.`, "buruk");
    modal("📊 Perbahasan Belanjawan", `<p>Ucapan anda mendapat perhatian, tetapi tuntutan tambahan peruntukan <b>tidak diterima</b> dalam Belanjawan ${t.tahun + 1}.</p>`);
  }
  simpan(); render();
}
function kadPeruntukan() {
  const ada = S.adun || S.danaNegeri || S.kabinet?.dana || S.kabinet?.khas || ahliMajlis();
  let h = `<section class="kad"><h3>💰 Peruntukan & Dana</h3>`;
  if (S.adun) h += `<div class="baris-s"><span>${pembangkang() ? `Peruntukan khas ${wakil()} pembangkang` : `Peruntukan ${wakil()}`}</span><b>${RM(S.peruntukan)}</b></div>` + (pembangkang() ? `<p class="kecil">🔥 Peruntukan khas pembangkang ${RM(peruntukanWakil())} setahun <b>hangus</b> jika tidak habis digunakan sebelum tahun baru (tidak dibawa ke hadapan).</p>` : "");
  if (S.exco) h += `<div class="baris-s"><span>Dana ${S.mb ? gelaranKetua() : "Exco"}</span><b>${RM(S.danaNegeri)}</b></div>`;
  if (ahliMajlis()) h += `<div class="baris-s"><span>Peruntukan Ahli Majlis</span><b>${RM(S.majlis.dana || 0)}</b></div>`;
  if (kabinet()) h += `<div class="baris-s"><span>Dana kementerian</span><b>${RM(S.kabinet.dana)}</b></div>` + (S.kabinet.khas ? `<div class="baris-s"><span>Peruntukan khas ${kabinet() === "pm" ? "PM" : "TPM"}</span><b>${RM(S.kabinet.khas)}</b></div>` : "");
  if (!ada) h += `<p class="kecil">Tiada peruntukan kerajaan. Bukan wakil rakyat: guna duit sendiri atau dana parti.</p>`;
  h += `<p class="kecil">Semua boleh digunakan untuk apa-apa perbelanjaan (pilih dalam senarai sumber dana). Baki dibawa ke tahun depan, tetapi <b>hangus</b> semasa pilihan raya. Tambahan hasil perbahasan belanjawan: <b>+${Math.round((S.tambahPeruntukan || 0) * 100)}%</b>.</p>`;
  if (S.adun || senator()) {
    if (bolehBahasBelanjawan()) h += `<button onclick="bahasBelanjawan()">📊 Bahas Belanjawan: tuntut tambahan peruntukan · ~${Math.round(peluangBahas())}%</button>`;
    else h += `<p class="kecil">Perbahasan belanjawan dibuka pada Oktober–November setiap tahun${S.bahasTahun === tarikh().tahun ? " (tahun ini sudah dibuat)" : ""}.</p>`;
  }
  return h + `</section>`;
}
