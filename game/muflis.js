// ============================================================
// HUTANG PERIBADI & MUFLIS (P0.2 Imbangan ekonomi)
// Sebelum ini duit sendiri boleh jatuh negatif tanpa sebarang akibat, jadi
// pemain yang boros tidak pernah benar-benar muflis. Modul ini memodelkan
// akibatnya (bukan cara mengelak hutang):
//   • Baki negatif dikenakan faedah tunggakan 1.5% sebulan.
//   • Bulan ke-1 negatif: notis pemiutang. Bulan ke-3: notis tuntutan kebankrapan.
//   • Negatif 6 bulan berturut-turut DAN hutang ≥ RM100,000 (ambang Akta
//     Insolvensi 1967): diisytiharkan muflis.
//   • Muflis yang belum dilepaskan hilang kelayakan menjadi Ahli Parlimen,
//     ADUN, Senator dan ahli majlis (Perkara 48 Perlembagaan Persekutuan dan
//     peruntukan setara dalam perlembagaan negeri), tidak boleh bertanding,
//     harta dijual oleh Jabatan Insolvensi dan separuh lebihan duit setiap
//     bulan diambil untuk membayar pemiutang.
//   • Pelepasan: hutang dijelaskan sepenuhnya, atau automatik selepas 3 tahun.
// State: S.hutang = { bulanNeg, muflis, sejak, tamat, baki, dibayar }
// ============================================================
const MUFLIS_AMBANG = 100000, MUFLIS_FAEDAH = 0.015, MUFLIS_BULAN = 6, MUFLIS_TEMPOH = 156;

function hutangS() { return (S.hutang ??= { bulanNeg: 0, muflis: false, sejak: null, tamat: null, baki: 0, dibayar: 0 }); }

function isytiharMuflis() {
  const H = hutangS();
  H.muflis = true; H.sejak = S.minggu; H.tamat = S.minggu + MUFLIS_TEMPOH; H.dibayar = 0;
  // 1. Harta peribadi dijual oleh Jabatan Insolvensi pada 70% nilai, ditolak baki pinjaman
  let jual = 0;
  for (const h of (S.harta || [])) jual += Math.max(0, Math.round((h.nilai || 0) * 0.7 - (h.pinjam?.baki || 0)));
  const bilHarta = (S.harta || []).length;
  if (bilHarta) { S.harta = []; if (jual) ubahWang(jual, "Harta dijual oleh Jabatan Insolvensi"); }
  // 2. Baki hutang yang tinggal dibekukan dan ditadbir oleh Jabatan Insolvensi
  H.baki = Math.max(0, -S.wang);
  if (H.baki) ubahWang(H.baki, "Hutang dipindahkan ke pentadbiran Jabatan Insolvensi");
  // 3. Hilang kelayakan jawatan dipilih dan dilantik
  const hilang = [];
  if (S.adun) { hilang.push(typeof wakil === "function" ? wakil() : "wakil rakyat"); S.adun = false; S.exco = null; S.mb = false; S.prn = S.minggu + 9; S.prk = true; }
  if (S.kabinet) { hilang.push("anggota kabinet"); S.kabinet = null; }
  if (S.senator?.aktif) { hilang.push("Senator"); S.senator.aktif = false; }
  if (S.majlis?.ahli) { hilang.push("ahli majlis"); S.majlis.ahli = false; }
  if (S.calon) { hilang.push("calon"); S.calon = false; }
  // 4. Akibat politik
  S.pengaruh = clamp(S.pengaruh - 15, 0, 100);
  S.viral = clamp((S.viral || 0) - 10, -50, 50);
  kesanSemua(-2);
  log(`⚖️ Mahkamah mengisytiharkan anda muflis atas petisyen pemiutang (hutang ${RM(H.baki + jual)}).${hilang.length ? ` Anda hilang kelayakan sebagai ${hilang.join(", ")}.` : ""}`, "buruk penting");
  if (typeof modal === "function") modal("⚖️ Diisytiharkan muflis", `<p>Pemiutang memfailkan petisyen kebankrapan dan Mahkamah Tinggi mengisytiharkan anda <b>muflis</b>. Hutang anda melebihi ${RM(MUFLIS_AMBANG)} dan akaun anda negatif selama ${MUFLIS_BULAN} bulan berturut-turut.</p>
    <ul>${bilHarta ? `<li>${bilHarta} harta peribadi dijual oleh Jabatan Insolvensi dengan hasil bersih ${RM(jual)}.</li>` : ""}
    <li>Baki hutang ${RM(H.baki)} kini ditadbir oleh Jabatan Insolvensi. Setiap bulan, separuh daripada duit anda melebihi RM5,000 diambil untuk membayar pemiutang.</li>
    ${hilang.length ? `<li>Orang muflis yang belum dilepaskan tidak layak memegang jawatan ini: <b>${esc(hilang.join(", "))}</b>.${hilang.some((x) => x !== "calon" && x !== "ahli majlis" && x !== "Senator" && x !== "anggota kabinet") ? " Kerusi anda dikosongkan dan pilihan raya kecil akan diadakan." : ""}</li>` : ""}
    <li>Anda tidak boleh bertanding dalam mana-mana pilihan raya sehingga dilepaskan.</li>
    <li>Pengaruh parti −15, tular −10 dan sokongan di semua DM menurun.</li></ul>
    <p class="kecil">Pelepasan berlaku apabila hutang dijelaskan sepenuhnya, atau secara automatik selepas 3 tahun (${tarikh(H.tamat).bulanTeks}).</p>`);
}

