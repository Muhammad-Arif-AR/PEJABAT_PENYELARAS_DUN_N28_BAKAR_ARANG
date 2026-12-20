// ============================================================
// FASA 18 — Meta & pengalaman pemain (perkara 73, 90, 91, 92, 106, 107, 109, 110, 111, 121, 122, 126, 127, 136, 178, 182)
// (72 slot simpanan + eksport/import sudah wujud dalam menu.js.)
// Subtab Saya → "🧭 Kerjaya+": profil & avatar, penasihat strategi, cabaran mingguan, anak didik, Presiden parti,
// parti saudara, yayasan peribadi, rekod terbaik, statistik karier, mod 2 pemain.
// Menu → Tetapan: bahasa (BM/English antara muka utama), bunyi & muzik, kontras tinggi, butang besar, penasihat.
// Menu → Info: ensiklopedia istilah. Skrin mula: latar belakang watak.
// ============================================================
function metaS() {
  const M = (S.meta ??= { avatar: "🧑", pakaian: "Baju Melayu", bio: "", cabaran: null, didik: [], presHub: 55, saudara: {}, yayasan: null, latar: null, stat: { aduan: 0, program: 0, menang: 0, kalah: 0 } });
  M.didik ??= []; M.saudara ??= {}; M.stat ??= { aduan: 0, program: 0, menang: 0, kalah: 0 };
  return M;
}

// ---------- 106: Latar belakang watak ----------
const LATAR = {
  guru: { nama: "👩‍🏫 Guru", teks: "Pidato & pendidikan +1", k: () => { naikLvl("pidato"); naikLvl("pendidikan"); } },
  peguam: { nama: "⚖️ Peguam", teks: "Undang-undang & debat +1", k: () => { naikLvl("undang"); naikLvl("debat"); } },
  usahawan: { nama: "💼 Usahawan", teks: "Wang +RM150,000, perniagaan +1", k: () => { ubahWang(150000, "Modal latar usahawan", "lain"); naikLvl("perniagaan"); } },
  ustaz: { nama: "📿 Ustaz / ustazah", teks: "Agama & dakwah +1; integriti +5", k: () => { naikLvl("agama"); naikLvl("dakwah"); S.integ = clamp(S.integ + 5, 0, 100); } },
  doktor: { nama: "🩺 Doktor", teks: "Kesihatan +2; sokongan awal +", k: () => { naikLvl("kesihatan"); naikLvl("kesihatan"); kesanSemua(0.5); } },
  aktivis: { nama: "✊ Aktivis", teks: "Media & sukarelawan +1; tular +3", k: () => { naikLvl("media"); naikLvl("sukarelawan"); S.viral += 3; } },
  anakPolitik: { nama: "🏛️ Anak ahli politik", teks: "Rangkaian +2, pengaruh +8; integriti −5", k: () => { naikLvl("rangkaian"); naikLvl("rangkaian"); S.pengaruh += 8; S.integ = clamp(S.integ - 5, 0, 100); } },
};
for (const [k, L] of Object.entries(LATAR)) L.teks += ` · gaji asas RM${(GAJI_LATAR[k] ?? 5000).toLocaleString("en-US")}/minggu`;
function naikLvl(id) { const s = (S.skill[id] ??= { lvl: 1, xp: 0 }); s.lvl = Math.min(10, s.lvl + 1); }
// ---------- 107: Avatar ----------
const AVATAR = ["🧑", "👨", "👩", "🧔", "👳", "🧕", "👴", "👵", "🧑‍💼", "👨‍🎓", "👩‍🎓", "🧑‍🏫"];
const PAKAIAN = ["Baju Melayu", "Baju kurung", "Kemeja batik", "Sut korporat", "Cheongsam moden", "Kurta", "Kemeja parti", "Jaket kempen"];
function ubahProfil(k, v) { const M = metaS(); M[k] = String(v).slice(0, k === "bio" ? 160 : 40); simpan(); render(); }
function kadProfil() {
  const M = metaS();
  return `<section class="kad"><h3>🪪 Profil & Avatar</h3><div style="font-size:48px;text-align:center">${M.avatar}</div>
    <p style="text-align:center"><b>${esc(typeof namaPenuh === "function" ? namaPenuh() : S.nama)}</b><br><span class="kecil">${esc(M.pakaian)}${M.latar ? ` · latar ${esc(LATAR[M.latar]?.nama || "")}` : ""}</span></p>
    ${M.bio ? `<p class="kecil" style="text-align:center"><i>"${esc(M.bio)}"</i></p>` : ""}
    <div class="baris">${AVATAR.map((a) => `<button class="kecil ${M.avatar === a ? "" : "kedua"}" onclick="ubahProfil('avatar','${a}')">${a}</button>`).join("")}</div>
    <div class="baris-s"><span>Pakaian</span><select onchange="ubahProfil('pakaian', this.value)">${PAKAIAN.map((p) => `<option ${M.pakaian === p ? "selected" : ""}>${p}</option>`).join("")}</select></div>
    <label class="kecil">Bio (dipaparkan dalam berita & poster)<input id="f-bio" maxlength="160" value="${esc(M.bio)}" onchange="ubahProfil('bio', this.value)"></label></section>`;
}

