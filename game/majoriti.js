// ============================================================
// SOKONGAN MAJORITI
// Jawatan Pengerusi gabungan, Perdana Menteri dan Menteri Besar
// tidak semestinya milik parti terkuat atau Presiden parti. Sesiapa yang layak boleh
// memegangnya dengan syarat mendapat sokongan majoriti (contohnya parti mengangkat teknokrat).
// ============================================================
const KOS_LOBI_MAJORITI = { gab: 3000, pm: 10000, tpm: 6000, mb: 5000 };
const CUBA_MAJORITI = 2; // cubaan lobi setiap blok, setiap penggal

function pemenangKerusi(undi) { return undi ? Object.keys(undi).sort((a, b) => undi[b] - undi[a])[0] : null; }
function partiBlok(blok) {
  const ids = PARTI.filter((p) => p.gab === blok).map((p) => p.id);
  if (S.partiBaru?.lulus && S.partiBaru.gab === blok && !ids.includes(S.partiBaru.id)) ids.push(S.partiBaru.id);
  return ids;
}
// Agih kerusi yang dimenangi setiap gabungan kepada parti komponennya (ikut kekuatan & kaum kerusi)
function agihKerusi(senarai) {
  const pecah = {}, blokGab = {};
  senarai.forEach(({ blok, kaum }) => {
    const ids = blok === "LAIN" ? [] : partiBlok(blok);
    if (!ids.length) { pecah.LAIN = (pecah.LAIN || 0) + 1; blokGab.LAIN = "LAIN"; return; }
    const w = ids.map((id) => { const k = KEKUATAN_PARTI[id] || { kerusi: 0, kaum: "campur" }; return (k.kerusi + 1) * padanKaum(k.kaum, kaum); });
    const tot = w.reduce((a, b) => a + b, 0) || 1;
    ids.forEach((id, i) => { pecah[id] = (pecah[id] || 0) + w[i] / tot; blokGab[id] = blok; });
  });
  // Pembundaran baki terbesar supaya jumlah kerusi tepat
  const jumlah = senarai.length, ids = Object.keys(pecah);
  const bulat = ids.map((id) => ({ id, n: Math.floor(pecah[id]), baki: pecah[id] % 1 }));
  let lebih = jumlah - bulat.reduce((a, b) => a + b.n, 0);
  bulat.sort((a, b) => b.baki - a.baki).forEach((b) => { if (lebih > 0) { b.n++; lebih--; } });
  return bulat.filter((b) => b.n > 0).map((b) => ({ id: b.id, nama: b.id === "LAIN" ? "Bebas & lain-lain" : b.id, kerusi: b.n, gab: blokGab[b.id] })).sort((a, b) => b.kerusi - a.kerusi);
}
const _cacheDewan = {};
// Pemenang kerusi: keputusan pilihan raya dalam permainan (jika ada), atau keputusan sebenar terkini
function pemenangSemasa(key, undi) { return S.nas?.kerusi?.[key] || pemenangKerusi(undi); }
function dewanRakyat() {
  return (_cacheDewan.pr ??= agihKerusi(MALAYSIA.flatMap((n) => n.parlimen.filter((p) => p.pru?.undi || S.nas?.kerusi?.[`P|${n.id}|${p.kod}`]).map((p) => ({ blok: pemenangSemasa(`P|${n.id}|${p.kod}`, p.pru?.undi), kaum: p.kaum })))));
}
function dewanNegeri() {
  const nid = S.kerusi.nid;
  return (_cacheDewan["n_" + nid] ??= agihKerusi(MALAYSIA.find((n) => n.id === nid).parlimen.flatMap((p) => (p.dun || []).filter((d) => d.prn?.undi || S.nas?.kerusi?.[`D|${nid}|${p.kod}|${d.kod}`]).map((d) => ({ blok: pemenangSemasa(`D|${nid}|${p.kod}|${d.kod}`, d.prn?.undi), kaum: d.kaum })))));
}
const NAMA_MAJORITI = { pm: "Perdana Menteri", tpm: "Timbalan Perdana Menteri", mb: null, gab: null };
function namaJawMajoriti(jaw) { return jaw === "mb" ? `${gelaranKetua()} ${S.kerusi.nnama}` : jaw.startsWith("gab_") ? namaGab(jaw.slice(4)) : NAMA_MAJORITI[jaw]; }

