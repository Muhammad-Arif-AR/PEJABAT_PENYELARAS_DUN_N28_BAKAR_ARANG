// ============================================================
// SISTEM PERMAINAN (Fasa 6): perkara 35, 36, 37, 38, 39, 40, 44.
// - Ringkasan bulanan: peristiwa penting bulan lepas (kad "Bulan lepas").
// - Misi jangka pendek (3 serentak), sasaran kerjaya ikut laluan, pencapaian.
// - Tutorial pemain baharu (6 langkah; boleh langkau / buka semula).
// - ⏩ Langkau 1 bulan (atau 4 minggu) + auto-urus (aduan murah ikut bajet); berhenti bila ada perkara penting.
// - Perbelanjaan wajib: sara hidup keluarga & derma parti (bulanan), cukai pendapatan & zakat (tahunan).
// - Tahap kesukaran Mudah / Sederhana / Sukar.
// - Graf sejarah (sokongan, wang, pengaruh) + rekod kerjaya.
// State: S.misi, S.capai, S.tutorial, S.kesukaran, S.sejarah, S.pendapatanTahun, S.autoBajet
// ============================================================

// ---------- Kesukaran (40) ----------
const KESUKARAN = {
  mudah: { nama: "🙂 Mudah", kos: 0.85, susut: 0.6, wajib: 0.6, teks: "Kos 15% murah, sokongan susut perlahan, perbelanjaan wajib rendah" },
  sederhana: { nama: "😐 Sederhana", kos: 1, susut: 1, wajib: 1, teks: "Seimbang (asal)" },
  sukar: { nama: "😤 Sukar", kos: 1.2, susut: 1.4, wajib: 1.4, teks: "Kos 20% mahal, sokongan susut cepat, lawan lebih kuat" },
};
const kesukaran = () => KESUKARAN[S?.kesukaran] || KESUKARAN.sederhana;
function tetapKesukaran(k) { if (!KESUKARAN[k]) return; S.kesukaran = k; log(`⚙️ Tahap kesukaran ditukar ke ${KESUKARAN[k].nama}.`); simpan(); bukaMenu("tetapan"); }
{
  const _b = bayar;
  bayar = function bayar__sistem(amt, src) { const g = kesukaran().kos; return _b.call(this, g === 1 ? amt : Math.round(amt * g), src); };
  const _mt = menuTetapan;
  menuTetapan = function menuTetapan__sistem() {
    return _mt.apply(this, arguments) + (S ? `<section class="kad"><h3>🎚️ Tahap kesukaran</h3><div class="baris">${Object.entries(KESUKARAN).map(([k, v]) => `<button class="${(S.kesukaran || "sederhana") === k ? "" : "kedua"}" onclick="tetapKesukaran('${k}')">${v.nama}</button>`).join("")}</div><p class="kecil">${esc(kesukaran().teks)}. Boleh ditukar bila-bila masa.</p></section>
      <section class="kad"><h3>📘 Panduan</h3><button class="kedua" onclick="S.tutorial=0;simpan();tutupMenu();TAB='utama';render()">Buka semula tutorial</button></section>` : "");
  };
}