// ---------- 109: Penasihat strategi (pintar) ----------
function nasihatStrategi() {
  const L = [], sp = sokPurata(), lemahI = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0];
  if (S.wang < 30000) L.push(["💰", "Wang hampir habis: buat aktiviti cari dana atau kurangkan perbelanjaan."]);
  if (lemahI != null && sok(lemahI) < 45) L.push(["📍", `DM ${DM[lemahI].nama} paling lemah (${sok(lemahI).toFixed(0)}%): tumpukan program & aduan di sana.`]);
  if (S.integ < 45) L.push(["⚖️", "Integriti rendah: elak tawaran meragukan dan buat aktiviti ketelusan."]);
  if ((S.aduan || []).length >= 6) L.push(["📝", `${S.aduan.length} aduan tertangguh: selesaikan yang murah dahulu.`]);
  if (typeof fasaPRN === "function" && fasaPRN() === "kempen") L.push(["🗳️", "Musim kempen: guna bilik gerakan, ceramah & sukarelawan untuk keluar mengundi."]);
  if (S.viral < -5) L.push(["📰", "Imej media negatif: adakan sidang media atau temu bual eksklusif."]);
  if (S.tadbir && S.tadbir.kestabilan < 35 && !pembangkang()) L.push(["🏛️", "Kerajaan tidak stabil: kukuhkan sokongan wakil atau runding MoU."]);
  if (S.masy && S.masy.ahliPuas < 45) L.push(["📋", "Ahli parti tidak puas hati: turun ke cawangan."]);
  if (metaS().presHub < 40) L.push(["🤝", "Hubungan dengan Presiden parti renggang: kunjungi beliau sebelum musim lantikan."]);
  if (sp > 55 && S.pengaruh < 40) L.push(["📈", "Sokongan kawasan kukuh: hadir mesyuarat parti untuk naikkan pengaruh."]);
  if (S.ab && S.ab.krisis?.length && typeof kabinet === "function" && kabinet()) L.push(["🌏", "Isu antarabangsa aktif menunggu tindakan anda (Kerajaan → Antarabangsa)."]);
  if (!L.length) L.push(["✅", "Keadaan stabil: bina kemahiran baharu atau rancang projek jangka panjang."]);
  return L.slice(0, 3);
}
function kadPenasihat() {
  if (TETAPAN.penasihat === false || !S || S.tamat) return "";
  return `<section class="kad"><h3>🧠 Penasihat Strategi</h3>${nasihatStrategi().map(([i, t]) => `<p class="kecil">${i} ${esc(t)}</p>`).join("")}</section>`;
}

// ---------- 110: Cabaran mingguan ----------
const CABARAN = [
  { id: "wang", t: "Kumpul sekurang-kurangnya RM20,000 bersih minggu ini", ukur: (a) => S.wang - a.wang >= 20000, h: { peng: 1 } },
  { id: "sok", t: "Naikkan sokongan purata sebanyak 0.3 mata", ukur: (a) => sokPurata() - a.sok >= 0.3, h: { peng: 1 } },
  { id: "aduan", t: "Kurangkan senarai aduan sebanyak 2", ukur: (a) => (S.aduan || []).length <= a.aduan - 2, h: { xp: "pentadbiran" } },
  { id: "pengaruh", t: "Naikkan pengaruh parti sebanyak 1", ukur: (a) => S.pengaruh - a.peng >= 1, h: { wang: 5000 } },
  { id: "tular", t: "Naikkan indeks tular sebanyak 1", ukur: (a) => S.viral - a.viral >= 1, h: { xp: "media" } },
  { id: "integ", t: "Naikkan integriti", ukur: (a) => S.integ > a.integ, h: { xp: "integriti" } },
];
function cabaranBaru() {
  const C = pick(CABARAN);
  metaS().cabaran = { id: C.id, w: S.minggu, asal: { wang: S.wang, sok: sokPurata(), aduan: (S.aduan || []).length, peng: S.pengaruh, viral: S.viral, integ: S.integ } };
}
function nilaiCabaran() {
  const M = metaS(), c = M.cabaran; if (!c) return cabaranBaru();
  const C = CABARAN.find((x) => x.id === c.id);
  if (C && C.ukur(c.asal)) {
    if (C.h.peng) tambahPengaruh(C.h.peng); if (C.h.wang) ubahWang(C.h.wang, "Ganjaran pencapaian", "lain"); if (C.h.xp) xp(C.h.xp, 10);
    (M.cabaranMenang = (M.cabaranMenang || 0) + 1);
    log(`🏆 Cabaran mingguan berjaya: ${C.t}. Ganjaran: ${C.h.peng ? `pengaruh +${C.h.peng}` : C.h.wang ? RM(C.h.wang) : `XP ${C.h.xp}`}.`, "baik");
  }
  cabaranBaru();
}
function kadCabaran() {
  const c = metaS().cabaran; if (!c) return "";
  const C = CABARAN.find((x) => x.id === c.id);
  return `<section class="kad"><h3>🏆 Cabaran Minggu Ini</h3><p>${esc(C?.t || "")}</p><p class="kecil">Dinilai setiap minggu semasa masa dimajukan. Cabaran dimenangi: ${metaS().cabaranMenang || 0}.</p></section>`;
}

