// ============================================================
// TAB KEWANGAN: pendapatan, perbelanjaan dan belanja untuk menambah pengaruh
// Setiap duit masuk dan keluar direkod dalam S.akaun.
// ============================================================
const NAMA_SUMBER_AKAUN = {
  sendiri: "Duit sendiri", parti: "Dana parti", adun: "Peruntukan wakil rakyat", negeri: "Dana portfolio negeri",
  khas: "Peruntukan khas PM/TPM", kementerian: "Dana kementerian", majlis: "Peruntukan Ahli Majlis",
  glc: "Peruntukan khas GLC", gaji: "Gaji & elaun mingguan", mingguan: "Pendapatan mingguan", lain: "Lain-lain",
};
function catatAkaun(jenis, amt, ket, src) {
  amt = Math.round(amt); if (!amt) return;
  S.akaun ??= [];
  S.akaun.unshift({ w: S.minggu, jenis, amt, ket, src });
  S.akaun = S.akaun.slice(0, 300);
  // Jika tiada log yang menyusul dalam tindakan yang sama, beri keterangan umum
  if (ket === null) { const a = S.akaun[0]; setTimeout(() => { if (a.ket === null) a.ket = "Perbelanjaan"; delete a.lemah; }, 0); }
}
// Bayaran daripada dana selain duit sendiri juga direkod (duit sendiri direkod terus dalam bayar())
const _bayarAsal = bayar;
bayar = function (amt, src) {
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
  if (b.jentera) S.jentera = clamp(S.jentera + b.jentera, 0, 50);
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
  if (S.adun) r.push([mp() ? "Ahli Parlimen" : "ADUN", mp() ? G.mp : G.adun]);
  if (S.exco) r.push([S.mb ? gelaranKetua() : "Exco", S.mb ? G.mb : G.exco]);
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
  const mingguan = pecahanPendapatanBulanan(), jumMgg = mingguan.reduce((a, b) => a + b[1], 0);
  const bisnes = Math.round(1200 * (1 + 0.1 * (lvl("ekonomi") - 1)) * naik("perniagaan", 0.12)), derma = Math.round(Math.max(0, (sokPurata() - 30) * 15));
  const pot = S.adun && S.potongan && adaTabungParti() ? Math.round((gajiKerajaan() - (ahliMajlis() ? GAJI_KERAJAAN.majlis : 0)) * S.potongan / 100) : 0;
  const peg = typeof kosPegawaiBulanan === "function" ? kosPegawaiBulanan() : 0;
  let h = `<section class="kad"><h2>💵 Kewangan Peribadi</h2>${baris("Duit sendiri sekarang", RM(S.wang))}
    <h3>Gaji & elaun (dibayar setiap minggu)</h3>${mingguan.map(([n, v]) => baris(esc(n), RM(v) + "/mgg")).join("")}
    ${baris("<b>Jumlah gaji & elaun seminggu</b>", RM(jumMgg))}
    <h3>Pendapatan lain mingguan (anggaran)</h3>${baris("Perniagaan / pekerjaan sampingan (naik dengan kemahiran Ekonomi)", RM(bisnes) + "/mgg")}${baris("Derma penyokong (naik dengan sokongan)", RM(derma) + "/mgg")}
    ${pot || peg ? `<h3>Perbelanjaan tetap bulanan (ditolak awal setiap bulan)</h3>${peg ? baris("Gaji pegawai peribadi (wang sendiri)", "−" + RM(peg) + "/bln", "merah") : ""}${pot ? baris(`Potongan ${S.potongan}% elaun ke tabung parti`, "−" + RM(pot) + "/bln", "merah") : ""}` : ""}
    ${baris("<b>Anggaran masuk seminggu</b>", RM(jumMgg + bisnes + derma), "hijau")}${baris("Anggaran bersih setahun (52 minggu − 12 bulan perbelanjaan tetap)", RM((jumMgg + bisnes + derma) * 52 - (pot + peg) * 12))}
    <p class="kecil">Gaji & elaun semua jawatan masuk <b>penuh setiap minggu</b>. Gaji pegawai peribadi dan potongan elaun ke tabung parti dikira <b>sebulan sekali</b>.</p></section>`;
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
