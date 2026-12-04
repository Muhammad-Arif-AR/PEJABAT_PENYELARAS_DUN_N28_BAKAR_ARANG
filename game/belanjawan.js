// ============================================================
// MENTERI KEWANGAN & BELANJAWAN PERSEKUTUAN (penuh)
// Menteri Kewangan (atau PM / TPM yang memegang portfolio Kewangan) menyediakan
// Belanjawan setiap September–Oktober: agihan perbelanjaan, kadar cukai dan defisit.
// Belanjawan dibentang dan diundi di Dewan Rakyat, kemudian memberi kesan kepada
// ekonomi negara (KDNK, pertumbuhan, inflasi, hutang, penarafan) dan sokongan rakyat.
// Angka ialah anggaran untuk game (RM bilion), berasaskan saiz Belanjawan sebenar ~RM420 bilion.
// ============================================================
const BAJET_KATEGORI = [
  { id: "pendidikan", nama: "Pendidikan & Pendidikan Tinggi", asas: 70, rakyat: 6 },
  { id: "kesihatan", nama: "Kesihatan", asas: 42, rakyat: 6 },
  { id: "keselamatan", nama: "Keselamatan & Pertahanan", asas: 25, rakyat: 1 },
  { id: "infra", nama: "Infrastruktur & Pengangkutan", asas: 30, rakyat: 3 },
  { id: "subsidi", nama: "Subsidi bahan api & barang keperluan", asas: 25, rakyat: 9 },
  { id: "tunai", nama: "Bantuan tunai (STR / SARA)", asas: 15, rakyat: 9 },
  { id: "desa", nama: "Pembangunan luar bandar", asas: 8, rakyat: 4 },
  { id: "ekonomi", nama: "Pelaburan, PKS & ekonomi digital", asas: 8, rakyat: 2 },
  { id: "perumahan", nama: "Perumahan rakyat", asas: 3, rakyat: 3 },
  { id: "belia", nama: "Belia, sukan & budaya", asas: 2, rakyat: 1 },
  { id: "alam", nama: "Alam sekitar & peralihan tenaga", asas: 3, rakyat: 1 },
];
const CUKAI = {
  sst: { nama: "Cukai Jualan & Perkhidmatan (SST)", min: 1, max: 15, asas: 8, hasil: 9, marah: 3 },
  korporat: { nama: "Cukai pendapatan syarikat", min: 1, max: 35, asas: 24, hasil: 4, marah: 0.5 },
  individu: { nama: "Cukai pendapatan individu (kadar tertinggi)", min: 1, max: 40, asas: 30, hasil: 1.5, marah: 1.2 },
};
// Hasil cukai: kenaikan melebihi kadar asas semakin kurang berkesan (pengelakan cukai, pelabur lari)
function hasilCukai(k, v) { const c = CUKAI[k], x = v - c.asas; return x <= 0 ? x * c.hasil : x * c.hasil * (1 - (x / (c.max - c.asas)) * 0.5); }
// Rakyat marah apabila cukai naik; gembira apabila turun, tetapi kesannya lebih kecil
function marahCukai(k, v) { const c = CUKAI[k], x = v - c.asas; return x > 0 ? x * c.marah : x * c.marah * 0.6; }
const PENARAFAN = ["BBB", "BBB+", "A-", "A", "A+"];
function negaraAwal() {
  return { kdnk: 2000, pertumbuhan: 4.4, inflasi: 2.0, hutang: 1300, rating: 2, sst: 8, korporat: 24, individu: 30, kepuasan: 50, tahun: 0, gagal: 0, draf: null, sejarah: [], cadangan: null };
}
function negara() { const n = (S.negara ??= negaraAwal()); n.glc ??= 40; return n; }
// Dividen GLC Persekutuan (Petronas, Khazanah, PNB dan lain-lain): wajib 30%–70% daripada keuntungan
const GLC_MIN = 30, GLC_MAX = 70;
function untungGLC() { const n = negara(); return Math.round(n.kdnk * 0.04 * (1 + (n.pertumbuhan - 4) / 20) * (typeof faktorGLC === "function" ? faktorGLC("pusat") : 1)); }
function glcDraf(d) { return clamp(d.glc ?? negara().glc, GLC_MIN, GLC_MAX); }
function menteriKewangan() { return !!S.kabinet?.jaw && S.kabinet.jaw !== "tmenteri" && S.kabinet.kem.includes("Kewangan"); }
function pembantuKewangan() { return !!S.kabinet?.jaw && !menteriKewangan() && S.kabinet.kem.some((k) => k === "Kewangan" || k === "Kewangan II"); }
function musimBajet() { const t = tarikh(); return [9, 10].includes(t.bulan) && negara().tahun !== t.tahun + 1; }
function drafBajet() {
  const n = negara();
  if (!n.draf || n.draf.untuk !== tarikh().tahun + 1) {
    const ak = n.sejarah[0]?.agihan;
    n.draf = { untuk: tarikh().tahun + 1, agihan: Object.fromEntries(BAJET_KATEGORI.map((c) => [c.id, ak?.[c.id] ?? c.asas])), sst: n.sst, korporat: n.korporat, individu: n.individu, glc: n.glc };
  }
  return n.draf;
}
// Kira kesan sesuatu draf belanjawan
function kiraBajet(d) {
  const n = negara();
  const tetap = { emolumen: 95, pencen: 35, hutang: Math.round(n.hutang * 0.045) };
  const urus = Object.values(tetap).reduce((a, b) => a + b, 0);
  const pilih = BAJET_KATEGORI.reduce((a, c) => a + (+d.agihan[c.id] || 0), 0);
  const belanja = urus + pilih;
  const untung = untungGLC(), dividen = Math.round(untung * glcDraf(d) / 100);
  const hasil = Math.round(n.kdnk * 0.154 + dividen + Object.keys(CUKAI).reduce((a, k) => a + hasilCukai(k, d[k]), 0));
  const defisit = belanja - hasil, defPct = (defisit / n.kdnk) * 100;
  const dlt = Object.fromEntries(BAJET_KATEGORI.map((c) => [c.id, (d.agihan[c.id] - c.asas) / c.asas]));
  let rakyat = BAJET_KATEGORI.reduce((a, c) => a + c.rakyat * dlt[c.id], 0) - Object.keys(CUKAI).reduce((a, k) => a + marahCukai(k, d[k]), 0);
  if (defPct > 5) rakyat -= (defPct - 5) * 2; // pasaran & rakyat bimbang defisit tinggi
  const pertumbuhan = 4.3 + dlt.infra * 1.5 + dlt.ekonomi * 1.2 + dlt.pendidikan * 0.5 + dlt.alam * 0.3 - (d.korporat - 24) * 0.25 - (d.sst - 8) * 0.15 - Math.max(0, d.individu - 30) * 0.05 + clamp(defPct - 3.8, -3, 3) * 0.12 - (glcDraf(d) - 40) * 0.03; // dividen tinggi = GLC kurang melabur semula
  const inflasi = 2 - dlt.subsidi * 2.5 + (d.sst - 8) * 0.3;
  const kaum = {
    melayu: clamp(dlt.desa * 4 + dlt.subsidi * 3 + dlt.tunai * 3 + rakyat * 0.15, -6, 6),
    cina: clamp(dlt.pendidikan * 3 + dlt.ekonomi * 3 - (d.sst - 8) * 0.8 - (d.individu - 30) * 0.6 + rakyat * 0.1, -6, 6),
    india: clamp(dlt.tunai * 3 + dlt.perumahan * 3 + dlt.pendidikan * 2 + rakyat * 0.15, -6, 6),
  };
  return { untung, dividen, tetap, urus, pilih, belanja, hasil, defisit, defPct, rakyat, pertumbuhan, inflasi, kaum };
}
function ubahBajet(jenis, id, v) {
  const d = drafBajet();
  if (jenis === "agihan") d.agihan[id] = Math.round(+v); else d[id] = +v;
  const el = document.getElementById("bajet-ringkas"); if (el) el.innerHTML = ringkasBajet(d);
  const lbl = document.getElementById("bj-" + id); if (lbl) lbl.textContent = jenis === "agihan" ? `RM${Math.round(+v)}b` : `${v}%`;
  simpan();
}
function ringkasBajet(d) {
  const k = kiraBajet(d), w = (x, b = 0) => (x >= b ? "hijau" : "merah");
  return `<div class="baris-s"><span>Perbelanjaan mengurus tetap (emolumen ${k.tetap.emolumen}, pencen ${k.tetap.pencen}, bayaran hutang ${k.tetap.hutang})</span><b>RM${k.urus}b</b></div>
    <div class="baris-s"><span>Perbelanjaan pilihan anda</span><b>RM${k.pilih}b</b></div>
    <div class="baris-s"><span><b>Jumlah belanjawan</b></span><b>RM${k.belanja}b</b></div>
    <div class="baris-s"><span>Anggaran hasil kerajaan</span><b>RM${k.hasil}b</b></div>
    <div class="baris-s"><span class="kecil">· termasuk dividen GLC ${glcDraf(d)}% daripada keuntungan RM${k.untung}b</span><b class="kecil">RM${k.dividen}b</b></div>
    <div class="baris-s"><span>Defisit fiskal</span><b class="${k.defPct <= 4 ? "hijau" : "merah"}">RM${k.defisit}b (${k.defPct.toFixed(1)}% KDNK)</b></div>
    <div class="baris-s"><span>Jangkaan pertumbuhan / inflasi</span><b>${k.pertumbuhan.toFixed(1)}% / ${k.inflasi.toFixed(1)}%</b></div>
    <div class="baris-s"><span>Reaksi rakyat</span><b class="${w(k.rakyat)}">${k.rakyat >= 0 ? "+" : ""}${k.rakyat.toFixed(1)}</b></div>
    <p class="kecil">Kesan sokongan ikut kaum: Melayu ${k.kaum.melayu.toFixed(1)}, Cina ${k.kaum.cina.toFixed(1)}, India ${k.kaum.india.toFixed(1)}. Defisit melebihi 5% KDNK atau hutang melebihi 70% KDNK boleh menjatuhkan penarafan kredit negara.</p>`;
}
// Undi di Dewan Rakyat: kerajaan ada majoriti, tetapi belanjawan yang tidak popular boleh ditolak penyokong sendiri
function peluangLulusBajet(k) { return clamp(96 + k.rakyat * 1.5 - Math.max(0, k.defPct - 6) * 6 + lvl("pidato") * 0.5, 25, 99); }
function bentangBajet() {
  if (!menteriKewangan() || !musimBajet()) return;
  const n = negara(), d = drafBajet(), k = kiraBajet(d), t = tarikh();
  const pel = peluangLulusBajet(k);
  xp("ekonomi", 30); xp("pidato", 10);
  if (Math.random() * 100 >= pel) {
    n.gagal++; S.pengaruh = clamp(S.pengaruh - 8, 0, 100); kesanSemua(-1);
    log(`📕 Belanjawan ${d.untuk} DITOLAK di Dewan Rakyat! Sebahagian penyokong kerajaan mengundi menentang. Pinda dan bentang semula.`, "buruk penting");
    modal("📕 Belanjawan Ditolak", `<p>Belanjawan ${d.untuk} yang anda bentangkan <b>ditolak</b> (peluang lulus ${Math.round(pel)}%). Reaksi rakyat ${k.rakyat.toFixed(1)}, defisit ${k.defPct.toFixed(1)}% KDNK.</p><p>Pengaruh anda jatuh. Pinda belanjawan (contohnya kurangkan cukai atau tambah bantuan rakyat) dan bentang semula sebelum hujung Oktober.</p>`);
    return simpan(), render();
  }
  laksanaBajet(d, k, true);
  const lebih = Math.round(clamp(pel - 50 + rint(-5, 5), 2, 60));
  S.pengaruh = clamp(S.pengaruh + 3 + Math.max(0, k.rakyat) * 0.5, 0, 100);
  kesanKaum(null, k.kaum); kesanSemua(clamp(k.rakyat * 0.15, -2, 2));
  log(`📗 Belanjawan ${d.untuk} (RM${k.belanja} bilion) diluluskan Dewan Rakyat dengan majoriti ${lebih} undi. Defisit ${k.defPct.toFixed(1)}% KDNK.`, "baik penting");
  modal(`📗 Belanjawan ${d.untuk} Diluluskan`, `<p>Belanjawan <b>RM${k.belanja} bilion</b> yang anda bentangkan sebagai ${esc(gelaranKabinet())} <b>diluluskan</b> Dewan Rakyat.</p>
    <ul class="kecil"><li>Hasil RM${k.hasil}b · defisit RM${k.defisit}b (${k.defPct.toFixed(1)}% KDNK)</li><li>SST ${d.sst}% · cukai syarikat ${d.korporat}% · cukai individu ${d.individu}%</li><li>Reaksi rakyat: ${k.rakyat >= 0 ? "+" : ""}${k.rakyat.toFixed(1)}</li><li>Penarafan kredit: ${PENARAFAN[n.rating]}</li></ul>`);
  simpan(); render();
}
// Kemas kini ekonomi selepas belanjawan dilaksanakan (oleh pemain atau Menteri Kewangan NPC)
function laksanaBajet(d, k, pemain) {
  const n = negara();
  n.pertumbuhan = +(k.pertumbuhan + (Math.random() - 0.5)).toFixed(1);
  n.inflasi = +Math.max(0, k.inflasi + (Math.random() - 0.5) * 0.6).toFixed(1);
  n.hutang = Math.round(n.hutang + k.defisit);
  n.kdnk = Math.round(n.kdnk * (1 + (n.pertumbuhan + n.inflasi) / 100));
  const hPct = (n.hutang / n.kdnk) * 100, lama = n.rating;
  if (k.defPct > 6 || hPct > 70) n.rating = Math.max(0, n.rating - 1);
  else if (k.defPct < 3 && hPct < 60) n.rating = Math.min(PENARAFAN.length - 1, n.rating + 1);
  if (n.rating !== lama) log(`📉 Agensi penarafan ${n.rating < lama ? "menurunkan" : "menaikkan"} penarafan kredit Malaysia kepada ${PENARAFAN[n.rating]}.`, n.rating < lama ? "buruk" : "baik");
  n.sst = d.sst; n.korporat = d.korporat; n.individu = d.individu; n.glc = glcDraf(d); n.tahun = d.untuk; n.gagal = 0;
  n.kepuasan = clamp(n.kepuasan + k.rakyat * 0.8, 0, 100);
  n.sejarah.unshift({ tahun: d.untuk, oleh: pemain ? "anda" : "Menteri Kewangan", belanja: k.belanja, hasil: k.hasil, defPct: +k.defPct.toFixed(1), rakyat: +k.rakyat.toFixed(1), agihan: { ...d.agihan } });
  n.sejarah = n.sejarah.slice(0, 6);
}
// Menteri Kewangan NPC membentang belanjawan pada November jika pemain bukan Menteri Kewangan
function semakBelanjawan() {
  const n = negara(), t = tarikh();
  if (t.bulan === 11 && n.tahun !== t.tahun + 1) {
    if (menteriKewangan()) {
      // Gagal membentang: belanjawan sementara, pengaruh jatuh
      S.pengaruh = clamp(S.pengaruh - 6, 0, 100);
      log(`⚠️ Anda tidak membentang Belanjawan ${t.tahun + 1}. Kerajaan terpaksa meluluskan belanjawan sementara.`, "buruk");
    }
    const d = { untuk: t.tahun + 1, agihan: Object.fromEntries(BAJET_KATEGORI.map((c) => [c.id, Math.round(c.asas * (1 + (Math.random() - 0.4) * 0.1))])), sst: n.sst, korporat: n.korporat, individu: n.individu, glc: n.glc };
    if (n.cadangan) { d.agihan[n.cadangan] = Math.round(d.agihan[n.cadangan] * 1.1); }
    const k = kiraBajet(d);
    laksanaBajet(d, k, false);
    if (S.adun || senator()) log(`📊 Belanjawan ${d.untuk} (RM${k.belanja} bilion) dibentangkan dan diluluskan. Defisit ${k.defPct.toFixed(1)}% KDNK, SST ${d.sst}%.`);
    n.cadangan = null;
  }
}
// Menteri Kewangan II / Timbalan Menteri Kewangan: cadangkan keutamaan belanjawan
function cadangBajet(id) {
  const n = negara(); if (!pembantuKewangan() || !musimBajet() || n.cadangan) return;
  n.cadangan = id; xp("ekonomi", 15); S.pengaruh = clamp(S.pengaruh + 1, 0, 100);
  const c = BAJET_KATEGORI.find((x) => x.id === id);
  log(`📊 Anda mencadangkan tambahan peruntukan "${c.nama}" dalam Belanjawan ${tarikh().tahun + 1}. Menteri Kewangan bersetuju menambah 10%.`, "baik");
  simpan(); render();
}
function pegangKewangan() {
  const k = S.kabinet; if (k?.jaw !== "pm") return;
  if (k.kem.includes("Kewangan")) { k.kem = k.kem.filter((x) => x !== "Kewangan"); log("🏛️ Anda melepaskan portfolio Menteri Kewangan kepada seorang Menteri lain."); }
  else { k.kem = ["Kewangan", ...k.kem]; k.dana = Math.max(k.dana, danaKabinet()); log("🏛️ Sebagai Perdana Menteri, anda turut memegang portfolio Menteri Kewangan."); }
  simpan(); render();
}
function kadBelanjawan() {
  const n = negara(), hPct = (n.hutang / n.kdnk) * 100, t = tarikh();
  let h = `<section class="kad"><h3>📊 Ekonomi Negara & Belanjawan Persekutuan</h3>
    <div class="baris-s"><span>KDNK</span><b>RM${n.kdnk.toLocaleString()} bilion</b></div>
    <div class="baris-s"><span>Pertumbuhan / inflasi</span><b>${n.pertumbuhan}% / ${n.inflasi}%</b></div>
    <div class="baris-s"><span>Hutang kerajaan</span><b class="${hPct > 65 ? "merah" : ""}">RM${n.hutang.toLocaleString()}b (${hPct.toFixed(1)}% KDNK)</b></div>
    <div class="baris-s"><span>Penarafan kredit</span><b>${PENARAFAN[n.rating]}</b></div>
    <div class="baris-s"><span>Kadar cukai semasa</span><b>SST ${n.sst}% · syarikat ${n.korporat}% · individu ${n.individu}%</b></div>
    <div class="baris-s"><span>Dividen GLC Persekutuan</span><b>${n.glc}% daripada keuntungan ~RM${untungGLC()}b</b></div>
    <div class="baris-s"><span>Kepuasan rakyat terhadap ekonomi</span><b>${Math.round(n.kepuasan)}/100</b></div>`;
  if (n.sejarah.length) h += `<p class="kecil">Belanjawan lepas: ${n.sejarah.slice(0, 3).map((x) => `${x.tahun} RM${x.belanja}b, defisit ${x.defPct}% (${x.oleh})`).join(" · ")}</p>`;
  if (kabinet() === "pm") h += `<button class="kedua" onclick="pegangKewangan()">${S.kabinet.kem.includes("Kewangan") ? "Lepaskan portfolio Kewangan" : "💼 Pegang sendiri portfolio Menteri Kewangan"}</button>`;
  if (menteriKewangan()) {
    if (!musimBajet()) {
      h += `<p class="kecil">💼 Anda <b>Menteri Kewangan</b>. Belanjawan seterusnya disediakan dan dibentang pada <b>September–Oktober</b>.</p>`;
    } else {
      const d = drafBajet(), k = kiraBajet(d);
      h += `<h3>💼 Draf Belanjawan ${d.untuk}</h3><p class="kecil">Agih perbelanjaan (RM bilion) dan tetapkan kadar cukai, kemudian bentang di Dewan Rakyat sebelum hujung Oktober.${n.gagal ? ` <b class="merah">Belanjawan ditolak ${n.gagal} kali: pinda sebelum bentang semula.</b>` : ""}</p>`;
      h += BAJET_KATEGORI.map((c) => `<div class="baris-s"><span>${esc(c.nama)}</span><b id="bj-${c.id}">RM${d.agihan[c.id]}b</b></div><input type="range" style="width:100%" min="${Math.round(c.asas * 0.5)}" max="${Math.round(c.asas * 1.6)}" step="1" value="${d.agihan[c.id]}" oninput="ubahBajet('agihan','${c.id}',this.value)">`).join("");
      h += `<h3>Dividen GLC</h3><div class="baris-s"><span>Dividen GLC kepada kerajaan <span class="kecil">(wajib ${GLC_MIN}–${GLC_MAX}% daripada keuntungan RM${untungGLC()}b; tinggi = GLC kurang melabur, pertumbuhan perlahan)</span></span><b id="bj-glc">${glcDraf(d)}%</b></div><input type="range" style="width:100%" min="${GLC_MIN}" max="${GLC_MAX}" step="1" value="${glcDraf(d)}" oninput="ubahBajet('cukai','glc',this.value)">`;
      h += `<h3>Kadar cukai</h3>` + Object.entries(CUKAI).map(([id, c]) => `<div class="baris-s"><span>${esc(c.nama)} <span class="kecil">(${c.min}–${c.max}%, asal ${c.asas}%)</span></span><b id="bj-${id}">${d[id]}%</b></div><input type="range" style="width:100%" min="${c.min}" max="${c.max}" step="1" value="${d[id]}" oninput="ubahBajet('cukai','${id}',this.value)">`).join("");
      h += `<div id="bajet-ringkas">${ringkasBajet(d)}</div><button onclick="bentangBajet()">🏛️ Bentang Belanjawan ${d.untuk} di Dewan Rakyat · lulus ~${Math.round(peluangLulusBajet(k))}%</button>`;
    }
  } else if (pembantuKewangan()) {
    if (musimBajet() && !n.cadangan) h += `<p class="kecil">💼 Sebagai ${esc(gelaranKabinet())}, anda boleh mencadangkan satu keutamaan untuk Belanjawan ${t.tahun + 1}:</p><div class="dana-grid">${BAJET_KATEGORI.map((c) => `<button class="kedua" onclick="cadangBajet('${c.id}')">${esc(c.nama)}</button>`).join("")}</div>`;
    else h += `<p class="kecil">💼 Anda membantu Menteri Kewangan. ${n.cadangan ? "Cadangan anda sudah dihantar." : "Cadangan belanjawan dibuka pada September–Oktober."}</p>`;
  } else h += `<p class="kecil">Belanjawan dibentang setiap tahun oleh Menteri Kewangan (biasanya pada Oktober). Jadilah Menteri Kewangan untuk menyediakan belanjawan penuh.</p>`;
  return h + `</section>`;
}