// ---------- Perbelanjaan wajib (39) ----------
// Bilangan jawatan parti/gabungan yang dipegang (setiap jawatan dikira sekali sahaja, termasuk lantikan)
function jawatanPartiBil() { try { return elaunPartiPecahan().length; } catch (e) { return [S.pj, S.pjNegeri, S.pjPusat].filter(Boolean).length; } }
// Kos operasi politik bulanan ikut jawatan (dikira dengan tahap kesukaran)
function kosOperasiPolitik() {
  let n = 1500 + 2500 * jawatanPartiBil();
  if (S.adun) n += 10000;
  // MB / PM: +15,000 sahaja; Exco / Menteri lain: +8,000 (tidak dicaj dua kali)
  if (S.mb || (typeof kabinet === "function" && kabinet() === "pm")) n += 15000;
  else if (S.exco?.length || (typeof kabinet === "function" && kabinet())) n += 8000;
  return Math.round(n * kesukaran().wajib);
}
function perbelanjaanWajib(bulanBaru, tahunBaru) {
  const g = kesukaran().wajib;
  if (bulanBaru) {
    const sara = Math.round(4000 * g), derma = Math.round(jawatanPartiBil() * 1000 * g);
    pendapatanPeribadi(-sara, "Kos sara hidup keluarga (bulanan)");
    if (derma) { pendapatanPeribadi(-derma, "Derma wajib parti ikut jawatan (bulanan)"); masukDana(derma, "derma wajib pimpinan", true); }
    // Kos operasi politik: pejabat, kenderaan, kenduri, khairat dan bantuan peribadi kepada pengundi
    const ops = kosOperasiPolitik();
    if (ops) {
      // Dicaj penuh: kekurangan menjadi hutang peribadi (lihat muflis.js: faedah, notis dan kebankrapan)
      const kurang = Math.max(0, ops - Math.max(0, S.wang));
      pendapatanPeribadi(-ops, "Kos operasi politik (bulanan)");
      if (kurang) log(`⚠️ Duit sendiri tidak cukup untuk kos operasi politik bulan ini. Kekurangan ${RM(kurang)} dibayar secara berhutang; akaun yang kekal negatif akan dikenakan faedah dan notis pemiutang.`, "buruk penting");
    }
  }
  if (tahunBaru) {
    const pend = S.pendapatanTahun || 0;
    const cukai = Math.round(Math.max(0, pend - 100000) * 0.12 * g);
    if (cukai) { pendapatanPeribadi(-cukai, `Cukai pendapatan tahunan (12% atas ${RM(pend - 100000)})`); log(`🧾 Cukai pendapatan tahunan ${RM(cukai)} dibayar.`); }
    const zakat = Math.round(Math.min(500000, Math.max(0, S.wang - 50000) * 0.025) * g);
    if (zakat) { pendapatanPeribadi(-zakat, "Zakat / derma tahunan (2.5% simpanan)"); kesanSemua(0.05); log(`🤲 Zakat / derma tahunan ${RM(zakat)} ditunaikan.`, "baik"); }
    S.pendapatanTahun = 0;
  }
}

