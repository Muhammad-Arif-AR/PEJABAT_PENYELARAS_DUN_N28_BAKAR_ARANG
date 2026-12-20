// ============================================================
// FASA 10 (perkara 49–51)
// 49. Dewan interaktif: usul persendirian, walk-out, bahas keras (boleh dibuang Speaker), disiplin langgar whip.
// 50. Istana: hubungan dengan Sultan/Raja/TYT negeri; menghadap, majlis keputeraan, titah & teguran;
//     perkenan bubar DUN/Parlimen boleh ditangguh jika hubungan dingin.
// 51. Rangkaian kenalan tokoh rekaan (usahawan, ketua kampung, imam, NGO, wartawan, pegawai daerah):
//     hubungan merosot jika diabai; boleh minta bantuan derma, sokongan, maklumat, liputan media.
// State: S.whipLanggar, S.dibuangW, S.istana{hub,cd}, S.kenalan[]
// ============================================================

// ---------- 49: Dewan interaktif ----------
const TOPIK_USUL = ["Kos sara hidup & harga barang", "Banjir dan tebatan", "Hak pengundi Undi 18", "Ketelusan perolehan kerajaan", "Kebajikan warga emas", "Peluang kerja belia", "Pemuliharaan alam sekitar"];
function usulPersendirian(id) {
  if (S.dibuangW > S.minggu) return toast("Anda sedang digantung daripada dewan.");
  if (sejukLagi("usul_" + id, 13)) return;
  const topik = pick(TOPIK_USUL), gov = juris(id)?.kerajaan || [], kerajaan = gov.includes(gab());
  const terima = Math.random() * 100 < 35 + lvl("rundingan") * 3 + lvl("undang") * 2 + (kerajaan ? 20 : 0);
  if (terima) {
    tambahPengaruh(1); _vir(1.5); kesanSemua(0.15); xp("debat", 8); xp("undang", 5);
    rekodDewan({ lv: id, b: id === "pusat" ? "dr" : "dun", t: `Usul persendirian anda: ${topik}`, h: "Diterima Speaker & dibahas", k: "", p: 0, saya: 1 });
    log(`📝 Usul persendirian anda mengenai "${topik}" diterima dan dibahaskan.`, "baik");
  } else {
    _vir(0.5); xp("undang", 3);
    rekodDewan({ lv: id, b: id === "pusat" ? "dr" : "dun", t: `Usul persendirian anda: ${topik}`, h: "Ditolak / tidak sempat dibahas", k: "", p: 0, saya: 1 });
    log(`📝 Usul persendirian anda mengenai "${topik}" tidak diterima Speaker.`);
  }
  simpan(); render();
}
function walkOut(id) {
  if (S.dibuangW > S.minggu) return toast("Anda sedang digantung daripada dewan.");
  if (sejukLagi("walkout_" + id, 8)) return;
  _vir(2); tambahPengaruh(0.5); kesanSemua(Math.random() < 0.6 ? 0.1 : -0.1);
  rekodDewan({ lv: id, b: id === "pusat" ? "dr" : "dun", t: "Anda mengetuai walk-out pembangkang", h: "Membantah keputusan kerajaan", k: "", p: 0, saya: 1 });
  log("🚶 Anda mengetuai walk-out pembangkang sebagai tanda protes.", "penting");
  if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "isu", pemain: true, tajuk: `Pembangkang diketuai ${namaPenuh()} keluar dewan sebagai protes` });
  simpan(); render();
}
function bahasKeras(id) {
  if (S.dibuangW > S.minggu) return toast("Anda sedang digantung daripada dewan.");
  if (sejukLagi("keras_" + id, 4)) return;
  const mutu = clamp(35 + lvl("debat") * 6 + lvl("pidato") * 3 + rint(-20, 20), 5, 100);
  _vir(mutu / 35); tambahPengaruh(0.4); xp("debat", 8);
  if (Math.random() < 0.3 - lvl("protokol") * 0.015) {
    S.dibuangW = S.minggu + 2; _vir(1); _int(-0.5);
    log("🔨 Speaker mengarahkan anda keluar dewan kerana enggan menarik balik kenyataan (digantung 2 minggu).", "buruk penting");
    if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "isu", pemain: true, tajuk: `${namaPenuh()} diarah keluar dewan oleh Speaker` });
  } else log(`🔥 Ucapan keras anda di dewan ${mutu >= 60 ? "tular dan mendapat perhatian" : "menimbulkan kekecohan kecil"}.`);
  simpan(); render();
}