function lepasMuflis(sebab) {
  const H = hutangS();
  H.muflis = false; H.baki = 0; H.bulanNeg = 0; H.tamat = null;
  log(`✅ Anda dilepaskan daripada kebankrapan (${sebab}). Kelayakan untuk bertanding dan memegang jawatan dipulihkan.`, "baik penting");
}

function semakHutangBulanan() {
  const H = hutangS();
  if (H.muflis) {
    // Caruman kepada Jabatan Insolvensi: separuh duit melebihi RM5,000
    const potong = Math.min(H.baki, Math.max(0, Math.round((S.wang - 5000) * 0.5)));
    if (potong > 0) { ubahWang(-potong, "Caruman bulanan kepada Jabatan Insolvensi"); H.baki -= potong; H.dibayar += potong; }
    if (S.calon) { S.calon = false; log("🚫 Pencalonan anda ditolak kerana anda masih muflis dan belum dilepaskan.", "buruk penting"); }
    if (H.baki <= 0) lepasMuflis("hutang dijelaskan sepenuhnya");
    else if (S.minggu >= H.tamat) lepasMuflis("pelepasan automatik selepas 3 tahun");
    return;
  }
  if (S.wang >= 0) { if (H.bulanNeg) log("✅ Akaun peribadi kembali positif. Tuntutan pemiutang ditarik balik.", "baik"); H.bulanNeg = 0; return; }
  const faedah = Math.round(-S.wang * MUFLIS_FAEDAH);
  if (faedah) ubahWang(-faedah, "Faedah tunggakan hutang peribadi (1.5% sebulan)");
  H.bulanNeg++;
  const hutang = -S.wang;
  if (H.bulanNeg === 1) log(`⚠️ Akaun peribadi anda negatif (${RM(hutang)}). Pemiutang menghantar notis tuntutan dan faedah tunggakan 1.5% sebulan dikenakan.`, "buruk penting");
  else if (H.bulanNeg === 3) {
    kesanSemua(-0.3); S.viral = clamp((S.viral || 0) - 3, -50, 50);
    log(`📨 Notis tuntutan kebankrapan diserahkan kepada anda (hutang ${RM(hutang)}). ${hutang >= MUFLIS_AMBANG ? `Jika akaun masih negatif selepas ${MUFLIS_BULAN - 3} bulan lagi, pemiutang akan memfailkan petisyen kebankrapan.` : `Hutang masih di bawah ambang ${RM(MUFLIS_AMBANG)}, tetapi faedah terus bertambah.`} Berita tentang hutang anda mula tersebar.`, "buruk penting");
  } else if (H.bulanNeg >= MUFLIS_BULAN && hutang >= MUFLIS_AMBANG) isytiharMuflis();
}

// Kad status hutang dalam Ekonomi → Kewangan
function kadHutang() {
  const H = S.hutang;
  if (H?.muflis) {
    const bak = Math.max(0, H.tamat - S.minggu);
    return `<section class="kad amaran-hutang"><h3>⚖️ Status: muflis</h3>
      <p>Baki hutang di bawah Jabatan Insolvensi: <b>${RM(H.baki)}</b> · sudah dibayar <b>${RM(H.dibayar)}</b>.</p>
      <p class="kecil">Separuh daripada duit anda melebihi RM5,000 diambil setiap awal bulan. Pelepasan automatik dalam ${bak} minggu (${tarikh(H.tamat).bulanTeks}) atau sebaik hutang dijelaskan. Sehingga itu anda tidak boleh bertanding atau memegang jawatan wakil rakyat, Senator, anggota kabinet atau ahli majlis.</p></section>`;
  }
  if (S.wang >= 0) return "";
  const hutang = -S.wang, n = H?.bulanNeg || 0;
  return `<section class="kad amaran-hutang"><h3>⚠️ Akaun peribadi negatif</h3>
    <p>Hutang: <b class="merah">${RM(hutang)}</b> · bulan negatif berturut-turut: <b>${n}/${MUFLIS_BULAN}</b> · faedah tunggakan bulan depan: <b>${RM(Math.round(hutang * MUFLIS_FAEDAH))}</b>.</p>
    <p class="kecil">${hutang >= MUFLIS_AMBANG ? `Hutang sudah melepasi ambang kebankrapan ${RM(MUFLIS_AMBANG)}. Jika akaun masih negatif selama ${MUFLIS_BULAN} bulan berturut-turut, anda akan diisytiharkan muflis, hilang kelayakan sebagai wakil rakyat dan tidak boleh bertanding.` : `Hutang belum melepasi ambang kebankrapan ${RM(MUFLIS_AMBANG)}, tetapi faedah 1.5% sebulan akan terus menambahnya.`} Kurangkan perbelanjaan, jual harta atau tambah pendapatan untuk kembali positif.</p></section>`;
}

{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__muflis() {
    const w = S?.minggu, t0 = S ? tarikh() : null;
    const r = _ms.apply(this, arguments);
    if (S && !S.tamat && S.minggu !== w && tarikh().bulan !== t0.bulan) semakHutangBulanan();
    return r;
  };
  if (typeof vKewangan === "function") {
    const _vk = vKewangan;
    vKewangan = function vKewangan__muflis() { return kadHutang() + _vk.apply(this, arguments); };
  }
}