// ---------- 111: Anak didik (pelapis) ----------
function rekrutDidik() {
  const M = metaS(); if (M.didik.length >= 3) return toast("Paling banyak 3 anak didik.");
  if (sejukLagi("rekrutDidik", 13)) return render();
  M.didik.push({ nama: namaRawak(), umur: rint(24, 35), bakat: rint(30, 70), latih: 0, setia: 60, status: "didik" });
  log(`🌱 ${M.didik[M.didik.length - 1].nama} kini anak didik politik anda.`, "baik"); simpan(); render();
}
function latihDidik(i) {
  const d = metaS().didik[i]; if (!d) return;
  if (sejukLagi("latihDidik_" + i, 6)) return render();
  if (!bayar(5000, "sendiri")) return render();
  d.latih = clamp(d.latih + 10 + lvl("kepimpinan"), 0, 100); d.setia = clamp(d.setia + 4, 0, 100); xp("kepimpinan", 4);
  log(`🌱 ${d.nama} menjalani latihan kepimpinan (persediaan ${d.latih}).`); simpan(); render();
}
function cadangDidik(i) {
  const d = metaS().didik[i]; if (!d || d.status !== "didik") return;
  d.status = "calon"; d.w = S.minggu;
  log(`🗳️ Anda mencadangkan ${d.nama} sebagai calon parti pada pilihan raya akan datang.`, "penting"); simpan(); render();
}
function keputusanDidik() {
  metaS().didik.filter((d) => d.status === "calon").forEach((d) => {
    const menang = Math.random() < clamp((d.bakat + d.latih) / 200 + (sokPurata() - 50) / 100, 0.1, 0.9);
    d.status = menang ? "menang" : "kalah";
    if (menang) { d.setia = clamp(d.setia + 20, 0, 100); tambahPengaruh(2); log(`🌱 Anak didik anda ${d.nama} menang pilihan raya! Beliau kekal setia kepada anda.`, "baik penting"); }
    else { tambahPengaruh(-1); _vir(-0.5); log(`🌱 Anak didik anda ${d.nama} kalah; reputasi anda sebagai penaung sedikit terjejas.`, "buruk"); }
  });
}
function kadDidik() {
  const M = metaS();
  return `<section class="kad"><h3>🌱 Bina Pelapis (Anak Didik)</h3>${M.didik.map((d, i) => `<div class="baris-s"><span>${esc(d.nama)} <span class="kecil">· ${d.umur} th · bakat ${d.bakat} · latihan ${d.latih} · setia ${d.setia} · ${d.status}</span></span><span>${d.status === "didik" ? `<button class="kecil kedua" onclick="latihDidik(${i})" ${bakiCd("latihDidik_" + i, 6) ? "disabled" : ""}>Latih (RM5,000)</button><button class="kecil kedua" onclick="cadangDidik(${i})" ${d.latih < 30 ? "disabled" : ""}>Cadang calon</button>` : ""}</span></div>`).join("") || `<p class="kecil">Belum ada anak didik.</p>`}
    <button class="kecil" onclick="rekrutDidik()" ${M.didik.length >= 3 || bakiCd("rekrutDidik", 13) ? "disabled" : ""}>Ambil anak didik baharu</button><p class="kecil">Calon dicadang (latihan ≥30) bertanding pada pilihan raya seterusnya. Menang → setia & pengaruh; kalah → reputasi terjejas.</p></section>`;
}

// ---------- 127: Hubungan dengan Presiden parti NPC ----------
function aksiPresiden(jenis) {
  const M = metaS(); if (S.presiden) return toast("Anda sendiri Presiden parti.");
  if (sejukLagi("pres_" + jenis, jenis === "kunjung" ? 6 : 13)) return render();
  if (jenis === "kunjung") { if (!bayar(2000, "sendiri")) return render(); M.presHub = clamp(M.presHub + 4 + lvl("protokol") * 0.5, 0, 100); log("🤝 Anda mengunjungi Presiden parti dan melaporkan perkembangan kawasan."); }
  if (jenis === "sokong") { M.presHub = clamp(M.presHub + 8, 0, 100); _int(-0.5); log("📣 Anda mempertahankan Presiden parti secara terbuka daripada kritikan."); }
  if (jenis === "kritik") { M.presHub = clamp(M.presHub - 12, 0, 100); _vir(1.5); _int(0.5); tambahPengaruh(0.5); log("🗣️ Anda mengkritik dasar Presiden parti secara terbuka; disokong akar umbi tetapi hubungan renggang.", "penting"); }
  simpan(); render();
}
function kadPresiden() {
  if (S.presiden || gab() === "BEBAS") return "";
  const M = metaS(), h = M.presHub;
  return `<section class="kad"><h3>👑 Hubungan dengan Presiden Parti</h3><div class="baris-s"><span>Kepercayaan Presiden</span><b>${h.toFixed(0)}</b></div>${bar(h, h < 40 ? "#c0392b" : "#1e8449")}
    <p class="kecil">Kepercayaan tinggi → pengaruh bertambah setiap bulan dan peluang lantikan/kerusi lebih baik. Rendah → risiko digugurkan sebagai calon.</p>
    <div class="baris"><button class="kecil" onclick="aksiPresiden('kunjung')" ${bakiCd("pres_kunjung", 6) ? "disabled" : ""}>Kunjungi (RM2,000)</button><button class="kecil kedua" onclick="aksiPresiden('sokong')" ${bakiCd("pres_sokong", 13) ? "disabled" : ""}>Pertahankan Presiden</button><button class="kecil kedua" onclick="aksiPresiden('kritik')" ${bakiCd("pres_kritik", 13) ? "disabled" : ""}>Kritik terbuka</button></div></section>`;
}

