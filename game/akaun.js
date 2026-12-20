// ============================================================
// TAB KEWANGAN: pendapatan, perbelanjaan dan belanja untuk menambah pengaruh
// Setiap duit masuk dan keluar direkod dalam S.akaun.
// ============================================================
const NAMA_SUMBER_AKAUN = {
  sendiri: "Duit sendiri", parti: "Dana parti", adun: "Peruntukan wakil rakyat", negeri: "Dana portfolio negeri",
  khas: "Peruntukan khas PM/TPM", kementerian: "Dana kementerian", majlis: "Peruntukan Ahli Majlis",
  glc: "Peruntukan khas GLC", gaji: "Gaji & elaun bulanan", mingguan: "Pendapatan mingguan", lain: "Lain-lain",
};
function catatAkaun(jenis, amt, ket, src) {
  amt = Math.round(amt); if (!amt) return;
  S.akaun ??= [];
  S.akaun.unshift({ w: S.minggu, jenis, amt, ket, src });
  S.akaun = S.akaun.slice(0, 500);
  // Jika tiada log yang menyusul dalam tindakan yang sama, beri keterangan umum
  if (ket === null) { const a = S.akaun[0], w = S.minggu; setTimeout(() => { if (a.ket === null) a.ket = "Perbelanjaan"; delete a.lemah; if (!SUMBER_DANA_LAIN.has(src)) tambahLejarBulan(a.w ?? w, jenis, a.ket, amt); }, 0); }
  // Lejar tunggal: rekod yang menyentuh duit sendiri mengemas kini baki jangkaan
  if (!SUMBER_DANA_LAIN.has(src)) {
    if (S._wangJangka != null) S._wangJangka += jenis === "masuk" ? amt : -amt;
    if (ket !== null) tambahLejarBulan(S.minggu, jenis, ket, amt);
  }
}
// Agregat bulanan ikut perkara (disimpan 24 bulan) untuk analisis dan panel "Kenapa berubah?"
function tambahLejarBulan(w, jenis, ket, amt) {
  if (!S) return;
  const kb = tarikh(w), kunci = kb.tahun * 12 + kb.bulan, L = (S.lejarBulan ??= {});
  const b = (L[kunci] ??= { masuk: {}, keluar: {} }), kat = katLejar(ket);
  b[jenis][kat] = (b[jenis][kat] || 0) + amt;
  const ks = Object.keys(L).map(Number).sort((a, c) => a - c); while (ks.length > 24) delete L[ks.shift()];
}
// Perkara ringkas daripada keterangan transaksi (buang angka, nama dalam kurungan dan butiran selepas titik bertindih)
function katLejar(ket) {
  if (!ket) return "Perbelanjaan lain";
  let k = String(ket).replace(/^[^\p{L}\p{N}]+/u, "")            // buang emoji di depan
    .split(/(?<!\b(?:Dr|Prof|Sdn|Bhd|Tn|Hj|Dsn|No))\.\s+(?=\p{Lu})|[:·]/u)[0] // ayat pertama sahaja
    .replace(/RM[\d,.]+\s*(juta|ribu|[kj])?/gi, "").replace(/\([^)]*\)/g, "")
    .replace(/\s+\d[\d,.%]*(?=\s|$)/g, "").replace(/\s{2,}/g, " ").replace(/\s+([,.])/g, "$1").trim().replace(/[,.]$/, "");
  return k || "Perbelanjaan lain";
}
// Pecahan N bulan terakhir: [[perkara, jumlah]] menurun
function pecahanLejar(bulan = 12) {
  const L = S.lejarBulan || {}, kb = tarikh(S.minggu), kini = kb.tahun * 12 + kb.bulan, M = {}, K = {};
  Object.entries(L).forEach(([k, b]) => { if (kini - k < bulan) { Object.entries(b.masuk).forEach(([n, v]) => (M[n] = (M[n] || 0) + v)); Object.entries(b.keluar).forEach(([n, v]) => (K[n] = (K[n] || 0) + v)); } });
  const susun = (o) => Object.entries(o).sort((a, c) => c[1] - a[1]);
  return { masuk: susun(M), keluar: susun(K) };
}
// ---------- Lejar wang tunggal ----------
// Sumber yang BUKAN duit sendiri (rekodnya tidak mengubah S.wang)
const SUMBER_DANA_LAIN = new Set(["parti", "adun", "negeri", "khas", "kementerian", "majlis", "glc"]);
// Satu-satunya cara yang disyorkan untuk mengubah duit sendiri: ubah + rekod sekali gus
function ubahWang(amt, ket, src = "sendiri") {
  amt = Math.round(amt); if (!amt || !Number.isFinite(amt)) return 0;
  S.wang = Math.round((S.wang || 0) + amt);
  catatAkaun(amt > 0 ? "masuk" : "keluar", Math.abs(amt), ket || (amt > 0 ? "Duit masuk" : "Perbelanjaan"), SUMBER_DANA_LAIN.has(src) ? "sendiri" : src);
  return amt;
}
// Tetapkan baki tanpa rekod (permulaan permainan / senario)
function tetapkanWang(n) { S.wang = Math.round(n); S._wangJangka = S.wang; }
// Semakan baki: sebarang perubahan duit sendiri yang tidak direkod dicatat sebagai pelarasan
function selarasLejar() {
  if (!S || typeof S.wang !== "number") return 0;
  if (!Number.isFinite(S.wang)) S.wang = 0;
  if (S._wangJangka == null || !Number.isFinite(S._wangJangka)) { S._wangJangka = S.wang; return 0; }
  const beza = Math.round(S.wang - S._wangJangka);
  if (Math.abs(beza) >= 1) {
    S._wangJangka = S.wang - beza; // catatAkaun akan menambah beza
    catatAkaun(beza > 0 ? "masuk" : "keluar", Math.abs(beza), "Pelarasan baki (perubahan yang tidak direkod)", "lain");
    S.akaun[0].pelarasan = true;
    S._pelarasan = (S._pelarasan || 0) + 1;
  }
  S._wangJangka = S.wang;
  return beza;
}
// Bayaran daripada dana selain duit sendiri juga direkod (duit sendiri direkod terus dalam bayar())
const _bayarAsal = bayar;
bayar = function bayar__akaun(amt, src) {
  const ok = _bayarAsal(amt, src);
  if (ok && src !== "sendiri") catatAkaun("keluar", amt, null, src);
  return ok;
};