// ---------- 50: Istana ----------
function istana() { return (S.istana ??= { hub: 50 }); }
const rajaNegeri = () => (typeof PENGURNIA !== "undefined" ? PENGURNIA[S.kerusi.nid] || PENGURNIA.persekutuan : { nama: "Istana", bulan: 6 });
const labelIstana = (h) => (h >= 75 ? "Sangat rapat" : h >= 55 ? "Baik" : h >= 35 ? "Biasa" : "Dingin");
function menghadap() {
  if (!(S.adun || S.exco?.length || S.mb || kabinet?.())) return toast("Hanya wakil rakyat boleh memohon menghadap.");
  if (sejukLagi("menghadap", 13)) return;
  const I = istana(), v = 4 + lvl("protokol") * 0.8 + (S.integ - 50) * 0.05;
  I.hub = clamp(I.hub + v, 0, 100); xp("protokol", 6); tambahPengaruh(0.3);
  log(`👑 Anda menghadap ${rajaNegeri().nama}. ${v > 4 ? "Baginda berkenan dengan laporan anda." : "Pertemuan berlangsung secara rasmi."}`, "baik"); simpan(); render();
}
function majlisIstana() {
  if (tarikh().bulan !== rajaNegeri().bulan) return toast("Majlis keputeraan hanya pada bulan sambutan.");
  if (sejukLagi("majlisIstana", 26)) return;
  if (!bayar(3000, "sendiri")) return render();
  istana().hub = clamp(istana().hub + 6, 0, 100); xp("protokol", 5);
  log(`🎉 Anda menghadiri majlis sambutan hari keputeraan ${rajaNegeri().nama}.`, "baik"); simpan(); render();
}
function istanaMingguan() {
  const I = istana();
  I.hub = clamp(I.hub + (50 - I.hub) * 0.003, 0, 100);
  if ((S.integ < 35 || (S.sprm || 0) > 40) && Math.random() < 0.01) {
    I.hub = clamp(I.hub - 8, 0, 100);
    log(`📜 ${rajaNegeri().nama} menitahkan teguran agar pemimpin menjaga integriti; nama anda disebut media.`, "buruk penting");
    if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `Titah ${rajaNegeri().nama}: pemimpin diingatkan jaga integriti` });
  } else if ((S.mb || S.exco?.length) && I.hub >= 70 && Math.random() < 0.005) {
    kesanSemua(0.1); log(`👑 ${rajaNegeri().nama} memuji usaha kerajaan negeri dalam titah baginda.`, "baik");
  }
}
function kadIstana() {
  const I = istana(), P = rajaNegeri(), bulanIni = tarikh().bulan === P.bulan;
  return `<section class="kad"><h3>👑 Istana — ${esc(P.nama)}</h3><p class="kecil">Hubungan istana mempengaruhi perkenan pembubaran ${jenisKerusi() === "dun" ? "DUN" : "Parlimen"}, titah dan darjah kebesaran.</p>
    <div class="baris-s"><span>Hubungan</span><b>${labelIstana(I.hub)} (${I.hub.toFixed(0)})</b></div>${bar(I.hub, I.hub < 35 ? "#c0392b" : "#b8860b")}
    <div class="baris"><button onclick="menghadap()">🙇 Mohon menghadap${labelCd("menghadap", 13)}</button>${bulanIni ? `<button class="kedua" onclick="majlisIstana()">🎉 Majlis keputeraan (RM3,000)${labelCd("majlisIstana", 26)}</button>` : ""}</div>
    <p class="kecil">Sambutan hari keputeraan: bulan ${["", "Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"][P.bulan]}.</p></section>`;
}