// ---------- 136: Parti saudara antarabangsa ----------
const PARTI_SAUDARA = [
  { id: "id", negara: "Indonesia", nama: "Partai Nusantara Bersatu", sk: "pengundi" }, { id: "tr", negara: "Turki", nama: "Parti Pembangunan Rakyat", sk: "dakwah" },
  { id: "gb", negara: "United Kingdom", nama: "Parti Buruh Progresif", sk: "organisasi" }, { id: "jp", negara: "Jepun", nama: "Parti Demokratik Baharu", sk: "strategi" },
  { id: "de", negara: "Jerman", nama: "Parti Rakyat Sosial", sk: "analisisDasar" }, { id: "sg", negara: "Singapura", nama: "Parti Kemajuan Bersama", sk: "pentadbiran" },
];
function lawatSaudara(id) {
  const P = PARTI_SAUDARA.find((x) => x.id === id), M = metaS();
  if (sejukLagi("saudara_" + id, 26)) return render();
  if (!bayar(12000, "sendiri")) return render();
  M.saudara[id] = (M.saudara[id] || 0) + 1; xp(P.sk, 15); xp("antarabangsa", 6);
  if (S.ab) S.ab.peribadi = clamp(S.ab.peribadi + 4, 0, 100);
  log(`✈️ Program latihan bersama ${P.nama} (${P.negara}) meningkatkan kemahiran anda.`, "baik"); simpan(); render();
}
function kadSaudara() {
  const M = metaS();
  return `<section class="kad"><h3>🌐 Parti Saudara Antarabangsa (rekaan)</h3>${PARTI_SAUDARA.map((p) => `<div class="baris-s"><span>${esc(p.nama)} <span class="kecil">· ${esc(p.negara)}${M.saudara[p.id] ? ` · ${M.saudara[p.id]} lawatan` : ""}</span></span><button class="kecil kedua" onclick="lawatSaudara('${p.id}')" ${bakiCd("saudara_" + p.id, 26) ? "disabled" : ""}>Latihan (RM12,000)</button></div>`).join("")}</section>`;
}

// ---------- 178: Yayasan peribadi ----------
function tubuhYayasan() {
  const M = metaS(); if (M.yayasan) return;
  if (!bayar(100000, "sendiri")) return render();
  M.yayasan = { nama: `Yayasan ${S.nama.split(" ")[0]}`, w: S.minggu, dana: 100000, biasiswa: 0, bantuan: 0, reputasi: 10 };
  log(`🏛️ ${M.yayasan.nama} ditubuhkan dengan dana awal RM100,000.`, "baik penting"); simpan(); render();
}
function aksiYayasan(jenis) {
  const Y = metaS().yayasan; if (!Y) return;
  if (jenis === "derma") { if (!bayar(50000, "sendiri")) return render(); Y.dana += 50000; log(`🏛️ Anda menyalurkan RM50,000 ke ${Y.nama}.`); }
  else {
    if (sejukLagi("yayasan_" + jenis, 8)) return render();
    const kos = jenis === "biasiswa" ? 30000 : 20000; if (Y.dana < kos) return toast("Dana yayasan tidak mencukupi.");
    Y.dana -= kos; Y[jenis]++; Y.reputasi = clamp(Y.reputasi + 4, 0, 100); kesanSemua(0.1);
    log(`🏛️ ${Y.nama} ${jenis === "biasiswa" ? "menganugerahkan biasiswa kepada pelajar cemerlang" : "menyalurkan bantuan kepada keluarga susah"}.`, "baik");
  }
  simpan(); render();
}
function kadYayasan() {
  const Y = metaS().yayasan;
  if (!Y) return `<section class="kad"><h3>🏛️ Yayasan Peribadi</h3><p class="kecil">Tubuhkan yayasan untuk biasiswa & bantuan: reputasi jangka panjang. Diaudit setiap tahun; integriti rendah boleh mencetus siasatan.</p><button class="kecil" onclick="tubuhYayasan()">Tubuh yayasan (RM100,000)</button></section>`;
  return `<section class="kad"><h3>🏛️ ${esc(Y.nama)}</h3><div class="baris-s"><span>Dana</span><b>${RM(Y.dana)}</b></div><div class="baris-s"><span>Biasiswa / bantuan</span><b>${Y.biasiswa} / ${Y.bantuan}</b></div><div class="baris-s"><span>Reputasi</span><b>${Y.reputasi.toFixed(0)}</b></div>
    <div class="baris"><button class="kecil" onclick="aksiYayasan('derma')">Salur RM50,000</button><button class="kecil kedua" onclick="aksiYayasan('biasiswa')" ${bakiCd("yayasan_biasiswa", 8) ? "disabled" : ""}>🎓 Biasiswa (RM30,000)</button><button class="kecil kedua" onclick="aksiYayasan('bantuan')" ${bakiCd("yayasan_bantuan", 8) ? "disabled" : ""}>🤲 Bantuan (RM20,000)</button></div></section>`;
}