// ---------- Misi & pencapaian (36) ----------
const JENIS_MISI = [
  { id: "sok", t: (x) => `Naikkan sokongan purata ke ${x.sasar.toFixed(0)}%`, nilai: () => sokPurata(), tambah: () => 3, mgg: 8, hadiah: { peng: 3, wang: 20000 } },
  { id: "peng", t: (x) => `Capai pengaruh parti ${x.sasar.toFixed(0)}`, nilai: () => S.pengaruh, tambah: () => 5, mgg: 10, hadiah: { wang: 30000 } },
  { id: "aduan", t: (x) => `Kurangkan aduan tertunggak kepada ${x.sasar} atau kurang`, nilai: () => -S.aduan.length, tambah: (v) => Math.min(-1, v + 2), mgg: 4, hadiah: { peng: 2, sok: 0.2 }, mutlak: true, papar: (v) => -v },
  { id: "ahli", t: (x) => `Tambah ahli parti kepada ${Math.round(x.sasar).toLocaleString()}`, nilai: () => S.ahli || 0, tambah: (v) => Math.max(20, Math.round(v * 0.05)), mgg: 8, hadiah: { peng: 3 } },
  { id: "dmLemah", t: (x) => `Kurangkan DM lemah (<38%) kepada ${-x.sasar}`, nilai: () => -DM.map((d, i) => sok(i)).filter((v) => v < 38).length, tambah: (v) => (v < 0 ? 1 : 0), mgg: 8, hadiah: { peng: 4, wang: 25000 }, mutlak: true, papar: (v) => -v },
  { id: "wang", t: (x) => `Kumpul simpanan ${RM(x.sasar)}`, nilai: () => S.wang, tambah: (v) => Math.max(50000, Math.round(v * 0.25)), mgg: 8, hadiah: { peng: 2 } },
  { id: "viral", t: (x) => `Naikkan tular ke +${x.sasar.toFixed(0)}`, nilai: () => S.viral, tambah: () => 5, mgg: 6, hadiah: { peng: 2, wang: 15000 } },
  { id: "kemahiran", t: (x) => `Naikkan purata kemahiran ke ${x.sasar.toFixed(1)}`, nilai: () => KEMAHIRAN.reduce((a, k) => a + lvl(k.id), 0) / KEMAHIRAN.length, tambah: () => 0.3, mgg: 12, hadiah: { wang: 40000 } },
];
function misiBaru() {
  const ada = new Set((S.misi || []).map((m) => m.j));
  const pilih = JENIS_MISI.filter((J) => !ada.has(J.id));
  if (!pilih.length) return;
  const J = pick(pilih), v = J.nilai(), tb = J.tambah(v);
  if (!tb && J.mutlak) return;
  (S.misi ??= []).push({ j: J.id, mula: v, sasar: J.mutlak ? v + tb : v + tb, tamat: S.minggu + J.mgg });
}
function beriHadiah(h) {
  if (h.wang) pendapatanPeribadi(h.wang, "Ganjaran misi");
  if (h.peng) tambahPengaruh(h.peng);
  if (h.sok) kesanSemua(h.sok);
}
const teksHadiah = (h) => [h.wang ? RM(h.wang) : "", h.peng ? `pengaruh +${h.peng}` : "", h.sok ? "sokongan +" : ""].filter(Boolean).join(" · ");
function semakMisi() {
  S.misi = (S.misi || []).filter((m) => {
    const J = JENIS_MISI.find((x) => x.id === m.j); if (!J) return false;
    if (J.nilai() >= m.sasar) { beriHadiah(J.hadiah); log(`🎯 Misi selesai: ${J.t(m)}! Ganjaran: ${teksHadiah(J.hadiah)}.`, "baik penting"); S.misiSelesai = (S.misiSelesai || 0) + 1; return false; }
    if (S.minggu >= m.tamat) { log(`⌛ Misi tamat tempoh: ${J.t(m)}.`); return false; }
    return true;
  });
  while (S.misi.length < 3 && S.misi.length < JENIS_MISI.length) { const n = S.misi.length; misiBaru(); if (S.misi.length === n) break; }
}
const LALUAN = [
  { id: "negeri", nama: "🏛️ Laluan Negeri", tahap: [["Ahli parti", () => true], ["Calon PRN", () => S.calon || S.adun], ["ADUN", () => S.adun && jenisKerusi() === "dun"], ["Exco", () => !!S.exco || S.mb], ["Menteri Besar", () => S.mb]] },
  { id: "pusat", nama: "🇲🇾 Laluan Persekutuan", tahap: [["Ahli parti", () => true], ["Calon PRU", () => S.calon || (S.adun && jenisKerusi() === "parlimen")], ["Ahli Parlimen", () => (S.adun && jenisKerusi() === "parlimen") || !!S.mpKedua], ["Menteri", () => !!S.kabinet?.jaw], ["Perdana Menteri", () => S.kabinet?.jaw === "pm"]] },
  { id: "parti", nama: "🚩 Laluan Parti", tahap: [["Ahli biasa", () => true], ["Jawatan kawasan", () => !!S.pj], ["Jawatan negeri", () => !!S.pjNegeri || (typeof ketuaNegeri === "function" && ketuaNegeri())], ["Jawatan pusat", () => !!S.pjPusat], ["Presiden", () => S.presiden]] },
];
const PENCAPAIAN = [
  ["minggu52", "📅", "Setahun berpolitik", () => S.minggu >= 52],
  ["sok60", "📈", "Sokongan purata 60%", () => sokPurata() >= 60],
  ["sok80", "🔥", "Sokongan purata 80%", () => sokPurata() >= 80],
  ["tiadaLemah", "🟢", "Tiada DM lemah", () => DM.length && DM.every((d, i) => sok(i) >= 38)],
  ["wakil", "🎖️", "Menang kerusi", () => !!S.adun],
  ["exco", "🏛️", "Dilantik Exco", () => !!S.exco],
  ["mb", "👑", "Menteri Besar", () => !!S.mb],
  ["menteri", "💼", "Dilantik Menteri", () => !!S.kabinet?.jaw],
  ["pm", "🇲🇾", "Perdana Menteri", () => S.kabinet?.jaw === "pm"],
  ["presiden", "🚩", "Presiden parti", () => !!S.presiden],
  ["jutawan", "💰", "Simpanan RM1 juta", () => S.wang >= 1e6],
  ["hartawan", "🏠", "5 harta dimiliki", () => (S.harta || []).length >= 5],
  ["usahawan", "💼", "3 perniagaan", () => Object.keys(S.bisnes || {}).length >= 3],
  ["dr", "🎓", "Bergelar Dr.", () => typeof bilPhD === "function" && bilPhD() > 0],
  ["pakar", "📚", "Kemahiran tahap 10", () => KEMAHIRAN.some((k) => lvl(k.id) >= 10)],
  ["pengaruh90", "⭐", "Pengaruh 90", () => S.pengaruh >= 90],
  ["tular", "📱", "Tular +30", () => S.viral >= 30],
  ["integriti", "🛡️", "Integriti 90", () => (S.integ ?? 0) >= 90],
  ["misi10", "🎯", "10 misi selesai", () => (S.misiSelesai || 0) >= 10],
  ["ahli1000", "👥", "1,000 ahli", () => (S.ahli || 0) >= 1000],
];
function semakPencapaian() {
  S.capai ??= {};
  PENCAPAIAN.forEach(([id, ik, nama, f]) => { if (S.capai[id] == null) { let ok = false; try { ok = f(); } catch (e) { ok = false; } if (ok) { S.capai[id] = S.minggu; log(`🏆 Pencapaian dibuka: ${ik} ${nama}!`, "baik penting"); tambahPengaruh(0.5); } } });
}

