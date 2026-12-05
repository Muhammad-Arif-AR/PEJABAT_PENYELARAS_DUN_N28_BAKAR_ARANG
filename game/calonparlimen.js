// ============================================================
// LOBI CALON PARLIMEN: pemain di kerusi DUN boleh melobi pimpinan
// parti untuk dicalonkan di kerusi Parlimen yang menaungi DUNnya.
// Jika lulus, pemain boleh "pindah gelanggang": kawasan permainan
// bertukar kepada kerusi Parlimen (semua DM dalam Parlimen itu) dan
// pilihan raya pemain menjadi PRU. Restu parti menaikkan peluang
// dipilih sebagai calon ketika Parlimen dibubarkan.
// State: S.calonP = { pkod, pnama, w, lulus, cuba }
// ============================================================
const KOS_LOBI_CP = 5000, CD_LOBI_CP = 6, MAKS_LOBI_CP = 3;

// binaDM: Parlimen di negeri ber-DUN = gabungan DM semua DUN di bawahnya
{
  const _bd = binaDM;
  binaDM = function () {
    const K = S.kerusi, data = DM_DATA[K.nid];
    if (!K.dkod && data && !data[K.pkod + "|-"]) {
      const asal = data; const gabung = Object.keys(asal).filter((x) => x.startsWith(K.pkod + "|")).flatMap((x) => asal[x]);
      DM_DATA[K.nid] = { ...asal, [K.pkod + "|-"]: gabung };
      _bd.apply(this, arguments);
      DM_DATA[K.nid] = asal;
      return;
    }
    return _bd.apply(this, arguments);
  };
}
function calonP() {
  const c = S.calonP;
  // tamat selepas PRU berlalu (penggal Parlimen baharu bermula selepas lobi)
  if (c && ((typeof juris === "function" && juris("pusat").mula > c.w) || c.parti !== S.parti)) { S.calonP = null; return null; }
  return c;
}
function peluangCalonP() {
  if (S.presiden) return 95;
  const p = cariNegeri(S.kerusi.nid).parlimen.find((x) => x.kod === S.kerusi.pkod);
  let v = 8 + S.pengaruh * 0.5 + lvl("rangkaian") * 2 + lvl("rundingan") * 1.5;
  if (S.pj?.sayap === "induk") v += S.pj.jaw === "ketua" ? 30 : 12; else if (S.pj) v += 8;
  if (ketuaNegeri()) v += 25; else if (S.pjPusat) v += 15; else if (S.pjNegeri || S.lantik.negeri) v += 8;
  if (S.lantik.kawasan) v += 4;
  if (S.adun) v += 10;
  if (S.gabKerusi?.kawasan?.pemain) v += 8;
  v += clamp((sokPurata() - 50) * 0.4, -10, 10);
  // Kerusi Parlimen milik rakan gabungan pada pilihan raya lepas
  const h = p?.pru?.undi || {};
  if (h[gab()] == null && RAKAN[gab()] && h[RAKAN[gab()]] != null) v -= 25;
  else if (ahliBlok(gab()).length > 1) v -= 6;
  return clamp(v, 3, 92);
}
function lobiCalonParlimen() {
  if (!adaParti()) return toast("Anda perlu menjadi ahli parti.");
  if (jenisKerusi() !== "dun") return;
  if (sudahBubar()) return toast("DUN sudah dibubarkan: lobi perlu dibuat sebelum pembubaran.");
  S.calonP ??= null;
  const c = calonP() || (S.calonP = { pkod: S.kerusi.pkod, pnama: S.kerusi.pnama, w: S.minggu, lulus: false, cuba: 0, parti: S.parti });
  if (c.lulus) return;
  if (c.cuba >= MAKS_LOBI_CP) return toast(`Lobi maksimum (${MAKS_LOBI_CP} kali) sebelum PRU.`);
  if (sejukLagi("lobiCP", CD_LOBI_CP)) return render();
  if (!bayar(KOS_LOBI_CP, $("#cp-src")?.value || "sendiri")) { delete S.cd.lobiCP; return render(); }
  c.cuba++; xp("rangkaian", 8); xp("rundingan", 6);
  const pel = peluangCalonP();
  if (Math.random() * 100 < pel) {
    c.lulus = true; c.w = S.minggu; tambahPengaruh(1);
    log(`🙋 Pimpinan ${parti().id} merestui anda sebagai bakal calon Parlimen ${c.pkod} ${c.pnama}!`, "baik penting");
    modal("🙋 Restu Calon Parlimen", `<p>Pimpinan <b>${esc(parti().id)}</b> bersetuju menamakan anda sebagai <b>bakal calon Parlimen ${esc(c.pkod)} ${esc(c.pnama)}</b> (peluang ${Math.round(pel)}%).</p><p>Tekan <b>🔁 Pindah gelanggang ke Parlimen</b> untuk mula bekerja di kawasan Parlimen itu. Peluang dipilih sebagai calon ketika Parlimen dibubarkan akan bertambah tinggi.</p>`);
  } else {
    S.pengaruh = clamp(S.pengaruh - 0.5, 0, 100);
    log(`❌ Lobi untuk dicalonkan di Parlimen ${c.pkod} ${c.pnama} belum berjaya (${c.cuba}/${MAKS_LOBI_CP}).`, "buruk");
    toast("Pimpinan belum bersetuju. Kukuhkan pengaruh & cuba lagi.");
  }
  simpan(); render();
}
// Tukar kawasan pemain daripada DUN kepada Parlimen yang menaunginya
function pindahKeParlimen() {
  const c = calonP(); if (!c?.lulus || jenisKerusi() !== "dun") return;
  const adun = S.adun;
  modal("🔁 Pindah gelanggang ke Parlimen?", `<p>Anda akan bertanding <b>Parlimen ${esc(c.pkod)} ${esc(c.pnama)}</b> pada PRU, bukan lagi DUN ${esc(S.kerusi.dkod)} ${esc(S.kerusi.dnama)}.</p>
    <ul class="kecil"><li>Kawasan & tab DM bertukar kepada <b>semua DM dalam Parlimen ${esc(c.pnama)}</b>. Sokongan yang anda bina di DM sedia ada dibawa bersama.</li>
    <li>Pilihan raya anda kini ialah <b>PRU</b> (ikut tarikh pembubaran Parlimen).</li>
    ${adun ? `<li>⚠️ Anda <b>melepaskan kerusi ADUN</b>${S.exco ? ", jawatan Exco" : ""}${S.mb ? " dan jawatan Menteri Besar" : ""}; parti akan menamakan calon lain untuk DUN itu.</li>` : ""}
    <li>Tindakan ini tidak boleh dibatalkan sebelum PRU.</li></ul>`, [["Ya, pindah ke Parlimen", () => jalankanPindahParlimen()], ["Batal", null]]);
}
function jalankanPindahParlimen() {
  const c = calonP(); if (!c?.lulus || jenisKerusi() !== "dun") return;
  const n = cariNegeri(S.kerusi.nid), p = n.parlimen.find((x) => x.kod === c.pkod);
  const lamaDM = DM.map((d) => d.kod), lamaBonus = [...(S.bonus || [])], dunLama = `${S.kerusi.dkod} ${S.kerusi.dnama}`;
  if (S.adun) { S.adun = false; S.exco = null; S.mb = false; }
  S.kerusi = { ...S.kerusi, dkod: null, dnama: null, pemilih: p.pemilih, kaum: p.kaum || S.kerusi.kaum, hasil: p.pru };
  S.bonus = null; binaDM();
  // Bawa sokongan DM lama; DM baharu bermula dengan sedikit kelebihan nama calon
  const peta = {}; lamaDM.forEach((k, i) => (peta[k] = i));
  S.bonus = DM.map((d) => (peta[d.kod] != null ? lamaBonus[peta[d.kod]] || 0 : 0));
  const ubahIdx = (i) => { const k = lamaDM[i]; const j = DM.findIndex((d) => d.kod === k); return j < 0 ? 0 : j; };
  (S.aduan || []).forEach((a) => { if (a.dm != null) a.dm = ubahIdx(a.dm); });
  (S.rujukan || []).forEach((a) => { if (a.dm != null) a.dm = ubahIdx(a.dm); });
  if (S.jl?.dm != null) S.jl.dm = ubahIdx(S.jl.dm);
  S.dmPilih = 0; S.calon = false; S.manifesto = null; c.pindah = S.minggu;
  if (typeof segerakPRN === "function") segerakPRN();
  if (typeof _cacheDewan === "object") Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]);
  log(`🔁 Anda berpindah gelanggang daripada DUN ${dunLama} ke Parlimen ${c.pkod} ${c.pnama} (${DM.length} DM). Pilihan raya anda kini PRU.`, "penting");
  simpan(); render();
}
function kadCalonParlimen() {
  if (!adaParti() || jenisKerusi() !== "dun") {
    const c = calonP();
    if (c?.pindah != null && jenisKerusi() === "parlimen") return `<section class="kad"><p>🙋 Anda bakal calon <b>Parlimen ${esc(c.pkod)} ${esc(c.pnama)}</b> dengan restu pimpinan ${esc(parti().id)}. Peluang dipilih sebagai calon ketika Parlimen dibubarkan bertambah tinggi.</p></section>`;
    return "";
  }
  const c = calonP(), p = cariNegeri(S.kerusi.nid).parlimen.find((x) => x.kod === S.kerusi.pkod);
  let h = `<section class="kad"><h3>🙋 Lobi Calon Parlimen ${esc(p.kod)} ${esc(p.nama)}</h3>
    <p class="kecil">Kawasan anda sekarang ialah DUN ${esc(S.kerusi.dkod)} ${esc(S.kerusi.dnama)}. Lobi pimpinan ${esc(parti().id)} untuk dicalonkan di kerusi <b>Parlimen ${esc(p.kod)} ${esc(p.nama)}</b> (${p.dun.length} DUN, ${(p.pemilih || 0).toLocaleString()} pemilih) pada PRU.</p>`;
  if (c?.lulus) {
    h += `<p>✅ Pimpinan parti <b>merestui</b> anda sebagai bakal calon Parlimen ${esc(c.pkod)}.</p>
      <div class="baris"><button onclick="pindahKeParlimen()">🔁 Pindah gelanggang ke Parlimen</button></div>
      <p class="kecil">Atau kekal di DUN: restu ini kekal sehingga PRU.</p>`;
  } else if (sudahBubar()) {
    h += `<p class="kecil">DUN sudah dibubarkan: lobi calon Parlimen hanya boleh dibuat sebelum pembubaran.</p>`;
  } else {
    const cuba = c?.cuba || 0;
    h += `<p class="kecil">Peluang semasa ~<b>${Math.round(peluangCalonP())}%</b>. Peluang bertambah dengan pengaruh, jawatan (terutamanya Ketua ${esc(templat()?.unit || "Bahagian")}), kemahiran Jaringan & Rundingan, status ADUN dan sokongan kawasan. Kerusi yang kali lepas diberi kepada rakan gabungan lebih sukar.</p>
      <div class="baris">Bayar guna: ${pilihSumber("cp-src")}</div>
      <div class="baris"><button onclick="lobiCalonParlimen()" ${cuba >= MAKS_LOBI_CP ? "disabled" : ""}>🙋 Lobi pimpinan (${RM(KOS_LOBI_CP)}) · ${cuba}/${MAKS_LOBI_CP}${labelCd("lobiCP", CD_LOBI_CP)}</button></div>`;
  }
  return h + `</section>`;
}
{
  const _vp = vPRN;
  vPRN = function () { return kadCalonParlimen() + _vp.apply(this, arguments); };
}