// ---------- 182, 73: Rekod terbaik & statistik karier ----------
const REKOD_KUNCI = "gpm_rekod_terbaik";
function bacaRekod() { try { return JSON.parse(localStorage.getItem(REKOD_KUNCI)) || {}; } catch (e) { return {}; } }
function kemasRekod() {
  if (!S || !S.kerusi) return;
  const R = bacaRekod(), k = `${S.nama}|${S.kerusi.nid}|${S.kerusi.pkod}`;
  const lama = R[k] || { nama: S.nama, kerusi: kerusiLabel(), sok: 0, wang: 0, peng: 0, minggu: 0 };
  R[k] = { ...lama, sok: Math.max(lama.sok, +sokPurata().toFixed(1)), wang: Math.max(lama.wang, Math.round(S.wang)), peng: Math.max(lama.peng, Math.round(S.pengaruh)), minggu: Math.max(lama.minggu, S.minggu), jaw: S.mb ? "MB" : typeof kabinet === "function" && kabinet() ? kabinet().toUpperCase() : S.adun ? wakil() : lama.jaw || "Ahli" };
  try { localStorage.setItem(REKOD_KUNCI, JSON.stringify(R)); } catch (e) { /* storan penuh */ }
}
function kadRekod() {
  const L = Object.values(bacaRekod()).sort((a, b) => b.sok - a.sok).slice(0, 8);
  return `<section class="kad"><h3>🥇 Rekod Terbaik (semua simpanan)</h3>${L.map((r, i) => `<div class="baris-s"><span>${i + 1}. ${esc(r.nama)} <span class="kecil">· ${esc(r.kerusi)} · ${esc(r.jaw || "")}</span></span><span class="kecil">sokongan ${r.sok}% · ${RM(r.wang)} · pengaruh ${r.peng} · ${r.minggu} mgg</span></div>`).join("") || `<p class="kecil">Belum ada rekod.</p>`}</section>`;
}
function statKarier() {
  const M = metaS(), t = tarikh();
  return [["Tempoh karier", `${S.minggu} minggu (hingga ${t.teks})`], ["Jawatan semasa", S.mb ? gelaranKetua?.() || "MB" : typeof kabinet === "function" && kabinet() ? kabinet().toUpperCase() : S.adun ? wakil() : "Ahli parti"], ["Sokongan purata", sokPurata().toFixed(1) + "%"], ["Wang", RM(S.wang)], ["Pengaruh parti", Math.round(S.pengaruh)], ["Integriti", Math.round(S.integ)], ["Kemahiran tertinggi", Object.entries(S.skill).sort((a, b) => b[1].lvl - a[1].lvl).slice(0, 3).map(([k, v]) => `${k} ${v.lvl}`).join(", ")], ["Cabaran dimenangi", M.cabaranMenang || 0], ["Anak didik menang", M.didik.filter((d) => d.status === "menang").length], ["Pencapaian", `${Object.keys(S.capai || {}).length}/${typeof PENCAPAIAN !== "undefined" ? PENCAPAIAN.length : "-"}`]];
}
function muatTurunStat() {
  const L = statKarier(), c = document.createElement("canvas"); c.width = 720; c.height = 120 + L.length * 44;
  const g = c.getContext("2d"); g.fillStyle = "#0e2a47"; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#f5c518"; g.font = "bold 30px sans-serif"; g.fillText("Kerusi: Jalan ke Putrajaya", 30, 50);
  g.fillStyle = "#fff"; g.font = "22px sans-serif"; g.fillText(`${metaS().avatar} ${typeof namaPenuh === "function" ? namaPenuh() : S.nama} · ${kerusiLabel()}`, 30, 88);
  L.forEach(([k, v], i) => { g.fillStyle = "#9fb3c8"; g.font = "20px sans-serif"; g.fillText(k, 30, 140 + i * 44); g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.fillText(String(v), 330, 140 + i * 44); });
  const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `statistik-karier_${(S.nama || "watak").replace(/[^a-z0-9]+/gi, "-")}.png`;
  document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 300); toast("🖼️ Gambar statistik karier dimuat turun.");
}
function kadStatKarier() {
  return `<section class="kad"><h3>📊 Statistik Karier</h3>${statKarier().map(([k, v]) => `<div class="baris-s"><span>${esc(k)}</span><b>${esc(String(v))}</b></div>`).join("")}<button class="kecil" onclick="muatTurunStat()">🖼️ Muat turun sebagai gambar (kongsi)</button></section>`;
}

// ---------- 126: Bersara & memoir ----------
function kadMemoir() {
  if (!S.bersara) return "";
  const M = metaS(), skor = S.bersara.skor || 0;
  M.memoir ??= { jualan: Math.round(2000 + skor * 150 + Math.max(0, S.viral) * 500), peranan: skor > 60 ? "Penasihat kanan parti & Duta Khas" : skor > 35 ? "Pengerusi badan berkanun" : "Penceramah jemputan" };
  return `<section class="kad"><h3>📖 Memoir & Persaraan</h3><p>Memoir anda terjual <b>${M.memoir.jualan.toLocaleString()}</b> naskhah (royalti ${RM(M.memoir.jualan * 6)}).</p><p class="kecil">Peranan selepas bersara: <b>${esc(M.memoir.peranan)}</b>.</p></section>`;
}

// ---------- 121: Mod 2 pemain bergilir ----------
const GILIR_KUNCI = (p) => `gpm_giliran_${p}`;
function mulaDuaPemain() {
  sahkan("Mula mod 2 pemain?", "Permainan semasa menjadi Pemain 1. Anda akan mencipta watak Pemain 2; giliran bertukar setiap kali Bulan Seterusnya ditekan.", () => {
    S.giliran = { pemain: "A" }; simpan(true);
    try { localStorage.setItem(GILIR_KUNCI("A"), JSON.stringify(S)); localStorage.setItem("gpm_giliran_tunggu", "1"); } catch (e) { return toast("❌ Storan pelayar penuh."); }
    S = null; TAB = "utama"; render(); toast("Cipta watak Pemain 2.");
  });
}
function tamatDuaPemain() {
  sahkan("Tamatkan mod 2 pemain?", "Watak pemain lain kekal dalam storan tetapi giliran tidak lagi bertukar.", () => { delete S.giliran; ["A", "B"].forEach((p) => localStorage.removeItem(GILIR_KUNCI(p))); simpan(true); render(); });
}
async function tukarGiliran() {
  const kini = S.giliran.pemain, lain = kini === "A" ? "B" : "A";
  let d; try { d = JSON.parse(localStorage.getItem(GILIR_KUNCI(lain))); } catch (e) { d = null; }
  if (!d) { delete S.giliran; return toast("Watak pemain lain tidak ditemui; mod 2 pemain ditamatkan."); }
  delete S.giliran.tangguh; localStorage.setItem(GILIR_KUNCI(kini), JSON.stringify(S));
  const ok = await pasangSimpanan(d); if (!ok) return toast("❌ Gagal memuat pemain lain.");
  simpan(true); TAB = "utama"; render();
  modal(`🔁 Giliran Pemain ${lain === "A" ? 1 : 2}`, `<p>Serahkan peranti kepada <b>${esc(S.nama)}</b>.</p>`);
}
function kadDuaPemain() {
  return `<section class="kad"><h3>👥 Mod 2 Pemain (bergilir di satu peranti)</h3>${S.giliran ? `<p>Anda <b>Pemain ${S.giliran.pemain === "A" ? 1 : 2}</b>. Giliran bertukar setiap bulan.</p><button class="kecil kedua" onclick="tamatDuaPemain()">Tamatkan mod 2 pemain</button>` : `<p class="kecil">Dua pemain bergilir: setiap kali Bulan Seterusnya ditekan, permainan bertukar kepada watak pemain lain.</p><button class="kecil" onclick="mulaDuaPemain()">Mula mod 2 pemain</button>`}</section>`;
}