// ---------- Sejarah (44) ----------
function rekodSejarah() {
  (S.sejarah ??= []).push({ w: S.minggu, s: +sokPurata().toFixed(1), m: Math.round(S.wang), p: +S.pengaruh.toFixed(1) });
  if (S.sejarah.length > 260) S.sejarah = S.sejarah.filter((x, i) => i % 2 === 0 || i > S.sejarah.length - 52); // mampatkan data lama
}
// Carta garis kecil: satu siri setiap carta (skala berbeza → carta berasingan, tiada paksi berganda)
function cartaGaris(data, kunci, tajuk, fmt, warna) {
  if (data.length < 2) return `<div class="carta-k"><b>${tajuk}</b><p class="kecil">Data muncul selepas beberapa minggu.</p></div>`;
  const W = 320, H = 96, pl = 4, pr = 4, pt = 10, pb = 16;
  const v = data.map((d) => d[kunci]), mn = Math.min(...v), mx = Math.max(...v), rg = mx - mn || 1;
  const x = (i) => pl + (i / (data.length - 1)) * (W - pl - pr), y = (val) => pt + (1 - (val - mn) / rg) * (H - pt - pb);
  const titik = data.map((d, i) => `${x(i).toFixed(1)},${y(d[kunci]).toFixed(1)}`).join(" ");
  const akhir = data[data.length - 1], lebar = (W - pl - pr) / data.length;
  const hit = data.map((d, i) => `<rect x="${(x(i) - lebar / 2).toFixed(1)}" y="0" width="${Math.max(lebar, 2).toFixed(1)}" height="${H}" fill="transparent"><title>Minggu ${d.w + 1}: ${fmt(d[kunci])}</title></rect>`).join("");
  return `<div class="carta-k"><div class="baris-s"><b>${tajuk}</b><span class="kecil">kini <b>${fmt(akhir[kunci])}</b></span></div>
    <svg viewBox="0 0 ${W} ${H}" class="carta-g" role="img" aria-label="${tajuk}: ${fmt(v[0])} hingga ${fmt(akhir[kunci])}">
      <line x1="${pl}" x2="${W - pr}" y1="${H - pb}" y2="${H - pb}" stroke="currentColor" stroke-opacity=".18" stroke-width="1"/>
      <polyline points="${titik}" fill="none" stroke="${warna}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(data.length - 1).toFixed(1)}" cy="${y(akhir[kunci]).toFixed(1)}" r="4" fill="${warna}" stroke="var(--kad, #fff)" stroke-width="2"/>
      <text x="${pl}" y="${H - 3}" font-size="10" fill="currentColor" fill-opacity=".6">M${data[0].w + 1}</text><text x="${W - pr}" y="${H - 3}" font-size="10" text-anchor="end" fill="currentColor" fill-opacity=".6">M${akhir.w + 1}</text>
      <text x="${pl}" y="9" font-size="10" fill="currentColor" fill-opacity=".6">maks ${fmt(mx)}</text>
      ${hit}</svg></div>`;
}
function kadSejarah() {
  const D = (S.sejarah || []).slice(-104);
  const rekod = (S.rekodPRN || []).map((r) => `<div class="baris-s kecil"><span>${esc(String(r.tahun))} · ${esc(r.pr || "")}</span><b class="${r.menang ? "hijau" : "merah"}">${r.calon ? (r.menang ? "Menang" : "Kalah") : "Tidak bertanding"}</b></div>`).join("");
  return `<details class="lipat"><summary>📈 Sejarah & rekod kerjaya ▾</summary>
    ${cartaGaris(D, "s", "Sokongan purata", (v) => v.toFixed(1) + "%", "#3f6ad8")}
    ${cartaGaris(D, "m", "Wang sendiri", (v) => RM(v), "#1a7f52")}
    ${cartaGaris(D, "p", "Pengaruh parti", (v) => v.toFixed(0), "#b8860b")}
    <h3>🗳️ Rekod pilihan raya</h3>${rekod || `<p class="kecil">Belum ada.</p>`}
    <details class="lipat"><summary>Jadual data (${D.length} minggu) ▾</summary><div class="jadual-s">${D.slice(-26).reverse().map((d) => `<div class="baris-s kecil"><span>M${d.w + 1}</span><span>${d.s}%</span><span>${RM(d.m)}</span><span>${d.p}</span></div>`).join("")}</div></details></details>`;
}