// ---------- 51: Rangkaian kenalan ----------
const PERANAN_KENALAN = {
  usahawan: { ikon: "💼", nama: "Usahawan", bantu: "Derma kempen RM10,000–40,000" },
  ketuaKampung: { ikon: "🏘️", nama: "Ketua Kampung", bantu: "Sokongan DM naik" },
  imam: { ikon: "🕌", nama: "Imam / pemimpin agama", bantu: "Sokongan seluruh kawasan naik" },
  ngo: { ikon: "🤲", nama: "Aktivis NGO", bantu: "Integriti & program kebajikan" },
  wartawan: { ikon: "📰", nama: "Wartawan", bantu: "Liputan positif & tular" },
  pegawai: { ikon: "🏢", nama: "Pegawai Daerah", bantu: "Selesaikan satu aduan dengan cepat" },
};
const NAMA_KENALAN = { usahawan: ["Tan Sri Halim", "Encik Wong Kar Meng", "Puan Rohana"], ketuaKampung: ["Tok Ketua Mat Isa", "Tok Sidang Rahim", "Ketua Kampung Arumugam"], imam: ["Ustaz Azhar", "Imam Haji Salleh", "Pastor Daniel"], ngo: ["Cik Anis (NGO Wanita)", "Encik Faizul (NGO Alam)", "Puan Meena (NGO OKU)"], wartawan: ["Zulhilmi (akhbar tempatan)", "Jessica Lee (portal berita)", "Hafiz (TV)"], pegawai: ["Encik Kamarul (Pejabat Daerah)", "Puan Siti (JKR Daerah)", "Encik Rajan (JKM)"] };
function kenalan() {
  if (S.kenalan) return S.kenalan;
  S.kenalan = []; let id = 1;
  Object.keys(PERANAN_KENALAN).forEach((r) => NAMA_KENALAN[r].slice(0, 2).forEach((n) => S.kenalan.push({ id: id++, r, nama: n, hub: rint(25, 55), dm: rint(0, Math.max(0, DM.length - 1)) })));
  return S.kenalan;
}
function ziarahKenalan(id) {
  const K = kenalan().find((x) => x.id === id); if (!K) return;
  if (bakiCd("kn_z_" + id, 3)) return toast("Belum boleh lagi.");
  if (!bayar(500, "sendiri")) return render();
  S.cd["kn_z_" + id] = S.minggu; K.hub = clamp(K.hub + 10 + lvl("rangkaian"), 0, 100); xp("rangkaian", 4);
  log(`☕ Anda menziarahi ${K.nama}.`); simpan(); render();
}
function mintaBantuan(id) {
  const K = kenalan().find((x) => x.id === id); if (!K) return;
  if (K.hub < 50) return toast("Hubungan belum cukup rapat (perlu 50).");
  if (bakiCd("kn_b_" + id, 8)) return toast("Belum boleh lagi.");
  S.cd["kn_b_" + id] = S.minggu; K.hub = clamp(K.hub - 12, 0, 100);
  if (K.r === "usahawan") { const n = rint(10, 40) * 1000; ubahWang(n, `Derma ${K.nama}`, "lain"); log(`💼 ${K.nama} menderma ${RM(n)} untuk aktiviti anda.`, "baik"); if (Math.random() < 0.1) { S.sprm = (S.sprm || 0) + 2; log("🔎 Ada pihak mempersoal derma tersebut.", "buruk"); } }
  if (K.r === "ketuaKampung") { if (DM[K.dm]) S.bonus[K.dm] += 1.2; log(`🏘️ ${K.nama} menggerakkan penduduk ${DM[K.dm]?.nama || ""} menyokong anda.`, "baik"); }
  if (K.r === "imam") { kesanSemua(0.25); log(`🕌 ${K.nama} menyebut kebaikan program anda kepada jemaah.`, "baik"); }
  if (K.r === "ngo") { _int(1); kesanSemua(0.1); xp("kebajikan", 4); log(`🤲 ${K.nama} bekerjasama dalam program kebajikan bersama anda.`, "baik"); }
  if (K.r === "wartawan") { _vir(2.5); if (typeof beritaBaru === "function") beritaBaru({ sek: "kawasan", jenis: "puji", pemain: true, tajuk: `Profil khas: kerja ${namaPenuh()} di kawasan` }); log(`📰 ${K.nama} menyiarkan liputan positif tentang anda.`, "baik"); }
  if (K.r === "pegawai") { const a = (S.aduan || []).find((x) => !x.selesai); if (a) { S.aduan = S.aduan.filter((x) => x !== a); S.bonus[a.dm] += 0.4; log(`🏢 ${K.nama} membantu menyelesaikan aduan "${a.t}".`, "baik"); } else log(`🏢 ${K.nama} berkongsi maklumat projek kerajaan di kawasan.`); }
  simpan(); render();
}
function kenalanMingguan() {
  kenalan().forEach((K) => {
    K.hub = clamp(K.hub - 0.4, 0, 100);
    if (K.hub < 15 && Math.random() < 0.01) { kesanSemua(-0.08); log(`😒 ${K.nama} merungut anda tidak lagi menghubungi mereka.`, "buruk"); }
  });
}
function vKenalan() {
  return `<section class="kad"><h3>🤝 Rangkaian Kenalan</h3><p class="kecil">Tokoh rekaan dalam kawasan. Ziarah untuk mengekalkan hubungan (merosot setiap minggu). Pada hubungan 50+, mereka boleh membantu (hubungan turun selepas membantu).</p></section>`
    + `<section class="kad">${kenalan().map((K) => { const P = PERANAN_KENALAN[K.r]; return `<div class="baris-s"><span>${P.ikon} <b>${esc(K.nama)}</b> <span class="kecil">· ${P.nama}${K.r === "ketuaKampung" && DM[K.dm] ? ` · ${esc(DM[K.dm].nama)}` : ""}</span></span><span class="kecil">${K.hub.toFixed(0)}</span></div>${bar(K.hub, K.hub < 25 ? "#c0392b" : K.hub >= 50 ? "#1e8449" : "#b8860b")}
      <div class="baris"><button class="kecil kedua" onclick="ziarahKenalan(${K.id})" ${bakiCd("kn_z_" + K.id, 3) ? "disabled" : ""}>☕ Ziarah (RM500)${labelCd("kn_z_" + K.id, 3)}</button><button class="kecil" onclick="mintaBantuan(${K.id})" ${K.hub < 50 || bakiCd("kn_b_" + K.id, 8) ? "disabled" : ""} title="${esc(P.bantu)}">🙏 ${esc(P.bantu)}${labelCd("kn_b_" + K.id, 8)}</button></div>`; }).join("")}</section>`;
}

// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__dewan2(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w) { istanaMingguan(); kenalanMingguan(); }
    return r;
  };
  // Disiplin langgar whip: amaran → gantung keahlian
  const _nu = nilaiUndiSaya;
  nilaiUndiSaya = function nilaiUndiSaya__dewan2(id, r) {
    const ikut = r.blok?.[gab()] ?? (juris(id)?.kerajaan || []).includes(gab()), u = r.undiSaya || "ikut";
    const langgar = u !== "ikut" && u !== "kecuali" && (u === "ya") !== ikut;
    const hasil = _nu.apply(this, arguments);
    if (langgar) {
      S.whipLanggar = (S.whipLanggar || 0) + 1;
      if (S.whipLanggar === 2) log(`📩 Lembaga Disiplin ${parti().id} mengeluarkan surat amaran kerana anda melanggar whip dua kali.`, "buruk penting");
      if (S.whipLanggar >= 3) { S.whipLanggar = 0; tambahPengaruh(-8); log(`⛔ Keahlian anda dalam ${parti().id} digantung 6 bulan kerana berulang kali melanggar whip.`, "buruk penting"); if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `${parti().id} gantung keahlian ${namaPenuh()} kerana langgar whip` }); }
    }
    return hasil;
  };
  const _ks = kadSidang;
  kadSidang = function kadSidang__dewan2(id) {
    let h = _ks.apply(this, arguments);
    if (!ahliDewan(id) || !dewan().sidang[id] || !h.endsWith("</section>")) return h;
    const gov = (juris(id)?.kerajaan || []).includes(gab()), gantung = S.dibuangW > S.minggu;
    const x = gantung ? `<p class="kecil">⛔ Anda digantung daripada dewan sehingga ${tarikh(S.dibuangW).teks}.</p>`
      : `<div class="baris"><button class="kedua" onclick="usulPersendirian('${id}')">📝 Usul persendirian${labelCd("usul_" + id, 13)}</button><button class="kedua" onclick="bahasKeras('${id}')">🔥 Bahas keras${labelCd("keras_" + id, 4)}</button>${gov ? "" : `<button class="kedua" onclick="walkOut('${id}')">🚶 Walk-out${labelCd("walkout_" + id, 8)}</button>`}</div>`;
    return h.slice(0, -10) + x + `</section>`;
  };
  // Perkenan istana untuk pembubaran
  const _bs = bubarSendiri;
  bubarSendiri = function bubarSendiri__dewan2(id) {
    if (sejukLagi("perkenanBubar", 8)) return;
    const peluang = 55 + istana().hub * 0.5;
    if (Math.random() * 100 > peluang) { log(`👑 ${rajaNegeri().nama} belum memperkenankan pembubaran. Cuba semula selepas 8 minggu.`, "buruk penting"); simpan(); return render(); }
    log(`👑 ${rajaNegeri().nama} memperkenankan pembubaran.`, "penting");
    return _bs.apply(this, arguments);
  };
  const _kp = kadPembubaran;
  kadPembubaran = function kadPembubaran__dewan2() { return _kp.apply(this, arguments) + (TAB === "kerajaan" ? kadIstana() : ""); };
  const _vh = vKehidupan;
  vKehidupan = function vKehidupan__dewan2() {
    return subTab("hidup", [["peribadi", "🧑 Peribadi & Keluarga", vHidupPeribadi], ["seteru", "⚔️ Seteru", vHidupSeteru, true], ["kenalan", "🤝 Kenalan", vKenalan, true]]);
  };
  void _vh;
}