// ---------- 92: Ensiklopedia ----------
const ENSIKLOPEDIA = [
  ["ADUN", "Ahli Dewan Undangan Negeri: wakil rakyat peringkat negeri."], ["Ahli Parlimen", "Wakil rakyat di Dewan Rakyat (peringkat persekutuan)."],
  ["DM", "Daerah Mengundi: unit kecil dalam kawasan pilihan raya."], ["PRU / PRN / PRK", "Pilihan Raya Umum / Negeri / Kecil."],
  ["SPR", "Suruhanjaya Pilihan Raya: mengendalikan pilihan raya & persempadanan."], ["SPRM", "Suruhanjaya Pencegahan Rasuah Malaysia."],
  ["MB / KM", "Menteri Besar / Ketua Menteri: ketua kerajaan negeri."], ["Exco", "Ahli Majlis Mesyuarat Kerajaan Negeri."],
  ["MMKN", "Majlis Mesyuarat Kerajaan Negeri: kabinet negeri."], ["SD", "Akuan berkanun menyatakan sokongan kepada seseorang pemimpin."],
  ["Undi tidak percaya", "Usul dalam Dewan untuk menyatakan kerajaan hilang sokongan majoriti."], ["Akta anti lompat parti", "Wakil yang keluar parti hilang kerusinya."],
  ["Whip", "Arahan parti tentang cara ahli mengundi dalam Dewan."], ["Majoriti 2/3", "Diperlukan untuk meminda Perlembagaan."],
  ["Speaker", "Pengerusi persidangan Dewan; perlu berkecuali."], ["Ketua Pembangkang", "Pemimpin blok pembangkang terbesar dalam Dewan."],
  ["Kabinet bayangan", "Barisan pembangkang yang memantau setiap kementerian."], ["Belanjawan", "Rancangan hasil & perbelanjaan kerajaan setahun."],
  ["Hansard", "Rekod rasmi perbahasan Dewan."], ["Petisyen pilihan raya", "Cabaran keputusan pilihan raya di mahkamah."],
  ["GLC", "Syarikat berkaitan kerajaan."], ["JKKK", "Jawatankuasa Kemajuan & Keselamatan Kampung."],
  ["PBT", "Pihak Berkuasa Tempatan (majlis daerah / bandaraya)."], ["Persempadanan semula", "Penyusunan semula sempadan kawasan pilihan raya oleh SPR."],
  ["Undi pos", "Undi awal oleh anggota keselamatan & pengundi luar negara."], ["Bilik gerakan", "Pusat operasi kempen di peringkat DM."],
  ["PACA", "Ejen pengiraan undi calon di saluran mengundi."], ["Lapisan pengundi", "Kumpulan pengundi (belia, warga emas, pengundi luar...)."],
  ["FDI", "Pelaburan langsung asing."], ["FTA", "Perjanjian perdagangan bebas."], ["ZEE", "Zon Ekonomi Eksklusif di laut."],
  ["Penarafan kredit", "Penilaian keupayaan negara membayar hutang."], ["KPI", "Petunjuk prestasi utama (menteri/exco)."], ["MoU", "Memorandum persefahaman."],
];
function kadEnsiklopedia() {
  return `<section class="kad"><h3>📖 Ensiklopedia Istilah</h3><input id="f-ens" placeholder="Cari istilah…" oninput="document.querySelectorAll('.ens-item').forEach(e=>e.style.display=e.textContent.toLowerCase().includes(this.value.toLowerCase())?'':'none')">
    ${ENSIKLOPEDIA.map(([k, v]) => `<p class="kecil ens-item"><b>${esc(k)}</b>: ${esc(v)}</p>`).join("")}</section>`;
}

// ---------- 91: Bunyi & muzik ----------
let _audio = null, _muzik = null;
function audioCtx() { if (!_audio) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; _audio = new A(); } return _audio; }
function bunyi(jenis) {
  if (TETAPAN.bunyi !== true) return;
  const a = audioCtx(); if (!a) return;
  const nada = { baik: [523, 659], buruk: [330, 247], penting: [440, 554, 659], klik: [880] }[jenis] || [660];
  nada.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(0.06, a.currentTime + i * 0.09); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + i * 0.09 + 0.25); o.connect(g).connect(a.destination); o.start(a.currentTime + i * 0.09); o.stop(a.currentTime + i * 0.09 + 0.3); });
}
function aturMuzik() {
  const a = audioCtx(); if (!a) return;
  if (TETAPAN.muzik === true && !_muzik) {
    const g = a.createGain(); g.gain.value = 0.015; g.connect(a.destination);
    _muzik = { g, o: [220, 277, 330].map((f) => { const o = a.createOscillator(); o.type = "triangle"; o.frequency.value = f; const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 0.08 + f / 10000; lg.gain.value = 3; l.connect(lg).connect(o.frequency); l.start(); o.connect(g); o.start(); return [o, l]; }) };
  } else if (TETAPAN.muzik !== true && _muzik) { _muzik.o.forEach(([o, l]) => { o.stop(); l.stop(); }); _muzik.g.disconnect(); _muzik = null; }
}