// ---------- Tutorial (37) ----------
const TUTORIAL = [
  ["👋 Selamat datang", "Anda bermula sebagai ahli parti biasa. Matlamat: bina sokongan di Daerah Mengundi (DM), menang pilihan raya, dan naik ke jawatan kerajaan."],
  ["🏠 Kawasan Saya", "Buka tab <b>Kawasan</b> dan tekan petak DM. DM merah = lemah. Jalankan aktiviti di DM lemah dahulu."],
  ["📰 Isu & aduan", "Tab <b>Isu</b>: respons isu sebelum tamat tempoh dan selesaikan aduan sebelum tular. Aduan yang diabaikan menjatuhkan sokongan."],
  ["🗞️ Berita", "Tab <b>Berita</b>: berita bertanda ⭐ melibatkan anda. Beri respons supaya imej terjaga."],
  ["🚩 Parti", "Tab <b>Parti</b>: hadiri mesyuarat, bertanding jawatan semasa pemilihan, dan kumpul dana."],
  ["⏭️ Bulan Seterusnya", "Selesaikan semua <b>⚡ Perlu tindakan</b>, kemudian tekan <b>Bulan Seterusnya</b>. Masa terus ke awal bulan depan; ia berhenti awal jika ada perkara penting."],
];
function kadTutorial() {
  if (S.tutorial == null) S.tutorial = S.minggu < 2 ? 0 : -1;
  const n = S.tutorial; if (n < 0 || n >= TUTORIAL.length) return "";
  const [t, isi] = TUTORIAL[n];
  return `<section class="kad tutorial"><h3>📘 Panduan ${n + 1}/${TUTORIAL.length}: ${t}</h3><p class="kecil">${isi}</p>
    <div class="baris">${n > 0 ? `<button class="kedua kecil" onclick="S.tutorial--;render()">‹ Sebelum</button>` : ""}<button class="kecil" onclick="S.tutorial=${n + 1 >= TUTORIAL.length ? -1 : n + 1};simpan();render()">${n + 1 >= TUTORIAL.length ? "Selesai ✓" : "Seterusnya ›"}</button><button class="kedua kecil" onclick="S.tutorial=-1;simpan();render()">Langkau panduan</button></div></section>`;
}

