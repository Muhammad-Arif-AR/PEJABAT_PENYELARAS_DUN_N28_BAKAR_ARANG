// ============================================================
// BELANJAWAN NEGERI PENUH (Menteri Besar / Ketua Menteri / Premier)
// MB menyediakan belanjawan negeri setiap September–Oktober: agihan perbelanjaan,
// kadar cukai tanah & premium, tahap eksploitasi sumber asli, dan defisit/lebihan.
// Dibentang dan diundi di DUN. Kesan: rizab negeri, pertumbuhan, sokongan ikut kaum,
// dan peruntukan ADUN / dana Exco tahun berikutnya.
// Angka dalam RM juta, anggaran untuk game.
// ============================================================
const SAIZ_BAJET_NEGERI = { // anggaran saiz belanjawan tahunan (RM juta)
  perlis: 400, kedah: 1400, kelantan: 1300, terengganu: 1800, "pulau-pinang": 1000, perak: 1400, pahang: 1500,
  selangor: 2500, "negeri-sembilan": 900, melaka: 800, johor: 1900, sabah: 6000, sarawak: 12000,
};
const BAJET_NEGERI_KAT = [ // bahagian (%) daripada saiz belanjawan
  { id: "infra", nama: "Infrastruktur & jalan negeri", bhg: 14, rakyat: 3 },
  { id: "kebajikan", nama: "Kebajikan (warga emas, ibu tunggal, OKU)", bhg: 8, rakyat: 6 },
  { id: "agama", nama: "Pendidikan & hal ehwal agama Islam (untuk umat Islam sahaja)", bhg: 9, rakyat: 5 },
  { id: "perumahan", nama: "Perumahan mampu milik", bhg: 5, rakyat: 4 },
  { id: "pertanian", nama: "Pertanian & pembangunan luar bandar", bhg: 6, rakyat: 4 },
  { id: "pelancongan", nama: "Pelancongan & kebudayaan", bhg: 3, rakyat: 1 },
  { id: "usahawan", nama: "Usahawan, PKS & belia", bhg: 4, rakyat: 2 },
  { id: "air", nama: "Bekalan air & alam sekitar", bhg: 6, rakyat: 3 },
  { id: "adun", nama: "Peruntukan ADUN & dana Exco", bhg: 5, rakyat: 1 },
];
const TETAP_NEGERI = 0.4; // emolumen & pentadbiran: 40% daripada saiz belanjawan
const HASIL_NEGERI = { tanah: 0.35, sumber: 0.25, geran: 0.25, lain: 0.06 };
// GLC negeri (perbadanan kemajuan negeri, syarikat pelaburan negeri): dividen wajib 30%–70% daripada keuntungan
function untungGLCNegeri() { const n = negeriB(); return Math.round(n.B * 0.15 * (1 + (n.pertumbuhan - 3.5) / 20) * (typeof faktorGLC === "function" ? faktorGLC("negeri") : 1)); }
function glcNegeri(d) { return clamp(d.glc ?? negeriB().glc ?? 40, GLC_MIN, GLC_MAX); } // ikut bahagian saiz belanjawan