// ---------- 90: Bahasa Inggeris (antara muka utama) ----------
const KAMUS_EN = {
  "Utama": "Home", "Kawasan": "Area", "Isu": "Issues", "Berita": "News", "Parti": "Party", "Kerajaan": "Government", "Saya": "Me", "PRN": "Election", "PRU": "Election",
  "Bulan Seterusnya ▶": "Next Month ▶", "Sokongan": "Support", "Pengaruh parti": "Party influence",
  "🏠 Kawasan Saya": "🏠 My Area", "🔎 Jelajah Malaysia": "🔎 Explore Malaysia", "🗺️ Peta Malaysia": "🗺️ Malaysia Map", "🏘️ Masyarakat": "🏘️ Community", "🏘️ Masyarakat •": "🏘️ Community •",
  "🇲🇾 Persekutuan": "🇲🇾 Federal", "⚖️ Tadbir": "⚖️ Governance", "💰 Peruntukan & Gaji": "💰 Allocations & Pay", "🎖️ Gelaran": "🎖️ Titles", "📜 DUN": "📜 State Assembly",
  "ℹ️ Info & Tabung": "ℹ️ Info & Fund", "🗓️ Mesyuarat": "🗓️ Meetings", "🤝 Gabungan": "🤝 Coalition", "💰 Dana & Program": "💰 Funds & Programmes", "📋 Jawatan, Lantikan & Carta": "📋 Posts & Org Chart",
  "🗳️ Pemilihan": "🗳️ Party Election", "🏗️ Parti Baru / Lompat": "🏗️ New Party / Defect", "🏢 Ahli & Aset": "🏢 Members & Assets", "📈 Pelaburan & Perniagaan": "📈 Investments & Business",
  "💵 Kewangan & Harta": "💵 Finance & Assets", "📚 Kemahiran": "📚 Skills", "🧑 Kehidupan": "🧑 Personal Life", "🧭 Kerjaya+": "🧭 Career+",
  "🧠 Penasihat Strategi": "🧠 Strategy Adviser", "🏆 Cabaran Minggu Ini": "🏆 This Week's Challenge", "🪪 Profil & Avatar": "🪪 Profile & Avatar", "📊 Statistik Karier": "📊 Career Statistics",
  "🥇 Rekod Terbaik (semua simpanan)": "🥇 Best Records (all saves)", "🌏 Hubungan Antarabangsa": "🌏 International Relations", "📊 Indeks Antarabangsa": "📊 International Indices",
  "🗺️ Meter Hubungan": "🗺️ Relations Meter", "📜 Perjanjian & MoU": "📜 Agreements & MoUs", "🧳 Hubungan Peribadi": "🧳 Personal Relations", "🌐 Organisasi Antarabangsa": "🌐 International Organisations",
  "📊 Petunjuk Kawasan": "📊 Area Indicators", "🎪 Program Komuniti & Belia": "🎪 Community & Youth Programmes", "🙋 Sukarelawan Kempen": "🙋 Campaign Volunteers",
  "Simpan": "Save", "Tetapan": "Settings", "Batal": "Cancel", "Ya": "Yes", "Tidak": "No", "Tutup": "Close", "Laksana": "Carry out", "Buat": "Do", "Anjur": "Organise", "Jumpa": "Meet",
};
function terjemah(akar) {
  if (TETAPAN.bahasa !== "en" || !akar) return;
  const w = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT); const L = [];
  while (w.nextNode()) L.push(w.currentNode);
  L.forEach((n) => { const t = n.nodeValue.trim(); if (t && KAMUS_EN[t]) n.nodeValue = n.nodeValue.replace(t, KAMUS_EN[t]); });
}

// ---------- 122: Aksesibiliti ----------
// CSS: body.kontras / body.besar (style.css)