// ---------- Belanja untuk menambah pengaruh ----------
const BELANJA_PENGARUH = [
  { id: "hormat", nama: "Kunjungan hormat pimpinan Negeri & Pusat", kos: 2000, cd: 2, parti: true, pengaruh: 1.5, xp: ["rangkaian", 5], teks: "Kunjungan hormat ke pimpinan parti: hubungan bertambah erat." },
  { id: "taja", nama: "Taja program sayap / belia parti", kos: 3000, cd: 4, parti: true, pengaruh: 2, jentera: 3, xp: ["strategi", 5], teks: "Anda menaja program sayap parti: akar umbi menghargainya." },
  { id: "iklan", nama: "Kempen media sosial berbayar", kos: 4000, cd: 3, pengaruh: 1, viral: 6, sokongan: 0.5, xp: ["media", 8], teks: "Kempen media sosial berbayar meningkatkan liputan anda." },
  { id: "jamuan", nama: "Jamuan makan malam pemimpin parti", kos: 5000, cd: 4, parti: true, pengaruh: 3, xp: ["rangkaian", 10], teks: "Jamuan makan malam bersama pemimpin parti: anda semakin dikenali dalam parti." },
  { id: "perunding", nama: "Perunding strategi & imej", kos: 8000, cd: 8, pengaruh: 2, integ: 3, xp: ["media", 6], teks: "Perunding membantu membina imej yang lebih bersih dan profesional." },
  { id: "rumah", nama: "Rumah terbuka / kenduri rakyat", kos: 15000, cd: 12, pengaruh: 3, sokongan: 1.5, xp: ["agama", 8], teks: "Rumah terbuka anda dihadiri ribuan rakyat pelbagai kaum." },
  { id: "derma", nama: "Sumbangan besar kepada tabung parti", kos: 20000, cd: 12, parti: true, pengaruh: 5, tabung: true, teks: "Sumbangan besar anda kepada tabung parti diumumkan dalam mesyuarat." },
];
// Pengaruh semakin sukar dinaikkan apabila sudah tinggi
function gandaPengaruh() { return clamp(1.2 - S.pengaruh / 100, 0.3, 1); }
function belanjaPengaruh(id) {
  const b = BELANJA_PENGARUH.find((x) => x.id === id); if (!b) return;
  if (b.parti && !adaParti()) return toast("Perlu menjadi ahli parti.");
  if (S.wang < b.kos) return toast(`Duit tak cukup. Perlu ${RM(b.kos)}.`);
  if (sejukLagi("bp_" + id, b.cd)) return render();
  if (!bayar(b.kos, "sendiri")) return render();
  const p = +(b.pengaruh * gandaPengaruh()).toFixed(1);
  S.pengaruh = clamp(S.pengaruh + p, 0, 100);
  if (b.jentera) S.jentera = clamp(S.jentera + b.jentera, 0, 10);
  if (b.viral) S.viral = clamp(S.viral + b.viral, -50, 50);
  if (b.sokongan) kesanSemua(b.sokongan);
  if (b.integ) S.integ = clamp(S.integ + b.integ, 0, 100);
  if (b.tabung) masukDana(b.kos, "sumbangan besar ahli", true);
  if (b.xp) xp(b.xp[0], b.xp[1]);
  log(`💸 ${b.nama} (${RM(b.kos)}): ${b.teks} Pengaruh +${p}.`, "baik");
  simpan(); render();
}