// Blok pengundi bagi setiap jawatan
function blokMajoriti(jaw) {
  if (jaw.startsWith("gab_")) {
    const blok = kekuatanGab(jaw.slice(4)).map((x) => ({ id: x.id, nama: x.id, kerusi: +x.pct.toFixed(1), gab: gab() }));
    return { blok, jumlah: 100, perlu: 50.1, unit: "%" };
  }
  let blok = jaw === "mb" ? dewanNegeri() : dewanRakyat();
  // PM / MB dipilih daripada gabungan yang sudah membentuk kerajaan: perlu sokongan majoriti wakil rakyat kerajaan
  const k = jaw === "mb" ? juris(S.kerusi.nid)?.kerajaan || [] : kerajaanPusat();
  if (k.length) blok = blok.filter((b) => k.includes(b.gab));
  const jumlah = blok.reduce((a, b) => a + b.kerusi, 0);
  return { blok, jumlah, perlu: Math.floor(jumlah / 2) + 1, unit: " kerusi" };
}
function kunciMajoriti(jaw) { return jaw.startsWith("gab_") ? `${S.pemilihan}|${gab()}` : `${juris(jaw === "mb" ? S.kerusi.nid : "pusat")?.mula ?? S.prn}`; }
function rekMajoriti(jaw) {
  S.majoriti ??= {};
  const k = kunciMajoriti(jaw);
  if (S.majoriti[jaw]?.kunci !== k) S.majoriti[jaw] = { kunci: k, sokong: {}, cuba: {} };
  return S.majoriti[jaw];
}
// Siapa yang layak berusaha mendapatkan sokongan majoriti
function sebabTakLayakMajoriti(jaw) {
  if (!adaParti() || gab() === "BEBAS") return "perlu parti dalam gabungan";
  if (jaw.startsWith("gab_")) {
    const r = S.gabKerusi?.[jaw.slice(4)];
    if (!r) return "tiada gabungan";
    if (r.pemain) return "anda sudah Pengerusi";
    if (!r.dicalon) return `anda belum dicalonkan oleh ${pencalonGab(jaw.slice(4))}`;
    return null;
  }
  if (jaw === "pm" || jaw === "mb") {
    const id = jaw === "mb" ? S.kerusi.nid : "pusat";
    if (nasional().runding?.[id]) return "kerajaan belum terbentuk: rundingan gabungan sedang berlangsung";
    const k = juris(id)?.kerajaan || [];
    if (!k.includes(gab())) return `${gab()} bukan sebahagian daripada kerajaan (${k.join(" + ") || "-"})`;
  }
  if (jaw === "mb") { if (!(S.adun && jenisKerusi() === "dun")) return "perlu menjadi ADUN"; if (S.mb) return `anda sudah ${gelaranKetua()}`; return null; }
  if (!mp()) return "perlu menjadi Ahli Parlimen";
  if (kabinet() === "pm") return "anda sudah Perdana Menteri";
  if (jaw === "tpm") { if (!kerajaanPusatKita()) return "parti anda bukan Kerajaan Persekutuan"; if (kabinet() === "tpm") return "anda sudah TPM"; }
  return null;
}
function blokSendiri(jaw, b) { return jaw.startsWith("gab_") ? b.id === S.parti || b.id === parti().id : b.id === parti().id; }
// Peluang satu blok menyokong anda
function peluangBlok(jaw, b) {
  const ada = (x) => (x ? 1 : 0), m = rekMajoriti(jaw);
  if (blokSendiri(jaw, b)) {
    if (jaw.startsWith("gab_")) return 100; // pencalonan = sokongan parti sendiri
    const kanan = jaw === "mb" ? ada(ketuaNegeri()) * 35 + ada(S.lantik?.negeri) * 10 : ada(S.pjPusat || S.lantik?.pusat) * 15;
    return clamp(30 + S.pengaruh * 0.45 + lvl("rangkaian") * 3 + lvl("pidato") * 2 + (lvl("rundingan") - 1) * 2 + ada(S.presiden) * 40 + kanan, 5, 95);
  }
  const jum = blokMajoriti(jaw).jumlah || 1, bahagian = (b.kerusi / jum) * 100;
  const sokongPct = (jumlahSokong(jaw) / jum) * 100; // kesan "bandwagon"
  return clamp(20 + lvl("rangkaian") * 4 + S.pengaruh * 0.35 + (b.gab === gab() ? 12 : -15) - bahagian * 0.3 + Math.min(15, sokongPct * 0.3) + (S.integ - 50) * 0.1 + (lvl("rundingan") - 1) * 2.5 - (m.cuba[b.id] || 0) * 5, 5, 90);
}
function jumlahSokong(jaw) {
  const m = S.majoriti?.[jaw]; if (!m) return 0;
  return blokMajoriti(jaw).blok.filter((b) => m.sokong[b.id] || (jaw.startsWith("gab_") && blokSendiri(jaw, b))).reduce((a, b) => a + b.kerusi, 0);
}
function lobiBlok(jaw, id) {
  if (sebabTakLayakMajoriti(jaw)) return;
  const m = rekMajoriti(jaw), b = blokMajoriti(jaw).blok.find((x) => x.id === id);
  if (!b || m.sokong[id] || (m.cuba[id] || 0) >= CUBA_MAJORITI) return;
  const kos = KOS_LOBI_MAJORITI[jaw.startsWith("gab_") ? "gab" : jaw];
  if (!bayar(kos, "sendiri")) return render();
  const pel = peluangBlok(jaw, b);
  m.cuba[id] = (m.cuba[id] || 0) + 1; xp("rangkaian", 10); xp("rundingan", 10);
  if (Math.random() * 100 < pel) {
    m.sokong[id] = true; S.pengaruh = clamp(S.pengaruh + 1, 0, 100);
    log(`✍️ ${b.nama} (${b.kerusi}${blokMajoriti(jaw).unit}) menyatakan sokongan kepada anda sebagai ${namaJawMajoriti(jaw)}.`, "baik");
    toast(`${b.nama} menyokong anda!`);
  } else {
    log(`❌ ${b.nama} belum bersedia menyokong anda sebagai ${namaJawMajoriti(jaw)}.`, "buruk");
    toast(`${b.nama} menolak${(m.cuba[id] || 0) < CUBA_MAJORITI ? " — boleh cuba sekali lagi" : ""}.`);
  }
  simpan(); render();
}
// Serah akuan sokongan apabila majoriti dicapai
function akuanMajoriti(jaw) {
  if (sebabTakLayakMajoriti(jaw)) return;
  const { blok, perlu, unit } = blokMajoriti(jaw), m = rekMajoriti(jaw), n = jumlahSokong(jaw);
  if (n < perlu) return toast("Sokongan belum mencukupi.");
  const penyokong = blok.filter((b) => m.sokong[b.id] || blokSendiri(jaw, b));
  const gabs = [...new Set([gab(), ...penyokong.map((b) => b.gab).filter((g) => g && g !== "LAIN" && g !== "BEBAS")])];
  const nama = namaJawMajoriti(jaw);
  if (jaw.startsWith("gab_")) {
    const lv = jaw.slice(4), r = S.gabKerusi[lv];
    r.parti = parti().id; r.pemain = true; r.rundingan = false; S.pengaruh = clamp(S.pengaruh + 4, 0, 100);
    log(`🤝 Mesyuarat ${gab()} memilih anda sebagai ${nama} dengan sokongan ${n.toFixed(0)}%.`, "baik penting");
    modal("🤝 Mesyuarat Gabungan", `<p>Dengan sokongan <b>${n.toFixed(0)}%</b> (${penyokong.map((b) => esc(b.id)).join(", ")}), anda dipilih sebagai <b>${esc(nama)}</b> walaupun parti anda tidak semestinya yang terkuat.</p><p>Elaun tambahan ${RM(ELAUN_GABUNGAN[lv])} seminggu.</p>`);
  } else if (jaw === "pm") {
    S.kerajaan = gabs; juris("pusat").kerajaan = [...gabs];
    S.kabinet = { ...(S.kabinet || {}), jaw: "pm", kem: [], dana: 0, khas: 0, semak: S.minggu + 52, cuba: false };
    S.kabinet.khas = danaKhas(); S.pengaruh = clamp(S.pengaruh + 20, 0, 100);
    log(`🏛️ Anda mengangkat sumpah sebagai Perdana Menteri dengan sokongan ${n} daripada ${blokMajoriti(jaw).jumlah} Ahli Parlimen. Kerajaan: ${gabs.join(" + ")}.`, "baik penting");
    modal("🏛️ Perdana Menteri", `<p>Yang di-Pertuan Agong berpuas hati anda mendapat sokongan majoriti Dewan Rakyat (<b>${n}/${blokMajoriti(jaw).jumlah}</b>) dan melantik anda sebagai <b>Perdana Menteri</b>.</p><ul class="kecil"><li>Penyokong: ${penyokong.map((b) => `${esc(b.nama)} (${b.kerusi})`).join(", ")}</li><li>Kerajaan Persekutuan kini: <b>${esc(gabs.join(" + "))}</b></li><li>Elaun tambahan ${RM(GAJI_KERAJAAN.pm)}/mgg dan peruntukan khas ${RM(PERUNTUKAN.pm)} setahun</li></ul>`);
  } else if (jaw === "tpm") {
    const kem = S.kabinet?.kem?.length ? S.kabinet.kem.slice(0, 1) : pilihKementerian(1);
    S.kabinet = { ...(S.kabinet || {}), jaw: "tpm", kem, dana: 0, khas: 0, semak: S.kabinet?.semak || S.minggu + 52, cuba: false };
    S.kabinet.dana = danaKabinet(); S.kabinet.khas = danaKhas(); S.pengaruh = clamp(S.pengaruh + 14, 0, 100);
    log(`🏛️ Dengan sokongan majoriti Ahli Parlimen kerajaan (${n}/${blokMajoriti(jaw).jumlah}), anda dilantik ${gelaranKabinet()}.`, "baik penting");
    modal("🏛️ Timbalan Perdana Menteri", `<p>Perdana Menteri menerima desakan majoriti Ahli Parlimen kerajaan (<b>${n}/${blokMajoriti(jaw).jumlah}</b>) dan melantik anda sebagai <b>${esc(gelaranKabinet())}</b>.</p><p class="kecil">Elaun tambahan ${RM(GAJI_KERAJAAN.tpm)}/mgg, peruntukan khas ${RM(PERUNTUKAN.tpm)} dan dana kementerian ${RM(PERUNTUKAN.menteri)} setahun.</p>`);
  } else if (jaw === "mb") {
    S.kerajaan = gabs; juris(S.kerusi.nid).kerajaan = [...gabs]; S.mb = true; S.exco = ["Kewangan", "Tanah", "Pelaburan"]; S.danaNegeri = danaPortfolio();
    if (S.kabinet?.jaw) { S.kabinet.jaw = null; S.kabinet.kem = []; S.kabinet.dana = 0; S.kabinet.khas = 0; }
    S.pengaruh = clamp(S.pengaruh + 15, 0, 100);
    log(`👑 Anda mengangkat sumpah sebagai ${nama} dengan sokongan ${n} daripada ${blokMajoriti(jaw).jumlah} ADUN. Kerajaan Negeri: ${gabs.join(" + ")}.`, "baik penting");
    modal(`👑 ${gelaranKetua()}`, `<p>Ketua Negeri berpuas hati anda mendapat sokongan majoriti DUN (<b>${n}/${blokMajoriti(jaw).jumlah}</b>) dan melantik anda sebagai <b>${esc(nama)}</b>.</p><ul class="kecil"><li>Penyokong: ${penyokong.map((b) => `${esc(b.nama)} (${b.kerusi})`).join(", ")}</li><li>Kerajaan Negeri kini: <b>${esc(gabs.join(" + "))}</b></li><li>Portfolio: ${S.exco.join(", ")} · dana ${RM(S.danaNegeri)} setahun</li><li>Exco/MB tidak boleh memegang jawatan Menteri</li></ul>`);
  }
  S.majoriti[jaw] = { kunci: m.kunci, sokong: {}, cuba: {}, dicapai: true };
  simpan(); render();
}
function kadSokongan(jaw, { ringkas = false } = {}) {
  const sebab = sebabTakLayakMajoriti(jaw), nama = namaJawMajoriti(jaw);
  if (sebab) return ringkas ? "" : `<div class="info-kerusi"><b>${esc(nama)}</b><p class="kecil">Tidak boleh berusaha sekarang: ${esc(sebab)}.</p></div>`;
  const { blok, jumlah, perlu, unit } = blokMajoriti(jaw), m = rekMajoriti(jaw), n = jumlahSokong(jaw);
  const kos = KOS_LOBI_MAJORITI[jaw.startsWith("gab_") ? "gab" : jaw], cukup = n >= perlu;
  const fmt = (x) => (unit === "%" ? x.toFixed(0) + "%" : x);
  let h = `<div class="info-kerusi"><b>${esc(nama)}</b> <span class="kecil">· sokongan ${fmt(n)} / ${unit === "%" ? "perlu lebih 50%" : `${jumlah} (perlu ${perlu})`}</span>`;
  h += `<div class="dm-b">${bar((n / (jumlah || 1)) * 100, cukup ? "#2e7d32" : "#12355b")}</div>`;
  h += blok.map((b) => {
    const sok = m.sokong[b.id] || (jaw.startsWith("gab_") && blokSendiri(jaw, b)), habis = (m.cuba[b.id] || 0) >= CUBA_MAJORITI;
    const butang = sok ? `<span class="hijau">✔ sokong</span>` : habis ? `<span class="kecil">menolak</span>` : `<button class="kecil" onclick="lobiBlok('${jaw}','${b.id}')">Lobi ${RM(kos)} · ~${Math.round(peluangBlok(jaw, b))}%</button>`;
    return `<div class="baris-s"><span>${esc(b.nama)}${blokSendiri(jaw, b) ? " (parti anda)" : ""} <span class="kecil">${b.gab && b.gab !== b.id && b.gab !== "LAIN" ? esc(b.gab) + " · " : ""}${fmt(b.kerusi)}</span></span>${butang}</div>`;
  }).join("");
  h += cukup ? `<button onclick="akuanMajoriti('${jaw}')">✍️ ${jaw.startsWith("gab_") ? "Bawa ke mesyuarat gabungan" : jaw === "tpm" ? "Serah akuan sokongan kepada PM" : jaw === "pm" ? "Menghadap Yang di-Pertuan Agong" : "Menghadap Ketua Negeri"}</button>` : `<p class="kecil">Kumpul sokongan sehingga majoriti. Setiap blok boleh dilobi ${CUBA_MAJORITI} kali sepenggal; sokongan set semula selepas ${jaw.startsWith("gab_") ? "pemilihan parti" : "pilihan raya"}.</p>`;
  return h + `</div>`;
}
function kadMajoriti() {
  const adaDun = MALAYSIA.find((n) => n.id === S.kerusi.nid).parlimen.some((p) => p.dun?.length);
  const jaws = ["pm", "mb"].filter((j) => !(j === "mb" && !adaDun));
  let h = `<section class="kad"><h3>🗳️ Sokongan Majoriti</h3><p class="kecil"><b>Perdana Menteri</b> dan <b>${esc(gelaranKetua())}</b> tidak semestinya Presiden atau Ketua parti terkuat. <b>Langkah 1:</b> selepas pilihan raya, gabungan dengan kerusi terbanyak diberi peluang pertama membentuk kerajaan; jika belum majoriti, ia mengajak gabungan lain bergabung (jika gagal, giliran gabungan kedua terbesar). <b>Langkah 2:</b> mana-mana Ahli Parlimen (atau ADUN untuk ${esc(gelaranKetua())}) boleh dilantik dengan syarat mendapat <b>sokongan majoriti</b>: contohnya parti mengangkat teknokrat sebagai pemimpin. Lobi setiap parti; parti sendiri lebih mudah jika anda berpengaruh. Timbalan Perdana Menteri tidak memerlukan sokongan: ia dilantik terus oleh Perdana Menteri (kad Kabinet).</p>`;
  h += jaws.map((j) => kadSokongan(j)).join("");
  h += `<p class="kecil">* Kerusi setiap parti ialah anggaran daripada keputusan pilihan raya terkini setiap kerusi.</p>`;
  return h + `</section>`;
}