// ---------- Cangkuk ----------
{
  // tetapan baharu
  Object.assign(TETAPAN_ASAL, { bahasa: "ms", bunyi: false, muzik: false, kontras: false, besar: false, penasihat: true });
  for (const k of ["bahasa", "bunyi", "muzik", "kontras", "besar", "penasihat"]) TETAPAN[k] ??= TETAPAN_ASAL[k];
  const _tt = terapTetapan;
  terapTetapan = function terapTetapan__meta() {
    _tt.apply(this, arguments);
    document.body?.classList.toggle("kontras", TETAPAN.kontras === true); document.body?.classList.toggle("besar-btn", TETAPAN.besar === true);
    document.documentElement.lang = TETAPAN.bahasa === "en" ? "en" : "ms";
    try { aturMuzik(); } catch (e) { /* pelayar tanpa audio */ }
  };
  const _mt = menuTetapan;
  menuTetapan = function menuTetapan__meta() {
    const h = _mt.apply(this, arguments);
    const x = pilihanTetapan("bahasa", "Bahasa antara muka", [["ms", "Bahasa Melayu"], ["en", "English"]], "English: tab, menu & tajuk utama diterjemah (kandungan permainan kekal Bahasa Melayu).")
      + pilihanTetapan("bunyi", "Kesan bunyi", [[true, "Hidup"], [false, "Mati"]]) + pilihanTetapan("muzik", "Muzik latar", [[true, "Hidup"], [false, "Mati"]])
      + pilihanTetapan("kontras", "Kontras tinggi", [[true, "Hidup"], [false, "Mati"]], "Teks & butang lebih jelas.") + pilihanTetapan("besar", "Butang lebih besar", [[true, "Hidup"], [false, "Mati"]])
      + pilihanTetapan("penasihat", "Penasihat strategi", [[true, "Papar"], [false, "Sembunyi"]], "3 cadangan langkah setiap minggu di menu Utama.");
    return h.replace(`<p class="kecil">🌐 Bahasa: Bahasa Melayu (bahasa Inggeris akan datang).</p>`, "").replace(`<div class="baris"><button class="kedua" onclick="TETAPAN={...TETAPAN_ASAL}`, x + `<div class="baris"><button class="kedua" onclick="TETAPAN={...TETAPAN_ASAL}`);
  };
  const _mi = menuInfo;
  menuInfo = function menuInfo__meta() { return _mi.apply(this, arguments) + kadEnsiklopedia(); };
  terapTetapan();
  // render: terjemahan & aria-live
  const _r = render;
  render = function render__meta() { const x = _r.apply(this, arguments); try { terjemah(document.body); } catch (e) { /* abai */ } return x; };
  const _toast = toast;
  toast = function toast__meta(m) { _toast.apply(this, arguments); const t = document.querySelectorAll(".toast"); const el = t[t.length - 1]; if (el) { el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); } };
  // bunyi pada log
  const _log = log;
  log = function log__meta(t, jenis = "") { const r = _log.apply(this, arguments); try { if (/penting/.test(jenis)) bunyi("penting"); else if (/baik/.test(jenis)) bunyi("baik"); else if (/buruk/.test(jenis)) bunyi("buruk"); } catch (e) { /* abai */ } return r; };
  // minggu: cabaran, rekod, presiden, yayasan, giliran
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__meta(...a) {
    if (S && S.giliran?.tangguh && !_kiraJalan) { tukarGiliran(); return; }
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w && !S.tamat) {
      const M = metaS(), t = tarikh();
      nilaiCabaran(); kemasRekod();
      M.presHub = clamp(M.presHub + (55 - M.presHub) * 0.01, 0, 100);
      if (t.bulan !== tarikh(S.minggu - 1).bulan && !S.presiden && gab() !== "BEBAS") tambahPengaruh((M.presHub - 50) / 100);
      if (M.yayasan && t.bulan === 6 && t.bulan !== tarikh(S.minggu - 1).bulan) { if (S.integ < 40 && Math.random() < 0.4) { _int(-3); _vir(-2); log(`🔍 Audit tahunan ${M.yayasan.nama} menemui ketidakpatuhan; SPRM membuka siasatan.`, "buruk penting"); } else { M.yayasan.reputasi = clamp(M.yayasan.reputasi + 2, 0, 100); kesanSemua(M.yayasan.reputasi / 2000); } }
      if (S.giliran) { if (typeof _langkauJalan !== "undefined" && _langkauJalan) S.giliran.tangguhBulan = true; else if (_kiraJalan || document.querySelector(".modal")) S.giliran.tangguh = true; else tukarGiliran(); }
    }
    return r;
  };
  // keputusan anak didik selepas pilihan raya
  const _sp = selesaiPRN;
  selesaiPRN = function selesaiPRN__meta() { const r = _sp.apply(this, arguments); try { keputusanDidik(); } catch (e) { /* abai */ } return r; };
  // Utama: penasihat & cabaran
  const _vu = vUtama;
  vUtama = function vUtama__meta() { return kadPenasihat() + _vu.apply(this, arguments) + kadCabaran(); };
  // Saya: subtab Kerjaya+
  const _vs = vSaya;
  vSaya = function vSaya__meta() {
    const _st = subTab;
    subTab = function subTab__meta(k, L) { return _st.call(this, k, k === "saya" ? [...L, ["kerjaya", "🧭 Kerjaya+", () => kadMemoir() + kadProfil() + kadStatKarier() + kadPresiden() + kadDidik() + kadSaudara() + kadYayasan() + kadRekod() + kadDuaPemain()]] : L); };
    try { return _vs.apply(this, arguments); } finally { subTab = _st; }
  };
  // Skrin mula: latar belakang (106) & mod 2 pemain
  const pasangLatar = () => {
    const b = document.querySelector('button.besar[onclick^="gameBaru"]');
    if (b && !document.querySelector("#f-latar")) b.insertAdjacentHTML("beforebegin", `<h3>Latar belakang watak</h3><label>Kerjaya sebelum politik <select id="f-latar"><option value="">— Tiada —</option>${Object.entries(LATAR).map(([k, L]) => `<option value="${k}">${L.nama}: ${L.teks}</option>`).join("")}</select></label>`);
  };
  const _rm = renderMula;
  renderMula = function renderMula__meta() { const r = _rm.apply(this, arguments); pasangLatar(); try { terjemah(document.body); } catch (e) { /* abai */ } return r; };
  pasangLatar(); document.addEventListener("DOMContentLoaded", pasangLatar);
  const _gb = gameBaru;
  gameBaru = async function () {
    const lt = document.querySelector("#f-latar")?.value || "";
    const r = await _gb.apply(this, arguments);
    if (S && lt && LATAR[lt]) { metaS().latar = lt; try { LATAR[lt].k(); } catch (e) { /* abai */ } log(`🎓 Latar belakang: ${LATAR[lt].nama} (${LATAR[lt].teks}).`, "penting"); }
    if (S && localStorage.getItem("gpm_giliran_tunggu")) { localStorage.removeItem("gpm_giliran_tunggu"); S.giliran = { pemain: "B" }; localStorage.setItem(GILIR_KUNCI("B"), JSON.stringify(S)); log("👥 Mod 2 pemain bermula: anda Pemain 2.", "penting"); }
    if (S) { cabaranBaru(); simpan(); render(); }
    return r;
  };
}
