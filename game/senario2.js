// ============================================================
// SENARIO TAMBAHAN (P3, pakej 6.1)
// Tiga senario baharu dengan keadaan mula yang sah dan objektif yang boleh dicapai:
//   majoritiTipis — ADUN kerajaan negeri yang hanya menang tipis; kekalkan kerajaan 2 tahun
//   pecahParti    — selepas perpecahan parti; pulihkan pengaruh dan sokongan dalam 3 tahun
//   krisisEkonomi — ekonomi merudum dan kos sara hidup tinggi; pulihkan ekonomi dalam 3 tahun
// Setiap senario menetapkan keadaan mula melalui fungsi k() (dipanggil selepas gameBaru),
// dan objektifnya disemak oleh semakCabaran() dalam lanjutan.js.
// Tekanan berterusan senario (contoh: kejutan ekonomi tahun pertama) dikendalikan di sini.
// ============================================================
const mulaCabaran = () => S.cabaran?.mula ?? 0;
if (typeof SENARIO === "object") {
  Object.assign(SENARIO, {
    majoritiTipis: {
      nama: "🎯 Cabaran: Kerajaan majoriti tipis",
      teks: "Anda ADUN dalam kerajaan negeri yang hanya menang dengan majoriti tipis. Kestabilan kerajaan rendah dan pembangkang sedang mengumpul akuan berkanun. Kekalkan kerajaan negeri selama 2 tahun.",
      k: () => {
        S.adun = true; S.pengaruh = Math.max(S.pengaruh, 30);
        if (gab() !== "BEBAS") {
          S.kerajaan = [gab()];
          try { const J = juris(idJurisSaya()); if (J) J.kerajaan = [gab()]; } catch (e) { /* abai */ }
        }
        if (typeof tadbir === "function") { const T = tadbir(); T.kestabilan = 35; T.sd = 0; }
        S._senTekanan = { jenis: "majoriti", hingga: S.minggu + 26 };
      },
      obj: {
        teks: "Kerajaan negeri gabungan anda kekal berkuasa selama 104 minggu",
        had: 104,
        ok: () => S.minggu - mulaCabaran() >= 104 && kerajaanNegeri(),
        gagal: () => !kerajaanNegeri(),
      },
    },
    pecahParti: {
      nama: "🎯 Cabaran: Selepas perpecahan parti",
      teks: "Parti anda baru berpecah. Separuh pemimpin keluar menubuhkan puak serpihan, pengundi keliru dan pimpinan curiga terhadap semua orang. Pulihkan pengaruh parti ke 45 dan sokongan purata ke 50% dalam 3 tahun.",
      k: () => {
        S.pengaruh = 20; S.viral = -8;
        if (DM.length) kesanSemua(-6);
        if (typeof ubahHub === "function") ubahHub(-15);
        if (typeof ingatPolitik === "function") {
          ingatPolitik("pimpinan", -20, "Parti baru berpecah dan pimpinan mencurigai semua orang yang tidak jelas kesetiaannya", true);
          ingatPolitik("pengundi", -10, "Pengundi keliru dengan perpecahan parti", true);
        }
        S._senTekanan = { jenis: "pecah", hingga: S.minggu + 26 };
        S._puakSerpihan = true; // dibaca oleh sistem puak dalaman
      },
      obj: { teks: "Pengaruh parti 45 dan sokongan purata 50%", had: 156, ok: () => S.pengaruh >= 45 && sokPurata() >= 50 },
    },
    krisisEkonomi: {
      nama: "🎯 Cabaran: Krisis ekonomi",
      teks: "Ekonomi negara merudum, harga barang melambung dan rakyat marah. Tekanan ekonomi berterusan sepanjang tahun pertama. Pulihkan indeks ekonomi ke 55 dan kekalkan sokongan purata sekurang-kurangnya 45% dalam 3 tahun.",
      k: () => {
        tetapkanWang(200000);
        if (typeof ekonomi === "function") ekonomi().indeks = 30;
        if (typeof tadbir === "function") tadbir().kosHidup = 80;
        if (DM.length) kesanSemua(-4);
        S._senTekanan = { jenis: "ekonomi", hingga: S.minggu + 52 };
      },
      obj: {
        teks: "Indeks ekonomi 55 dengan sokongan purata 45% atau lebih",
        had: 156,
        ok: () => (typeof ekonomi === "function" ? ekonomi().indeks : 60) >= 55 && sokPurata() >= 45,
        gagal: () => S.minggu - mulaCabaran() > 26 && sokPurata() < 30,
      },
    },
  });
}
// Tekanan berterusan senario: dikenakan setiap minggu hingga tarikh tamat tekanan
function tekananSenario() {
  const T = S._senTekanan; if (!T || S.minggu > T.hingga) return;
  if (T.jenis === "ekonomi" && typeof ekonomi === "function") {
    denganPunca("Kejutan ekonomi senario krisis", () => {
      ekonomi().indeks = clamp(ekonomi().indeks - 0.35, 5, 95);
      if (Math.random() < 0.15) { kesanSemua(-0.15); log("📉 Harga barang naik lagi; rakyat menyalahkan ahli politik yang dilihat tidak berbuat apa-apa.", "buruk"); }
    });
  } else if (T.jenis === "majoriti" && typeof tadbir === "function") {
    // Pembangkang terus memujuk wakil kerajaan dalam enam bulan pertama
    if (Math.random() < 0.12) { const t = tadbir(); t.kestabilan = clamp(t.kestabilan - 2, 0, 100); log("🕵️ Khabar angin: pembangkang memujuk seorang wakil kerajaan menandatangani akuan berkanun. Kestabilan kerajaan menurun.", "buruk"); }
  } else if (T.jenis === "pecah") {
    if (Math.random() < 0.1) denganPunca("Serangan puak serpihan parti", () => { kesanSemua(-0.2); log("💢 Puak serpihan parti menyerang anda secara terbuka di media sosial.", "buruk"); });
  }
}
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__senario2() {
    const w0 = S?.minggu, r = _ms.apply(this, arguments);
    try { if (S && S.minggu !== w0) tekananSenario(); } catch (e) { console.error(e); }
    return r;
  };
}