const J = (x) => `RM${Math.round(x).toLocaleString()}j`; // RM juta
function adaBajetNegeri() { return !!SAIZ_BAJET_NEGERI[S.kerusi.nid] && jenisKerusi() === "dun"; }
function negeriB() {
  const nid = S.kerusi.nid;
  if (!S.negeriBajet || S.negeriBajet.nid !== nid) {
    const B = SAIZ_BAJET_NEGERI[nid] || 1000;
    S.negeriBajet = { nid, B, rizab: Math.round(B * 0.5), tanah: 100, sumber: 100, kepuasan: 50, gandaAdun: 1, pertumbuhan: 3.5, tahun: 0, gagal: 0, draf: null, sejarah: [] };
  }
  S.negeriBajet.glc ??= 40;
  return S.negeriBajet;
}
function gandaAdunNegeri() { return adaBajetNegeri() ? negeriB().gandaAdun || 1 : 1; }
function selarasPusat() { return S.kerajaan.some((g) => kerajaanPusat().includes(g)); }
function musimBajetNegeri() { const t = tarikh(); return [9, 10].includes(t.bulan) && negeriB().tahun !== t.tahun + 1; }
function drafBajetNegeri() {
  const n = negeriB();
  if (!n.draf || n.draf.untuk !== tarikh().tahun + 1) {
    const ak = n.sejarah[0]?.agihan;
    n.draf = { untuk: tarikh().tahun + 1, agihan: Object.fromEntries(BAJET_NEGERI_KAT.map((c) => [c.id, ak?.[c.id] ?? Math.round((n.B * c.bhg) / 100)])), tanah: n.tanah, sumber: n.sumber, glc: n.glc };
  }
  return n.draf;
}
function kiraBajetNegeri(d) {
  const n = negeriB(), B = n.B;
  const tetap = Math.round(B * TETAP_NEGERI);
  const pilih = BAJET_NEGERI_KAT.reduce((a, c) => a + (+d.agihan[c.id] || 0), 0);
  const belanja = tetap + pilih;
  const naikTanah = (d.tanah - 100) / 100, naikSumber = (d.sumber - 100) / 100;
  const geranGanda = selarasPusat() ? 1 : 0.7; // negeri pembangkang menerima geran Persekutuan lebih kecil
  const hasil = Math.round(B * (HASIL_NEGERI.tanah * (1 + (naikTanah > 0 ? naikTanah * 0.7 : naikTanah)) + HASIL_NEGERI.sumber * (d.sumber / 100) + HASIL_NEGERI.geran * geranGanda + HASIL_NEGERI.lain)) + Math.round(untungGLCNegeri() * glcNegeri(d) / 100);
  const untung = untungGLCNegeri(), dividen = Math.round(untung * glcNegeri(d) / 100);
  const baki = hasil - belanja, bakiPct = (baki / B) * 100;
  const dlt = Object.fromEntries(BAJET_NEGERI_KAT.map((c) => { const a = (B * c.bhg) / 100; return [c.id, (d.agihan[c.id] - a) / a]; }));
  let rakyat = BAJET_NEGERI_KAT.reduce((a, c) => a + c.rakyat * dlt[c.id], 0) - naikTanah * (naikTanah > 0 ? 12 : 7);
  const alam = Math.max(0, naikSumber) * 10; // pembalakan & pasir berlebihan: banjir, pencemaran
  rakyat -= alam;
  const rizabBaru = n.rizab + baki;
  if (rizabBaru < 0) rakyat -= Math.min(6, (-rizabBaru / B) * 20); // negeri berhutang
  const pertumbuhan = 3.5 + dlt.infra * 1.2 + dlt.usahawan * 1 + dlt.pelancongan * 0.6 + dlt.pertanian * 0.5 + naikSumber * 0.8 - Math.max(0, naikTanah) * 1.5 - (glcNegeri(d) - 40) * 0.03;
  const kaum = {
    melayu: clamp(dlt.agama * 4 + dlt.pertanian * 3 + dlt.kebajikan * 2 + rakyat * 0.12, -6, 6),
    cina: clamp(dlt.usahawan * 3 + dlt.infra * 2 + dlt.pelancongan * 2 - naikTanah * 4 + rakyat * 0.1, -6, 6),
    india: clamp(dlt.kebajikan * 3 + dlt.perumahan * 3 + rakyat * 0.12, -6, 6),
  };
  return { untung, dividen, tetap, pilih, belanja, hasil, baki, bakiPct, rakyat, alam, rizabBaru, pertumbuhan, kaum, geranGanda, gandaAdun: clamp(1 + dlt.adun, 0.5, 1.6) };
}
function ubahBajetNegeri(jenis, id, v) {
  const d = drafBajetNegeri();
  if (jenis === "agihan") d.agihan[id] = Math.round(+v); else d[id] = +v;
  const el = document.getElementById("bjn-ringkas"); if (el) el.innerHTML = ringkasBajetNegeri(d);
  const lbl = document.getElementById("bjn-" + id); if (lbl) lbl.textContent = jenis === "agihan" ? `${J(Math.round(+v))}` : `${v}%`;
  simpan();
}
function ringkasBajetNegeri(d) {
  const k = kiraBajetNegeri(d), b = (a, v, c = "") => `<div class="baris-s"><span>${a}</span><b class="${c}">${v}</b></div>`;
  return b(`Emolumen & pentadbiran (tetap)`, `${J(k.tetap)}`) + b("Perbelanjaan pilihan", `${J(k.pilih)}`) + b("<b>Jumlah belanjawan</b>", `${J(k.belanja)}`)
    + b(`Anggaran hasil negeri${k.geranGanda < 1 ? " (geran Persekutuan dikurangkan: kerajaan negeri bukan sekutu Persekutuan)" : ""}`, `${J(k.hasil)}`) + b(`<span class="kecil">· termasuk dividen GLC negeri ${glcNegeri(d)}% daripada keuntungan ${J(k.untung)}</span>`, `<span class="kecil">${J(k.dividen)}</span>`)
    + b(k.baki >= 0 ? "Lebihan" : "Defisit", `${J(Math.abs(k.baki))} (${k.bakiPct.toFixed(1)}%)`, k.baki >= 0 ? "hijau" : "merah")
    + b("Rizab negeri selepas belanjawan", `${J(k.rizabBaru)}`, k.rizabBaru < 0 ? "merah" : "")
    + b("Jangkaan pertumbuhan ekonomi negeri", `${k.pertumbuhan.toFixed(1)}%`)
    + b("Reaksi rakyat", `${k.rakyat >= 0 ? "+" : ""}${k.rakyat.toFixed(1)}`, k.rakyat >= 0 ? "hijau" : "merah")
    + `<p class="kecil">Kesan ikut kaum: Melayu ${k.kaum.melayu.toFixed(1)}, Cina ${k.kaum.cina.toFixed(1)}, India ${k.kaum.india.toFixed(1)}. Peruntukan ADUN & dana Exco tahun depan ×${k.gandaAdun.toFixed(2)}.${k.alam ? ` Eksploitasi sumber asli berlebihan: rakyat bimbang banjir & pencemaran (−${k.alam.toFixed(1)}).` : ""}</p>`;
}
function peluangLulusBajetNegeri(k) { return clamp(96 + k.rakyat * 1.5 - Math.max(0, -k.bakiPct - 10) * 3 + lvl("pidato") * 0.5, 25, 99); }
function bentangBajetNegeri() {
  if (!S.mb || !adaBajetNegeri() || !musimBajetNegeri()) return;
  const n = negeriB(), d = drafBajetNegeri(), k = kiraBajetNegeri(d), pel = peluangLulusBajetNegeri(k);
  xp("ekonomi", 25); xp("pentadbiran", 15); xp("pidato", 8);
  if (Math.random() * 100 >= pel) {
    n.gagal++; S.pengaruh = clamp(S.pengaruh - 8, 0, 100); kesanSemua(-1);
    log(`📕 Belanjawan Negeri ${S.kerusi.nnama} ${d.untuk} DITOLAK di DUN! Pinda dan bentang semula.`, "buruk penting");
    modal("📕 Belanjawan Negeri Ditolak", `<p>Belanjawan ${d.untuk} <b>ditolak</b> oleh DUN (peluang lulus ${Math.round(pel)}%). Reaksi rakyat ${k.rakyat.toFixed(1)}.</p><p>Pengaruh anda jatuh. Pinda belanjawan dan bentang semula sebelum hujung Oktober.</p>`);
    return simpan(), render();
  }
  laksanaBajetNegeri(d, k, true);
  S.pengaruh = clamp(S.pengaruh + 3 + Math.max(0, k.rakyat) * 0.4, 0, 100);
  kesanKaum(null, k.kaum); kesanSemua(clamp(k.rakyat * 0.15, -2, 2));
  if (d.sumber > 130) { S.integ = clamp(S.integ - (d.sumber - 130) / 10, 0, 100); S.sprm += (d.sumber - 130) / 40; }
  log(`📗 Belanjawan Negeri ${S.kerusi.nnama} ${d.untuk} (${J(k.belanja).replace("j", " juta")}) diluluskan DUN. ${k.baki >= 0 ? "Lebihan" : "Defisit"} RM${Math.abs(k.baki)} juta.`, "baik penting");
  modal(`📗 Belanjawan Negeri ${d.untuk} Diluluskan`, `<p>Belanjawan <b>${J(k.belanja).replace("j", " juta")}</b> yang anda bentangkan sebagai ${esc(gelaranKetua())} <b>diluluskan</b> DUN ${esc(S.kerusi.nnama)}.</p>
    <ul class="kecil"><li>Hasil ${J(k.hasil)} · ${k.baki >= 0 ? "lebihan" : "defisit"} ${J(Math.abs(k.baki))} · rizab kini ${J(n.rizab)}</li><li>Cukai tanah & premium ${d.tanah}% · sumber asli ${d.sumber}%</li><li>Reaksi rakyat ${k.rakyat >= 0 ? "+" : ""}${k.rakyat.toFixed(1)}</li><li>Peruntukan ADUN & dana Exco tahun depan ×${k.gandaAdun.toFixed(2)}</li>${d.sumber > 130 ? `<li class="merah">Eksploitasi sumber asli tinggi: integriti anda dipersoal</li>` : ""}</ul>`);
  simpan(); render();
}
function laksanaBajetNegeri(d, k, pemain) {
  const n = negeriB();
  n.rizab = Math.round(n.rizab + k.baki);
  n.pertumbuhan = +(k.pertumbuhan + (Math.random() - 0.5)).toFixed(1);
  n.B = Math.round(n.B * (1 + (n.pertumbuhan + 2) / 100)); // belanjawan negeri berkembang ikut ekonomi & inflasi
  n.tanah = d.tanah; n.sumber = d.sumber; n.glc = glcNegeri(d); n.gandaAdun = k.gandaAdun; n.tahun = d.untuk; n.gagal = 0;
  n.kepuasan = clamp(n.kepuasan + k.rakyat * 0.8, 0, 100);
  n.sejarah.unshift({ tahun: d.untuk, oleh: pemain ? "anda" : gelaranKetua(), belanja: k.belanja, hasil: k.hasil, baki: k.baki, rakyat: +k.rakyat.toFixed(1), agihan: { ...d.agihan } });
  n.sejarah = n.sejarah.slice(0, 6);
}
function semakBelanjawanNegeri() {
  if (!adaBajetNegeri()) return;
  const n = negeriB(), t = tarikh();
  if (t.bulan === 11 && n.tahun !== t.tahun + 1) {
    if (S.mb) { S.pengaruh = clamp(S.pengaruh - 6, 0, 100); log(`⚠️ Anda tidak membentang Belanjawan Negeri ${t.tahun + 1}. Belanjawan sementara diluluskan.`, "buruk"); }
    const d = { untuk: t.tahun + 1, agihan: Object.fromEntries(BAJET_NEGERI_KAT.map((c) => [c.id, Math.round((n.B * c.bhg / 100) * (1 + (Math.random() - 0.4) * 0.1))])), tanah: n.tanah, sumber: n.sumber, glc: n.glc };
    const k = kiraBajetNegeri(d);
    laksanaBajetNegeri(d, k, false);
    if (S.adun) log(`📊 Belanjawan Negeri ${S.kerusi.nnama} ${d.untuk} (${J(k.belanja).replace("j", " juta")}) dibentang ${gelaranKetua()} dan diluluskan DUN.`);
  }
}
function kadBelanjawanNegeri() {
  if (!adaBajetNegeri()) return "";
  const n = negeriB(), b = (a, v, c = "") => `<div class="baris-s"><span>${a}</span><b class="${c}">${v}</b></div>`;
  let h = `<section class="kad"><h3>🏛️ Kewangan & Belanjawan Negeri ${esc(S.kerusi.nnama)}</h3>`
    + b("Saiz belanjawan tahunan", `RM${n.B.toLocaleString()} juta`) + b("Rizab negeri", `RM${n.rizab.toLocaleString()} juta`, n.rizab < 0 ? "merah" : "")
    + b("Pertumbuhan ekonomi negeri", `${n.pertumbuhan}%`) + b("Cukai tanah & premium / sumber asli", `${n.tanah}% / ${n.sumber}%`) + b("Dividen GLC negeri", `${n.glc}% daripada keuntungan ~${J(untungGLCNegeri())}`)
    + b("Peruntukan ADUN & dana Exco", `×${(n.gandaAdun || 1).toFixed(2)}`) + b("Kepuasan rakyat negeri", `${Math.round(n.kepuasan)}/100`);
  if (n.sejarah.length) h += `<p class="kecil">Belanjawan lepas: ${n.sejarah.slice(0, 3).map((x) => `${x.tahun} ${J(x.belanja)}, ${x.baki >= 0 ? "lebihan" : "defisit"} ${J(Math.abs(x.baki))} (${esc(x.oleh)})`).join(" · ")}</p>`;
  if (!S.mb) return h + `<p class="kecil">Belanjawan Negeri disediakan dan dibentang oleh ${esc(gelaranKetua())} setiap tahun (September–Oktober). Exco boleh menghantar cadangan portfolio pada Oktober.</p></section>`;
  if (!musimBajetNegeri()) return h + `<p class="kecil">👑 Sebagai ${esc(gelaranKetua())}, anda menyediakan dan membentang Belanjawan Negeri pada <b>September–Oktober</b> setiap tahun.</p></section>`;
  const d = drafBajetNegeri(), k = kiraBajetNegeri(d);
  h += `<h3>👑 Draf Belanjawan Negeri ${d.untuk}</h3><p class="kecil">Agih perbelanjaan (RM juta), tetapkan cukai tanah & premium dan tahap eksploitasi sumber asli (balak, pasir, lombong), kemudian bentang di DUN.${n.gagal ? ` <b class="merah">Ditolak ${n.gagal} kali: pinda sebelum bentang semula.</b>` : ""}</p>`;
  h += BAJET_NEGERI_KAT.map((c) => { const a = (n.B * c.bhg) / 100; return `<div class="baris-s"><span>${esc(c.nama)}</span><b id="bjn-${c.id}">${J(d.agihan[c.id])}</b></div><input type="range" style="width:100%" min="${Math.round(a * 0.5)}" max="${Math.round(a * 1.6)}" step="1" value="${d.agihan[c.id]}" oninput="ubahBajetNegeri('agihan','${c.id}',this.value)">`; }).join("");
  h += `<h3>Hasil negeri</h3><div class="baris-s"><span>Dividen GLC negeri <span class="kecil">(wajib ${GLC_MIN}–${GLC_MAX}% daripada keuntungan ${J(untungGLCNegeri())})</span></span><b id="bjn-glc">${glcNegeri(d)}%</b></div><input type="range" style="width:100%" min="${GLC_MIN}" max="${GLC_MAX}" step="1" value="${glcNegeri(d)}" oninput="ubahBajetNegeri('hasil','glc',this.value)"><div class="baris-s"><span>Cukai tanah & premium <span class="kecil">(50–200%, asal 100%)</span></span><b id="bjn-tanah">${d.tanah}%</b></div><input type="range" style="width:100%" min="50" max="200" step="5" value="${d.tanah}" oninput="ubahBajetNegeri('hasil','tanah',this.value)">
    <div class="baris-s"><span>Eksploitasi sumber asli <span class="kecil">(0–200%; melebihi 130% menjejaskan integriti)</span></span><b id="bjn-sumber">${d.sumber}%</b></div><input type="range" style="width:100%" min="0" max="200" step="5" value="${d.sumber}" oninput="ubahBajetNegeri('hasil','sumber',this.value)">`;
  h += `<div id="bjn-ringkas">${ringkasBajetNegeri(d)}</div><button onclick="bentangBajetNegeri()">🏛️ Bentang Belanjawan Negeri ${d.untuk} di DUN · lulus ~${Math.round(peluangLulusBajetNegeri(k))}%</button>`;
  return h + `</section>`;
}