// ---------- Langkau 4 minggu + auto-urus (38) ----------
function autoUrusMinggu() {
  const bajet = S.autoBajet ?? 0; let guna = 0, n = 0;
  [...S.aduan].sort((a, b) => (a.had - a.umur) - (b.had - b.umur)).forEach((a) => {
    if (a.selesai || a.mohon || guna + a.kos > bajet || S.wang < a.kos) return;
    if (typeof selesaiAduan !== "function") return;
    const w0 = S.wang; selesaiAduan(a.id); const kos = w0 - S.wang; if (kos > 0) { guna += kos; n++; }
  });
  return n;
}
// Langkau beberapa minggu; berhenti awal bila ada perkara penting. hinggaBulan: berhenti apabila bulan kalendar bertukar.
let _langkauJalan = false;
function langkauMinggu(maks, hinggaBulan, abaiIsu) {
  if (_kiraJalan) return toast("Pengiraan undi sedang berjalan.");
  let m = 0, aduan = 0, sebab = "";
  _langkauJalan = true;
  try {
  const bulan0 = tarikh().bulan;
  for (; m < maks; m++) {
    if (hinggaBulan && m > 0 && tarikh().bulan !== bulan0) break;
    const pp = hinggaBulan ? penting() : perkaraPenting();
    if (pp.length) { sebab = pp[0].t; break; }
    if (!abaiIsu && isuL().length) { sebab = "Ada isu semasa yang perlu respons"; break; }
    if (S.calon && fasaPRN() === "kempen" && !S.manifesto) { sebab = "Manifesto perlu diumumkan"; break; }
    aduan += autoUrusMinggu();
    const modal0 = document.querySelectorAll(".modal").length, w = S.minggu;
    mingguSeterusnya();
    if (S.minggu === w || S.tamat || _kiraJalan) { m += S.minggu !== w ? 1 : 0; sebab = "Peristiwa penting berlaku"; break; }
    if (!hinggaBulan && document.querySelectorAll(".modal").length > modal0) { m++; sebab = "Ada notis untuk dibaca"; break; }
  }
  } finally { _langkauJalan = false; }
  const t = tarikh();
  toast(`⏩ ${m} minggu berlalu (kini ${t.bulanTeks})${aduan ? `, ${aduan} aduan diselesaikan automatik` : ""}${sebab ? `. Berhenti: ${sebab.replace(/<[^>]+>/g, "")}` : ""}.`);
  render();
  // Mod 2 pemain: giliran bertukar sekali selepas langkau, bukan setiap minggu
  if (S?.giliran?.tangguhBulan) { delete S.giliran.tangguhBulan; if (typeof tukarGiliran === "function") { if (document.querySelector(".modal") || _kiraJalan) S.giliran.tangguh = true; else tukarGiliran(); } }
  return m;
}
function langkau4() { return langkauMinggu(4); }
// Butang utama: terus ke bulan seterusnya (simulasi tetap dikira minggu demi minggu)
// Perkara yang menyekat Bulan Seterusnya: keputusan rasmi (mesyuarat, AGM, pemilihan, tawaran, rundingan).
// "Masalah" (isu, aduan, berita, respons komponen, peristiwa) tidak menyekat: ia terkumpul dengan tempoh 3 bulan.
function penting() { return perkaraPenting().filter((x) => !x.masalah); }
function tekanBulan() {
  if (!S || S.tamat) return;
  const L = penting(); if (L.length) return notisPenting(L);
  if (TETAPAN.sahkanMinggu) return sahkan("Bulan seterusnya?", `Majukan masa ke awal bulan depan.`, () => langkauBulan(), "Ya, teruskan");
  langkauBulan();
}
// Langkau terus ke awal bulan seterusnya (4 atau 5 minggu)
function langkauBulan() {
  if (!S || S.tamat) return;
  const L = penting(); if (L.length) return notisPenting(L);
  const w0 = S.minggu, awal = snapMinggu();
  const r = langkauMinggu(5, true, true);
  // Ringkasan "Bulan lepas": perubahan sepanjang langkau, bukan minggu terakhir sahaja
  if (S && S.minggu > w0) {
    const kini = snapMinggu(), lama = new Set(awal.aduan), baru = S.log.filter((l) => l.w > w0);
    S.ringkasMinggu = { w: S.minggu, sok: kini.sok - awal.sok, wang: kini.wang - awal.wang, peng: kini.peng - awal.peng, baru: kini.aduan.filter((id) => !lama.has(id)).length + Math.max(0, kini.isu - awal.isu),
      peristiwa: baru.filter((l) => /penting|buruk|baik/.test(l.jenis || "")).map((l) => ({ t: l.t, j: l.jenis })) };
    S._awalMgg = kini; render();
  }
  if (S && S.minggu > w0 && !S.tamat && !_kiraJalan) ringkasMasalah(w0);
  return r;
}