// ---------- Paparan ----------
function pecahanPendapatanBulanan() {
  const G = GAJI_KERAJAAN, r = [["Gaji asas", gajiAsas()]];
  const mp1 = S.adun && jenisKerusi() === "parlimen";
  if (S.adun) r.push([mp1 ? "Ahli Parlimen" : "ADUN", mp1 ? G.mp : G.adun]);
  if (typeof mpKedua === "function" && mpKedua()) r.push(["Ahli Parlimen (kerusi kedua)", G.mp]);
  else if (typeof adunKedua === "function" && adunKedua()) r.push(["ADUN (kerusi kedua)", G.adun]);
  if (S.exco?.length) r.push([S.mb ? gelaranKetua() : "Exco", S.mb ? G.mb : G.exco]);
  if (senator()) r.push(["Senator", G.senator]);
  if (kabinet()) r.push([gelaranKabinet(), G[kabinet()]]);
  if (ahliMajlis()) r.push(["Ahli Majlis", G.majlis]);
  elaunPartiPecahan().forEach(([n, v]) => r.push([n + " (elaun parti)", v]));
  elaunGLCPecahan().forEach(([n, v]) => r.push([n + " (elaun GLC)", v]));
  return r;
}
function ringkasAkaun(minggu) {
  const a = (S.akaun || []).filter((x) => x.w > S.minggu - minggu);
  const masuk = a.filter((x) => x.jenis === "masuk"), keluar = a.filter((x) => x.jenis === "keluar");
  const kumpul = (arr) => Object.entries(arr.reduce((o, x) => ((o[x.src] = (o[x.src] || 0) + x.amt), o), {})).sort((p, q) => q[1] - p[1]);
  return { masuk: masuk.reduce((s, x) => s + x.amt, 0), keluar: keluar.filter((x) => x.src === "sendiri").reduce((s, x) => s + x.amt, 0), dana: keluar.filter((x) => x.src !== "sendiri").reduce((s, x) => s + x.amt, 0), ikutMasuk: kumpul(masuk), ikutKeluar: kumpul(keluar) };
}
function vKewangan() {
  const baris = (a, b, k = "") => `<div class="baris-s"><span>${a}</span><b class="${k}">${b}</b></div>`;
  const mingguan = pecahanPendapatanBulanan(), jumMgg = mingguan.reduce((a, b) => a + b[1], 0), pencenBln = typeof jumlahPencen === "function" ? jumlahPencen() : 0;
  const bisnes = Math.round(1200 * (1 + 0.1 * (lvl("ekonomi") - 1)) * naik("perniagaan", 0.12)), derma = Math.round(Math.max(0, (sokPurata() - 30) * 15));
  const pot = S.adun && S.potongan && adaTabungParti() ? Math.round((gajiKerajaan() - (ahliMajlis() ? GAJI_KERAJAAN.majlis : 0)) * S.potongan / 100) : 0;
  const peg = typeof kosPegawaiBulanan === "function" ? kosPegawaiBulanan() : 0, tetap = Math.round((4000 + jawatanPartiBil() * 1000) * kesukaran().wajib) + kosOperasiPolitik();
  let h = `<section class="kad"><h2>💵 Kewangan Peribadi</h2>${baris("Duit sendiri sekarang", RM(S.wang))}
    <h3>Gaji & elaun (dibayar sebulan sekali, awal bulan)</h3>${mingguan.map(([n, v]) => baris(esc(n), RM(v) + "/bln")).join("")}
    ${baris("<b>Jumlah gaji & elaun sebulan</b>", RM(jumMgg))}${pencenBln ? baris("Pencen jawatan kerajaan (dibayar awal bulan)", RM(pencenBln) + "/bln") : ""}
    <h3>Pendapatan sampingan (anggaran, dibayar awal bulan)</h3>${baris("Perniagaan / pekerjaan sampingan (naik dengan kemahiran Ekonomi)", RM(Math.round((bisnes * 52) / 12)) + "/bln")}${baris("Derma penyokong (naik dengan sokongan)", RM(Math.round((derma * 52) / 12)) + "/bln")}
    <h3>Perbelanjaan tetap bulanan (ditolak awal setiap bulan)</h3>${baris("Kos sara hidup keluarga", "−" + RM(Math.round(4000 * kesukaran().wajib)) + "/bln", "merah")}${baris("Kos operasi politik (pejabat, kenderaan, kenduri, khairat, bantuan peribadi)", "−" + RM(kosOperasiPolitik()) + "/bln", "merah")}${jawatanPartiBil() ? baris("Derma wajib parti ikut jawatan", "−" + RM(Math.round(jawatanPartiBil() * 1000 * kesukaran().wajib)) + "/bln", "merah") : ""}${peg ? baris("Gaji pegawai peribadi (wang sendiri)", "−" + RM(peg) + "/bln", "merah") : ""}${pot ? baris(`Potongan ${S.potongan}% elaun ke tabung parti`, "−" + RM(pot) + "/bln", "merah") : ""}
    ${baris("<b>Anggaran masuk sebulan</b> (gaji, elaun, pencen dan pendapatan sampingan)", RM(Math.round(jumMgg + pencenBln + ((bisnes + derma) * 52) / 12)), "hijau")}${baris("Anggaran bersih setahun (12 bulan pendapatan − 12 bulan perbelanjaan tetap)", RM(Math.round((jumMgg + pencenBln) * 12 + (bisnes + derma) * 52 - (pot + peg + tetap) * 12)))}
    <p class="kecil">Gaji, elaun dan pencen semua jawatan masuk <b>penuh sebulan sekali, pada awal bulan</b>. Gaji pegawai peribadi, kos sara hidup, kos operasi dan potongan elaun ke tabung parti juga ditolak <b>sebulan sekali</b>.</p></section>`;
  // Ringkasan
  const r4 = ringkasAkaun(4), r52 = ringkasAkaun(52);
  h += `<section class="kad"><h3>📒 Ringkasan</h3>
    <table class="jadual" style="width:100%;font-size:13px"><tr><th></th><th style="text-align:right">4 minggu</th><th style="text-align:right">52 minggu</th></tr>
    <tr><td>Duit masuk</td><td style="text-align:right" class="hijau">${RM(r4.masuk)}</td><td style="text-align:right" class="hijau">${RM(r52.masuk)}</td></tr>
    <tr><td>Belanja duit sendiri</td><td style="text-align:right" class="merah">${RM(r4.keluar)}</td><td style="text-align:right" class="merah">${RM(r52.keluar)}</td></tr>
    <tr><td><b>Baki bersih</b></td><td style="text-align:right"><b>${RM(r4.masuk - r4.keluar)}</b></td><td style="text-align:right"><b>${RM(r52.masuk - r52.keluar)}</b></td></tr>
    <tr><td class="kecil">Belanja guna dana lain</td><td style="text-align:right" class="kecil">${RM(r4.dana)}</td><td style="text-align:right" class="kecil">${RM(r52.dana)}</td></tr></table>`;
  if (r52.ikutMasuk.length) h += `<p class="kecil"><b>Masuk ikut sumber (52 mgg):</b> ${r52.ikutMasuk.map(([k, v]) => `${esc(NAMA_SUMBER_AKAUN[k] || k)} ${RM(v)}`).join(" · ")}</p>`;
  if (r52.ikutKeluar.length) h += `<p class="kecil"><b>Keluar ikut sumber dana (52 mgg):</b> ${r52.ikutKeluar.map(([k, v]) => `${esc(NAMA_SUMBER_AKAUN[k] || k)} ${RM(v)}`).join(" · ")}</p>`;
  const pl = pecahanLejar(12);
  if (pl.masuk.length || pl.keluar.length) {
    const jm = pl.masuk.reduce((a, b) => a + b[1], 0) || 1, jk = pl.keluar.reduce((a, b) => a + b[1], 0) || 1;
    const bar = (arr, j, k) => arr.slice(0, 8).map(([n, v]) => `<div class="baris-s"><span>${esc(n)} <span class="kecil">(${Math.round((v / j) * 100)}%)</span></span><b class="${k}">${RM(v)}</b></div>`).join("");
    h += `<h3>📊 Lejar 12 bulan ikut perkara</h3><p class="kecil">Setiap ringgit duit sendiri yang masuk atau keluar direkod dalam satu lejar.</p>
      <h4>Duit masuk</h4>${bar(pl.masuk, jm, "hijau")}<h4>Duit keluar</h4>${bar(pl.keluar, jk, "merah")}`;
  }
  h += `</section>`;
  // Dana lain
  const dana = [];
  if (adaTabungParti()) dana.push([namaUnit(unitTabung()), S.tabung[unitTabung()] || 0]);
  if (S.adun) dana.push([pembangkang() ? "Peruntukan khas pembangkang" : "Peruntukan " + wakil(), S.peruntukan]);
  if (S.exco) dana.push(["Dana portfolio", S.danaNegeri]);
  if (ahliMajlis()) dana.push(["Peruntukan Ahli Majlis", S.majlis.dana || 0]);
  if (S.glc?.dana) dana.push(["Peruntukan khas GLC (tidak hangus)", S.glc.dana]);
  if (kabinet()) { dana.push(["Dana kementerian", S.kabinet.dana]); if (S.kabinet.khas) dana.push(["Peruntukan khas", S.kabinet.khas]); }
  if (dana.length) h += `<section class="kad"><h3>🏦 Dana lain yang boleh digunakan</h3>${dana.map(([n, v]) => baris(esc(n), RM(v))).join("")}<p class="kecil">Dana ini bukan duit peribadi: ia digunakan melalui pilihan "sumber dana" semasa berbelanja.</p></section>`;
  // Belanja pengaruh
  const g = gandaPengaruh();
  h += `<section class="kad"><h3>📈 Belanja untuk tambah pengaruh</h3><p class="kecil">Guna duit sendiri. Pengaruh anda sekarang <b>${Math.round(S.pengaruh)}</b>; semakin tinggi pengaruh, semakin kecil kesan setiap belanja (sekarang ×${g.toFixed(2)}).</p><div class="dana-grid">`;
  h += BELANJA_PENGARUH.map((b) => {
    const lagi = (S.cd["bp_" + b.id] ?? -99) + b.cd - S.minggu, tak = (b.parti && !adaParti()) || S.wang < b.kos || lagi > 0;
    const kesan = [`pengaruh +${(b.pengaruh * g).toFixed(1)}`, b.jentera && `jentera +${b.jentera}`, b.viral && `viral +${b.viral}`, b.sokongan && `sokongan +${b.sokongan}`, b.integ && `integriti +${b.integ}`, b.tabung && "masuk tabung parti"].filter(Boolean).join(", ");
    return `<button ${tak ? "disabled" : ""} onclick="belanjaPengaruh('${b.id}')"><b>${esc(b.nama)}</b><br><span class="kecil">${RM(b.kos)} · ${kesan}${lagi > 0 ? ` · tunggu ${lagi} mgg` : ` · setiap ${b.cd} mgg`}</span></button>`;
  }).join("");
  h += `</div></section>`;
  // Rekod
  const rek = (S.akaun || []).slice(0, 40);
  h += `<section class="kad"><h3>🧾 Rekod transaksi terkini</h3>`;
  h += rek.length ? rek.map((x) => `<div class="baris-s"><span><span class="kecil">${tarikh(x.w).teks} · ${esc(NAMA_SUMBER_AKAUN[x.src] || x.src)}</span><br>${esc(x.ket || "Perbelanjaan")}</span><b class="${x.jenis === "masuk" ? "hijau" : "merah"}">${x.jenis === "masuk" ? "+" : "−"}${RM(x.amt)}</b></div>`).join("") : `<p class="kecil">Belum ada transaksi. Rekod bermula dari sekarang.</p>`;
  return h + `</section>`;
}