// Senarai masalah yang menunggu, dipapar pada awal bulan selepas Bulan Seterusnya
function senaraiMasalah() {
  const L = [], baki = (t) => Math.max(0, t - S.minggu);
  isuL().forEach((x) => L.push({ jenis: "isu", ik: "📰", t: x.t, w: x.w, baki: bakiIsu(x), go: "TAB='isu';SUBTAB.isu='isu';" }));
  S.aduan.filter((a) => !a.selesai).forEach((a) => L.push({ jenis: "aduan", ik: a.mohon ? "📝" : "📢", t: `${a.t} (DM ${DM[a.dm]?.nama || ""})`, w: S.minggu - a.umur, baki: Math.max(0, a.had - a.umur), go: "TAB='isu';SUBTAB.isu='aduan';" }));
  (S.berita || []).filter((b) => b.pemain && !b.resp && S.minggu <= b.tamat).forEach((b) => L.push({ jenis: "berita", ik: "🗞️", t: b.tajuk, w: b.w, baki: baki(b.tamat), go: "TAB='berita';SUBTAB['berita']='berita';S.beritaSek='saya';" }));
  (S.respKomp || []).forEach((r) => L.push({ jenis: "komponen", ik: "🗯️", t: r.jenis === "kritik" ? `${r.c} mengkritik ${parti().id}` : `${r.c} berbaik dengan ${r.p}`, w: r.w, baki: baki(r.tamat), go: "TAB='parti';SUBTAB['parti']='gabungan';" }));
  (S.peristiwaAktif || []).forEach((p) => L.push({ jenis: "peristiwa", ik: "🎭", t: p.tajuk, w: p.w, baki: baki(p.tamat), go: "TAB='utama';" }));
  return L.sort((a, b) => a.baki - b.baki);
}
function ringkasMasalah(w0) {
  const L = senaraiMasalah(); if (!L.length) return;
  const baru = L.filter((x) => x.w > w0).length, segera = L.filter((x) => x.baki <= 4).length;
  const kira = {}; L.forEach((x) => (kira[x.jenis] = (kira[x.jenis] || 0) + 1));
  const nama = typeof NAMA_JENIS_MASALAH === "object" ? NAMA_JENIS_MASALAH : { isu: "isu semasa", aduan: "aduan & permohonan", berita: "berita perlu respons", komponen: "respons komponen gabungan", peristiwa: "peristiwa" };
  const t = tarikh();
  modal(`📅 Masalah awal bulan: ${t.bulanTeks}`, `<p><b>${L.length}</b> masalah menunggu maklum balas anda (${baru} baharu bulan lepas)${segera ? `, <b class="merah">${segera} tamat tempoh dalam 4 minggu</b>` : ""}.</p>
    <p class="kecil">Setiap masalah diberi tempoh <b>3 bulan</b>. Jika tiada maklum balas, pengaruh dan sokongan rakyat akan turun.</p>
    <p>${Object.entries(kira).map(([k, n]) => `${n} ${nama[k]}`).join(" · ")}</p>
    ${L.map((x) => `<button class="pilihan" onclick="document.querySelectorAll('.modal').forEach(m=>m.remove());${x.go}render();window.scrollTo(0,0)">${x.ik} ${esc(x.t)} <span class="kecil ${x.baki <= 4 ? "merah" : ""}">(${x.baki} minggu lagi)</span></button>`).join("")}`);
}

// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__sistem(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const t0 = tarikh(), w = S.minggu, log0 = S.log.length;
    const r = _ms.apply(this, a);
    if (!S || S.minggu === w) return r;
    const t = tarikh();
    // Pendapatan tahun ini (gaji & elaun) untuk cukai
    if (t.bulan !== t0.bulan) S.pendapatanTahun = (S.pendapatanTahun || 0) + Math.max(0, gajiAsas() + gajiKerajaan() + elaunParti() + elaunGLC());
    // Sara hidup ditolak selepas gaji; susut tambahan ikut kesukaran
    perbelanjaanWajib(t.bulan !== t0.bulan, t.tahun !== t0.tahun);
    const g = kesukaran().susut;
    if (t.bulan !== t0.bulan && g !== 1) S.bonus = S.bonus.map((b, i) => hadBonus(b * (1 - 0.04 * (g - 1)), i));
    semakMisi(); semakPencapaian(); rekodSejarah();
    // Peristiwa minggu lepas untuk kad ringkasan
    const baru = S.log.slice(0, Math.max(0, S.log.length - log0));
    if (S.ringkasMinggu) S.ringkasMinggu.peristiwa = baru.filter((l) => /penting|buruk|baik/.test(l.jenis || "")).slice(0, 5).map((l) => ({ t: l.t, j: l.jenis }));
    return r;
  };
  const _vu = vUtama;
  vUtama = function vUtama__sistem() {
    let h = _vu.apply(this, arguments);
    const r = S.ringkasMinggu;
    const peristiwa = r?.peristiwa?.length ? `<div class="kecil">${r.peristiwa.map((p) => `<div class="log-i ${p.j}">${esc(p.t)}</div>`).join("")}</div>` : "";
    const langkau = `<div class="baris"><label class="kecil">Bajet auto aduan <input type="number" step="1000" min="0" value="${S.autoBajet ?? 0}" style="width:90px" onchange="S.autoBajet=Math.max(0,+this.value||0);simpan()"></label></div><p class="kecil">Auto-urus menyelesaikan aduan murah ikut bajet setiap minggu; berhenti bila ada perkara penting, isu atau notis.</p>`;
    h = h.replace(/(<section class="kad"><h3>📊 Bulan lepas<\/h3>[\s\S]*?)(<\/section>)/, `$1${peristiwa}${langkau}$2`);
    return kadTutorial() + h.replace(`<section class="kad peta-mini"`, kadMisi() + `<section class="kad peta-mini"`) + `<section class="kad">${kadSejarah()}</section>`;
  };
}
function kadMisi() {
  if (!S.misi) semakMisi();
  const M = (S.misi || []).map((m) => { const J = JENIS_MISI.find((x) => x.id === m.j); if (!J) return "";
    const v = J.nilai(), p = clamp(((v - m.mula) / Math.max(0.001, m.sasar - m.mula)) * 100, 0, 100), f = J.papar || ((x) => (Math.abs(x) >= 1000 ? Math.round(x).toLocaleString() : x.toFixed(1)));
    return `<div class="misi"><div class="baris-s"><span>${esc(J.t(m))}</span><span class="kecil">${m.tamat - S.minggu} mgg</span></div>${bar(p, "#3f6ad8")}<div class="kecil">Sekarang ${f(v)} · ganjaran ${teksHadiah(J.hadiah)}</div></div>`; }).join("");
  const laluan = LALUAN.map((L) => { const n = L.tahap.reduce((a, [, f], i) => { try { return f() ? i : a; } catch (e) { return a; } }, 0);
    return `<div class="laluan"><b>${L.nama}</b><div class="laluan-t">${L.tahap.map(([nm], i) => `<span class="${i <= n ? "capai" : ""}">${i <= n ? "✅" : "○"} ${esc(nm)}</span>`).join("<i>›</i>")}</div></div>`; }).join("");
  const C = S.capai || {}, dapat = PENCAPAIAN.filter(([id]) => C[id] != null).length;
  return `<section class="kad"><h3>🎯 Misi (${(S.misi || []).length})</h3>${M || `<p class="kecil">Misi baharu muncul minggu depan.</p>`}
    <details class="lipat"><summary>🧭 Sasaran kerjaya & 🏆 pencapaian (${dapat}/${PENCAPAIAN.length}) ▾</summary>${laluan}
    <div class="capai-g">${PENCAPAIAN.map(([id, ik, nama]) => `<span class="${C[id] != null ? "ya" : ""}" title="${esc(nama)}">${C[id] != null ? ik : "🔒"} ${esc(nama)}</span>`).join("")}</div></details></section>`;
}
