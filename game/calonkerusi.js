// ============================================================
// BERTANDING DI MANA-MANA KERUSI
// (1) Kerusi utama: pemain boleh memohon / melobi untuk bertanding di
//     mana-mana kerusi DUN atau Parlimen (dalam atau luar negeri).
//     Jika direstui, pemain "pindah gelanggang": kawasan permainan &
//     DM bertukar ke kerusi itu.
// (2) Kerusi kedua: calon DUN boleh turut bertanding satu kerusi
//     Parlimen (atau sebaliknya) di mana-mana. Keputusannya disimulasi
//     bersama pilihan raya peringkat itu; kempen melalui Jelajah.
// (3) Arahan pimpinan: menjelang pilihan raya, pimpinan parti mungkin
//     meminta pemain bertanding di kerusi lain (kerusi panas).
// Presiden parti menentukan kerusinya sendiri tanpa lobi.
// State: S.tanding = { restu, restuParti, lulus:{key,w,parti}, kedua:{...}, cuba:{}, arahan }
// ============================================================

// binaDM: Parlimen di negeri ber-DUN = gabungan DM semua DUN di bawahnya
{
  const _bd = binaDM;
  binaDM = function binaDM__calonkerusi() {
    const K = S.kerusi, data = DM_DATA[K.nid];
    if (!K.dkod && data && !data[K.pkod + "|-"]) {
      const asal = data, gabung = Object.keys(asal).filter((x) => x.startsWith(K.pkod + "|")).flatMap((x) => asal[x]);
      DM_DATA[K.nid] = { ...asal, [K.pkod + "|-"]: gabung };
      try { _bd.apply(this, arguments); } finally { DM_DATA[K.nid] = asal; }
      return;
    }
    return _bd.apply(this, arguments);
  };
}
const jurisKerusi = (k) => (k.dkod ? k.nid : "pusat");
const tarikhJuris = (id) => { const J = juris(id); return J.tarikh ?? J.mula + PENGGAL_MAX; };
const labelPenuh = (k) => `${k.jenis === "dun" ? "DUN" : "Parlimen"} ${k.label} (${k.nnama})`;
function tanding() {
  S.tanding ??= { restu: null, restuParti: null, lulus: null, kedua: null, cuba: {}, arahan: null };
  const T = S.tanding;
  // migrasi daripada modul lobi Parlimen lama
  if (S.calonP) {
    const key = `P|${S.kerusi.nid}|${S.calonP.pkod}`;
    if (S.calonP.pindah != null) { T.restu = kunciKerusiSaya(); T.restuParti = S.calonP.parti; }
    else if (S.calonP.lulus) T.lulus = { key, w: S.calonP.w, parti: S.calonP.parti };
    delete S.calonP;
  }
  if (T.lulus && (T.lulus.parti !== S.parti || juris(jurisKerusi(semuaKerusi().byKey[T.lulus.key])).mula > T.lulus.w)) T.lulus = null;
  if (T.restu && T.restu !== kunciKerusiSaya()) T.restu = null;
  const K2 = T.kedua;
  if (K2 && K2.parti !== S.parti && !K2.menang) T.kedua = null;
  return T;
}
const kerusiKedua = () => { const K2 = tanding().kedua; return K2 ? { ...K2, k: semuaKerusi().byKey[K2.key] } : null; };

// ---------- Peluang & kos ----------
function jarakKerusi(k) {
  if (k.nid !== S.kerusi.nid) return "luar";
  if (k.pkod === S.kerusi.pkod) return "rumah"; // DUN/Parlimen yang bertindih dengan kawasan sendiri
  return "negeri";
}
function kosTanding(k) { if (S.presiden) return 0; return { rumah: 5000, negeri: 8000, luar: 12000 }[jarakKerusi(k)]; }
function peluangTanding(k, jenis) {
  if (S.presiden) return 100;
  let v = 10 + S.pengaruh * 0.5 + lvl("rangkaian") * 2 + lvl("rundingan") * 1.5;
  if (S.pj?.sayap === "induk") v += S.pj.jaw === "ketua" ? 25 : 10; else if (S.pj) v += 6;
  if (ketuaNegeri()) v += 22; else if (S.pjPusat) v += 18; else if (S.pjNegeri || S.lantik.negeri) v += 8;
  if (S.lantik.pusat) v += 8;
  if (S.adun) v += 8;
  if (kabinet()) v += 15;
  v += { rumah: 0, negeri: -8, luar: -18 }[jarakKerusi(k)];
  // Kerusi kedua yang bertindih (DUN dalam Parlimen sendiri / Parlimen yang menaungi DUN sendiri) lazim diberi kepada calon tempatan
  if (jenis === "kedua") v += jarakKerusi(k) === "rumah" ? 25 : -4;
  if (S.calon) v += 8;
  // Kegigihan: setiap lobi yang gagal untuk kerusi ini menambah peluang
  v += 10 * (S.tanding?.cuba?.[jenis + "|" + k.key] || 0);
  // kerusi milik rakan gabungan kali lepas
  const h = k.undi || {};
  if (h[gab()] == null && RAKAN[gab()] && h[RAKAN[gab()]] != null) v -= 25;
  else if (ahliBlok(gab()).length > 1) v -= 5;
  // kerusi yang kalah teruk kali lepas lebih mudah diberi (tiada orang mahu)
  const u = ramalUndi(k), b = pengundiBlok(u, gab()), lawan = Math.max(0, ...Object.entries(u).filter(([g]) => g !== b).map(([, x]) => x));
  if ((u[b] || 0) - lawan < -15) v += 10;
  return clamp(v, jenis === "kedua" && jarakKerusi(k) === "rumah" ? 45 : 3, 97);
}
const MAKS_CUBA_TDG = 5, CD_TDG = { utama: 4, kedua: 2 };
// Masa: kerusi utama hanya boleh ditukar sebelum calon ditetapkan (8 minggu sebelum mengundi)
function bolehTukarUtama() { return typeof fasaPRN !== "function" || fasaPRN() === "awal"; }
function bolehKedua(k) { return k && k.jenis !== jenisKerusi() && S.minggu < tarikhJuris(jurisKerusi(k)) - 1; }

// ---------- Tindakan ----------
function mohonTanding(jenis) {
  if (!adaParti()) return toast("Anda perlu menjadi ahli parti.");
  const T = tanding(), k = semuaKerusi().byKey[S._tdgK];
  if (!k) return toast("Pilih kerusi dahulu.");
  if (k.key === kunciKerusiSaya()) return toast("Itu kerusi anda sekarang.");
  if (jenis === "utama" && !bolehTukarUtama()) return toast("Calon sudah ditetapkan: kerusi utama tidak boleh ditukar lagi.");
  if (jenis === "kedua" && !bolehKedua(k)) return toast(k.jenis === jenisKerusi() ? "Kerusi kedua mesti jenis berbeza (DUN + Parlimen)." : "Terlalu hampir hari mengundi.");
  const ck = jenis + "|" + k.key;
  if ((T.cuba[ck] || 0) >= MAKS_CUBA_TDG && !S.presiden) return toast(`Lobi maksimum (${MAKS_CUBA_TDG} kali) untuk kerusi ini.`);
  if (!S.presiden && sejukLagi("tdg_" + jenis, CD_TDG[jenis])) return render();
  const kos = kosTanding(k);
  if (kos && !bayar(kos, $("#tdg-src")?.value || "sendiri")) { delete S.cd["tdg_" + jenis]; return render(); }
  T.cuba[ck] = (T.cuba[ck] || 0) + 1; xp("rangkaian", 6); xp("rundingan", 5);
  if (S.presiden) { luluskanTanding(k, jenis, "Presiden"); return simpan(), render(); }
  // Permohonan diproses berperingkat: Kawasan → Negeri (→ Pusat bagi Parlimen)
  const tahap = k.jenis === "dun" ? ["kawasan", "negeri"] : ["kawasan", "negeri", "pusat"];
  T.mohon ??= {};
  T.mohon[jenis] = { key: k.key, jenis, tahap, i: 0, w: S.minggu, lobi: {}, pengarah: {}, sejarah: [], pel0: peluangTanding(k, jenis) };
  log(`📝 Permohonan bertanding di ${labelPenuh(k)}${jenis === "kedua" ? " (kerusi kedua)" : ""} dihantar kepada ${namaPemutus("kawasan", k)}. Proses: ${tahap.map(namaTahap).join(" → ")}.`, "penting");
  simpan(); render();
}
const namaTahap = (lv) => ({ kawasan: `🏢 ${templat()?.unit || "Bahagian"}`, negeri: "🏛️ Negeri", pusat: "🇲🇾 Pusat" })[lv];
// Siapa membuat keputusan pada setiap peringkat
function namaPemutus(lv, k) {
  const p = parti().id, unit = templat()?.unit || "Bahagian";
  if (lv === "kawasan") return `Ketua ${p} ${unit} ${k.pnama}`;
  if (lv === "negeri") return `${isiNama(LANTIKAN.negeri.find((x) => x.id === "ketua").nama).replace(S.kerusi.nnama, k.nnama)}`;
  return `Presiden ${p}`;
}
// Pemain sendiri ialah pemutus di peringkat itu?
function sayaPemutus(lv, k) {
  if (lv === "kawasan") return k.nid === S.kerusi.nid && k.pkod === S.kerusi.pkod && ketuaPeringkat("kawasan");
  if (lv === "negeri") return k.nid === S.kerusi.nid && ketuaNegeri();
  return !!S.presiden;
}
// Pengarah Pilihan Raya (parti atau gabungan) di peringkat itu
function sayaPengarah(lv) { return S.lantik?.[lv] === "pengarah" || S.jwtGab?.[lv]?.jaw === "pengarahPR"; }
const KOS_LOBI_TAHAP = { kawasan: 2000, negeri: 5000, pusat: 10000 }, KOS_PENGARAH = { kawasan: 1500, negeri: 3000, pusat: 6000 };
function peluangTahap(M) {
  const lv = M.tahap[M.i], k = semuaKerusi().byKey[M.key];
  if (sayaPemutus(lv, k)) return 100;
  const asas = 100 * Math.pow(clamp(M.pel0, 3, 97) / 100, 1 / M.tahap.length);
  return clamp(asas + 12 * (M.lobi[lv] || 0) + (M.pengarah[lv] ? 10 : 0) + (sayaPengarah(lv) ? 25 : 0), 5, 98);
}
function lobiTahap(jenis, siapa) {
  const M = tanding().mohon?.[jenis]; if (!M) return;
  const lv = M.tahap[M.i], k = semuaKerusi().byKey[M.key];
  if (siapa === "ketua") {
    if ((M.lobi[lv] || 0) >= 2) return toast("Sudah 2 kali melobi di peringkat ini.");
    if (!bayar(KOS_LOBI_TAHAP[lv], $("#tdg-src")?.value || "sendiri")) return render();
    M.lobi[lv] = (M.lobi[lv] || 0) + 1; xp("rundingan", 5); xp("rangkaian", 4);
    log(`🤝 Anda melobi ${namaPemutus(lv, k)} untuk menyokong permohonan anda di ${k.label}.`);
  } else {
    if (M.pengarah[lv]) return toast("Sudah berunding dengan Pengarah Pilihan Raya peringkat ini.");
    if (!bayar(KOS_PENGARAH[lv], $("#tdg-src")?.value || "sendiri")) return render();
    M.pengarah[lv] = true; xp("strategi", 5);
    log(`🧭 Anda membentangkan data & strategi kemenangan ${k.label} kepada Pengarah Pilihan Raya ${namaTahap(lv).slice(3)}.`);
  }
  simpan(); render();
}
function batalMohon(jenis) { const T = tanding(); if (T.mohon) delete T.mohon[jenis]; log("Permohonan bertanding ditarik balik."); simpan(); render(); }
// Proses mingguan: satu peringkat setiap minggu (dipercepat jika pilihan raya hampir)
function prosesMohon() {
  const T = tanding(); if (!T.mohon) return;
  for (const jenis of Object.keys(T.mohon)) {
    const M = T.mohon[jenis], k = semuaKerusi().byKey[M.key];
    if (!k || (jenis === "utama" && !bolehTukarUtama()) || (jenis === "kedua" && !bolehKedua(k))) { delete T.mohon[jenis]; log(`⌛ Permohonan bertanding di ${k?.label || "kerusi"} luput (calon sudah ditetapkan).`); continue; }
    const segera = S.prn - S.minggu <= 10 || (jenis === "kedua" && tarikhJuris(jurisKerusi(k)) - S.minggu <= 10);
    let langkah = segera ? M.tahap.length : 1;
    while (langkah-- > 0 && M.i < M.tahap.length && S.minggu > M.w) {
      const lv = M.tahap[M.i], pemutus = namaPemutus(lv, k), sendiri = sayaPemutus(lv, k), pel = peluangTahap(M);
      if (sendiri || Math.random() * 100 < pel) {
        M.sejarah.push({ lv, hasil: "lulus", pemutus: sendiri ? "Anda sendiri" : pemutus });
        log(`✅ ${sendiri ? `Anda sendiri (pemutus peringkat ${namaTahap(lv).slice(3)}) meluluskan` : `${pemutus} menyokong`} permohonan anda di ${k.label}${!sendiri && sayaPengarah(lv) ? " (atas syor anda sebagai Pengarah Pilihan Raya)" : ""}.`, "baik");
        M.i++;
      } else {
        M.sejarah.push({ lv, hasil: "tolak", pemutus });
        log(`❌ ${pemutus} menolak permohonan anda bertanding di ${labelPenuh(k)} (peringkat ${namaTahap(lv).slice(3)}).`, "buruk");
        S.pengaruh = clamp(S.pengaruh - 0.5, 0, 100);
        modal("❌ Permohonan Ditolak", `<p><b>${esc(pemutus)}</b> tidak menyokong permohonan anda bertanding di <b>${esc(labelPenuh(k))}</b>.</p><p class="kecil">Cuba lagi: setiap permohonan yang gagal menaikkan peluang seterusnya. Lobi ketua dan berunding dengan Pengarah Pilihan Raya di setiap peringkat membantu.</p>`);
        delete T.mohon[jenis]; break;
      }
    }
    if (T.mohon[jenis] && M.i >= M.tahap.length) { delete T.mohon[jenis]; luluskanTanding(k, jenis, M.sejarah.map((x) => x.pemutus).join(", ")); }
  }
}
function luluskanTanding(k, jenis, oleh) {
  const T = tanding(); tambahPengaruh(0.5);
  if (jenis === "utama") {
    T.lulus = { key: k.key, w: S.minggu, parti: S.parti };
    log(`🎯 ${S.presiden ? "Sebagai Presiden, anda menetapkan" : `Permohonan diluluskan (${oleh}):`} anda bertanding di ${labelPenuh(k)}.`, "baik penting");
    sahkanPindah(k.key, true);
  } else {
    setKedua(k, "permohonan");
    modal("➕ Kerusi Kedua Diluluskan", `<p>${S.presiden ? "Anda menamakan diri anda" : `Permohonan anda diluluskan oleh <b>${esc(oleh)}</b>. Anda dinamakan`} sebagai calon <b>${esc(labelPenuh(k))}</b>, selain ${esc(kerusiLabel())}.</p><p class="kecil">Anda kini bertanding <b>dua kerusi serentak</b>. Keputusan ditentukan pada pilihan raya ${k.jenis === "dun" ? "DUN " + esc(k.nnama) : "Parlimen (PRU)"}. Turun berkempen di sana melalui <b>Kawasan → Jelajah</b>.</p>`);
  }
}
function setKedua(k, sebab) {
  const T = tanding();
  T.kedua = { key: k.key, jenis: k.jenis, juris: jurisKerusi(k), parti: S.parti, w: S.minggu, lulus: true, menang: false, sebab };
  log(`➕ Anda calon kerusi kedua: ${labelPenuh(k)}.`, "baik");
}
function tarikDiriKedua() {
  const K2 = kerusiKedua(); if (!K2) return;
  if (K2.menang) return toast("Anda wakil rakyat kerusi itu sehingga pilihan raya akan datang.");
  S.tanding.kedua = null; S.pengaruh = clamp(S.pengaruh - 1, 0, 100);
  log(`Anda menarik diri daripada bertanding ${labelPenuh(K2.k)}.`); simpan(); render();
}
function sahkanPindah(key, baru) {
  const k = semuaKerusi().byKey[key]; if (!k) return;
  const ada = [];
  if (S.adun) ada.push(`kerusi ${wakil()} ${kerusiLabel()}`);
  if (S.exco) ada.push(S.mb ? `jawatan ${gelaranKetua()}` : "jawatan Exco");
  modal(`🔁 Pindah gelanggang ke ${k.label}?`, `<p>${baru ? "✅ Direstui! " : ""}Anda akan bertanding <b>${esc(labelPenuh(k))}</b> sebagai kerusi utama, bukan lagi ${esc(kerusiLabel())}.</p>
    <ul class="kecil"><li>Kawasan & DM bertukar kepada DM di ${esc(k.label)} (${jarakKerusi(k) === "luar" ? "luar negeri: anda dianggap <b>calon payung terjun</b>, sokongan awal lebih rendah" : jarakKerusi(k) === "negeri" ? "kawasan baharu dalam negeri yang sama: sokongan awal sedikit rendah" : "sokongan DM yang bertindih dibawa bersama"}).</li>
    <li>Pilihan raya anda kini ${k.jenis === "dun" ? "PRN " + esc(k.nnama) : "PRU (Parlimen)"}.</li>
    ${ada.length ? `<li>⚠️ Anda <b>melepaskan ${ada.join(" dan ")}</b>.</li>` : ""}
    <li>Aduan kawasan lama diserahkan kepada pengganti anda. Jawatan parti anda kekal.</li></ul>
    ${baru ? `<p class="kecil">Atau pindah kemudian: restu ini kekal sehingga pilihan raya kerusi itu (menu Pilihan Raya).</p>` : ""}`,
    [["Ya, pindah sekarang", () => pindahKerusi(key)], [baru ? "Nanti dulu" : "Batal", null]]);
}
async function pindahKerusi(key) {
  const T = tanding(), k = semuaKerusi().byKey[key]; if (!k) return;
  if (!bolehTukarUtama()) return toast("Calon sudah ditetapkan: kerusi utama tidak boleh ditukar lagi.");
  try { await muatDM(k.nid); } catch (e) { return toast("Data DM gagal dimuat. Cuba lagi."); }
  const jarak = jarakKerusi(k), labelLama = kerusiLabel();
  // Ambil kerajaan peringkat baharu SEBELUM S.kerusi ditukar (nasional() menyegerak S.kerajaan ke juris semasa)
  const kerBaru = [...juris(jurisKerusi(k)).kerajaan];
  const lamaDM = DM.map((d) => d.kod), lamaBonus = [...(S.bonus || [])];
  if (S.adun) { S.adun = false; S.exco = null; S.mb = false; }
  const { n, p, d } = cariKerusi(k.nid, k.pkod, k.dkod);
  S.kerusi = { nid: n.id, nnama: n.nama, pkod: p.kod, pnama: p.nama, dkod: d?.kod || null, dnama: d?.nama || null,
    pemilih: d ? d.pemilih : p.pemilih, kaum: (d ? d.kaum : p.kaum) || S.kerusi.kaum, hasil: d ? d.prn : p.pru };
  S.kerajaan = kerBaru;
  S.bonus = null; binaDM();
  const peta = {}; lamaDM.forEach((x, i) => (peta[x] = i));
  const awal = { rumah: 0, negeri: -1, luar: -2.5 }[jarak];
  S.bonus = DM.map((x) => (peta[x.kod] != null ? lamaBonus[peta[x.kod]] || 0 : awal));
  const idx = (i) => { const j = i == null ? -1 : DM.findIndex((x) => x.kod === lamaDM[i]); return j < 0 ? null : j; };
  S.aduan = (S.aduan || []).filter((a) => idx(a.dm) != null).map((a) => ({ ...a, dm: idx(a.dm) }));
  (S.rujukan || []).forEach((r) => { if (r.dm != null) r.dm = idx(r.dm); });
  if (S.jl) S.jl.dm = idx(S.jl.dm) ?? 0;
  S.dmPilih = 0; S.calon = false; S.manifesto = null; S.jelajah = null;
  T.restu = kunciKerusiSaya(); T.restuParti = S.parti; T.lulus = null;
  // kerusi kedua mesti jenis berbeza
  if (T.kedua && !T.kedua.menang && (T.kedua.key === key || T.kedua.jenis === jenisKerusi())) { log(`Kerusi kedua ${T.kedua.key.split("|").pop()} digugurkan (jenis sama dengan kerusi utama baharu).`); T.kedua = null; }
  if (typeof segerakPRN === "function") segerakPRN();
  if (typeof _cacheDewan === "object") Object.keys(_cacheDewan).forEach((x) => delete _cacheDewan[x]);
  if (jarak === "luar") S.viral = clamp(S.viral - 1, -50, 50);
  log(`🔁 Anda berpindah gelanggang daripada ${labelLama} ke ${labelPenuh(k)} (${DM.length} DM).${jarak === "luar" ? " Penduduk tempatan melabel anda calon payung terjun: perlu kerja keras!" : ""}`, "penting");
  TAB = "kawasan"; if (typeof SUBTAB === "object") SUBTAB.kawasan = "saya";
  simpan(); render();
}

// ---------- Keputusan kerusi kedua ----------
function bonusCalonKedua() { return clamp(1.5 + S.pengaruh * 0.04 + S.viral * 0.04 + lvl("pidato") * 0.3, 0, 7); }
{
  const _jpr = jalankanPilihanRaya;
  jalankanPilihanRaya = function jalankanPilihanRaya__calonkerusi(id) {
    const T = tanding(), K2 = T.kedua;
    if (!K2 || K2.juris !== id) return _jpr.apply(this, arguments);
    const N = nasional(), bertanding = K2.lulus && K2.parti === S.parti && gab() !== "BEBAS";
    if (bertanding) N.luarK[K2.key] = (N.luarK[K2.key] || 0) + bonusCalonKedua();
    const r = _jpr.apply(this, arguments);
    const k = semuaKerusi().byKey[K2.key];
    if (!bertanding) {
      if (K2.menang) log(`Penggal anda sebagai wakil ${k.label} tamat (tidak mempertahankan kerusi).`);
      T.kedua = null; return r;
    }
    const u = N.hasil[K2.key] || {}, w = N.kerusi[K2.key], menang = w === pengundiBlok(u, gab());
    K2.menang = menang; K2.lulus = false; K2.mula = S.minggu;
    if (menang) {
      log(`🎉 Kerusi kedua: anda MENANG ${labelPenuh(k)} (${(u[w] || 0).toFixed(1)}%). Anda kini ${k.jenis === "dun" ? "ADUN" : "Ahli Parlimen"} ${k.label}.`, "baik penting");
      tambahPengaruh(3);
    } else {
      log(`😞 Kerusi kedua: anda kalah di ${labelPenuh(k)} kepada ${w}.`, "buruk");
      T.kedua = null;
    }
    setTimeout(() => { try { toast(menang ? `🎉 Menang kerusi kedua ${k.label}!` : `Kalah di kerusi kedua ${k.label}.`); } catch (e) {} }, 50);
    try { kiraUndiKedua(k, u, menang, w); } catch (e) {}
    return r;
  };
}
// Wakil rakyat kerusi kedua: status, elaun & gelaran
const mpKedua = () => { const K2 = S.tanding?.kedua; return !!(K2?.menang && K2.jenis === "parlimen"); };
const adunKedua = () => { const K2 = S.tanding?.kedua; return !!(K2?.menang && K2.jenis === "dun"); };
{
  const _mp = mp;
  mp = function mp__calonkerusi() { return _mp() || mpKedua(); };
  gajiKerajaan = function gajiKerajaan__calonkerusi() {
    const G = GAJI_KERAJAAN; let g = 0;
    if (S.adun) g += _mp() ? G.mp : G.adun;
    if (mpKedua()) g += G.mp; else if (adunKedua()) g += G.adun;
    if (S.exco?.length) g += S.mb ? G.mb : G.exco;
    if (senator()) g += G.senator;
    if (kabinet()) g += G[kabinet()];
    if (ahliMajlis()) g += G.majlis;
    return g;
  };
  const _jb = jawatanBersusun;
  jawatanBersusun = function jawatanBersusun__calonkerusi() {
    const L = _jb.apply(this, arguments), K2 = kerusiKedua();
    if (K2?.menang) L.push({ t: `${K2.jenis === "dun" ? "ADUN" : "Ahli Parlimen"} ${K2.k.dkod || K2.k.pkod}`, skor: K2.jenis === "dun" ? 55 : 59, kat: "Kerajaan" });
    else if (K2?.lulus) L.push({ t: `Calon ${K2.k.label}`, skor: 20, kat: "Pilihan Raya" });
    return L.sort((a, b) => b.skor - a.skor);
  };
}

// ---------- Arahan pimpinan: bertanding di kerusi lain ----------
function calonKerusiPanas(jenis) {
  const K = semuaKerusi(), L = (jenis === "dun" ? K.D : K.P).filter((k) => k.key !== kunciKerusiSaya() && k.key !== S.tanding?.kedua?.key);
  const dalam = L.filter((k) => k.nid === S.kerusi.nid), pilih = Math.random() < 0.6 && dalam.length ? dalam : L;
  const skor = pilih.map((k) => { const u = ramalUndi(k), b = pengundiBlok(u, gab()), lw = Math.max(0, ...Object.entries(u).filter(([g]) => g !== b).map(([, x]) => x)); return { k, beza: (u[b] || 0) - lw }; });
  skor.sort((a, b) => Math.abs(a.beza) - Math.abs(b.beza));
  const atas = skor.slice(0, 12);
  return atas[Math.floor(Math.random() * atas.length)]?.k;
}
function arahanPimpinan() {
  const T = tanding();
  const kedua = !T.kedua && Math.random() < 0.5;
  const jenis = kedua ? (jenisKerusi() === "dun" ? "parlimen" : "dun") : Math.random() < 0.5 ? "dun" : "parlimen";
  const k = calonKerusiPanas(jenis); if (!k) return;
  if (kedua && !bolehKedua(k)) return;
  T.arahan = S.prn;
  const pemimpin = S.pjPusat || S.lantik.pusat ? `Presiden ${parti().id}` : `pimpinan ${parti().id} Negeri ${S.kerusi.nnama}`;
  const u = ramalUndi(k), b = pengundiBlok(u, gab());
  log(`📨 ${pemimpin} meminta anda bertanding di ${labelPenuh(k)}${kedua ? " sebagai kerusi kedua" : ""}.`, "penting");
  modal("📨 Arahan Pimpinan Parti", `<p><b>${esc(pemimpin)}</b> meminta anda bertanding di <b>${esc(labelPenuh(k))}</b>${kedua ? `, <b>selain</b> ${esc(kerusiLabel())} (bertanding dua kerusi)` : `, <b>menggantikan</b> ${esc(kerusiLabel())}`}.</p>
    <p class="kecil">Ramalan undi ${esc(gab())} di sana: ${(u[b] || 0).toFixed(1)}%. Ini kerusi panas yang memerlukan calon berprofil tinggi.</p>
    <p class="kecil">Menolak arahan pimpinan akan menjejaskan pengaruh anda dalam parti.</p>`,
    [["Terima", () => { if (kedua) { setKedua(k, "arahan pimpinan"); tambahPengaruh(2); simpan(); render(); } else { T.lulus = { key: k.key, w: S.minggu, parti: S.parti }; tambahPengaruh(2); sahkanPindah(k.key, true); } }],
     ["Tolak", () => { S.pengaruh = clamp(S.pengaruh - 3, 0, 100); log(`Anda menolak arahan pimpinan untuk bertanding di ${k.label}.`, "buruk"); simpan(); render(); }]]);
}
{
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__calonkerusi() {
    const r = _tm.apply(this, arguments);
    try {
      const T = tanding(), lagi = S.prn - S.minggu;
      prosesMohon();
      if (adaParti() && !S.presiden && gab() !== "BEBAS" && T.arahan !== S.prn && lagi <= 22 && lagi > 9 && S.pengaruh >= 25 && Math.random() < 0.07 + S.pengaruh * 0.0008) arahanPimpinan();
    } catch (e) { console.error(e); }
    return r;
  };
}

// ---------- Paparan ----------
function kadTanding() {
  if (!S || !adaParti()) return "";
  const T = tanding(), K = semuaKerusi(), K2 = kerusiKedua();
  S._tdgN ??= S.kerusi.nid;
  const n = cariNegeri(S._tdgN) || cariNegeri(S.kerusi.nid);
  if (!K.byKey[S._tdgK] || K.byKey[S._tdgK].nid !== n.id) S._tdgK = jenisKerusi() === "dun" ? `P|${S.kerusi.nid}|${S.kerusi.pkod}` : (K.D.find((k) => k.nid === n.id)?.key || K.P.find((k) => k.nid === n.id).key);
  if (K.byKey[S._tdgK]?.nid !== n.id) S._tdgK = K.P.find((k) => k.nid === n.id).key;
  const k = K.byKey[S._tdgK];
  let h = `<section class="kad"><h3>🎯 Kerusi Pertandingan</h3>
    <div class="baris-s"><span>Kerusi utama</span><b>${esc(jenisKerusi() === "dun" ? "DUN" : "Parlimen")} ${esc(kerusiLabel())}${T.restu === kunciKerusiSaya() ? " ✅ direstui" : ""}</b></div>
    <div class="baris-s"><span>Kerusi kedua</span><b>${K2 ? `${esc(labelPenuh(K2.k))} · ${K2.menang ? "🏛️ wakil rakyat" : "🗳️ calon"}` : "Tiada"}</b></div>`;
  if (K2) h += `<div class="baris">${K2.menang ? "" : `<button class="kedua" onclick="S.jelajah={nid:'${K2.k.nid}',pkod:'${K2.k.pkod}',dkod:${K2.k.dkod ? `'${K2.k.dkod}'` : "null"},dm:0,skop:'${K2.k.dkod ? "dun" : "parlimen"}'};TAB='kawasan';SUBTAB.kawasan='jelajah';render()">📣 Kempen di ${esc(K2.k.label)} (Jelajah)</button><button class="kedua" onclick="tarikDiriKedua()">Tarik diri</button>`}</div>
    <p class="kecil">${K2.menang ? `Anda memegang dua kerusi (elaun kedua-dua kerusi). Penggal tamat pada pilihan raya ${K2.jenis === "dun" ? "DUN " + esc(K2.k.nnama) : "Parlimen"} akan datang.` : `Keputusan pada pilihan raya ${K2.jenis === "dun" ? "DUN " + esc(K2.k.nnama) : "Parlimen (PRU)"} · jangkaan ${tarikh(tarikhJuris(K2.juris)).teks}. Peluang ikut sentimen, kempen anda di sana dan profil anda.`}</p>`;
  if (T.lulus) {
    const kl = K.byKey[T.lulus.key];
    h += `<p>✅ Pimpinan merestui anda bertanding di <b>${esc(labelPenuh(kl))}</b>.</p><div class="baris"><button onclick="sahkanPindah('${kl.key}')">🔁 Pindah gelanggang ke ${esc(kl.label)}</button><button class="kedua" onclick="S.tanding.lulus=null;simpan();render()">Batal</button></div>`;
  }
  for (const [jenis, M] of Object.entries(T.mohon || {})) {
    const km = K.byKey[M.key], lv = M.tahap[M.i];
    h += `<div class="mohon-trek"><b>📝 Permohonan ${jenis === "kedua" ? "kerusi kedua" : "pindah kerusi"}: ${esc(labelPenuh(km))}</b>
      <div class="trek">${M.tahap.map((x, i) => `<span class="${i < M.i ? "siap" : i === M.i ? "kini" : ""}">${i < M.i ? "✅" : i === M.i ? "⏳" : "○"} ${namaTahap(x)}</span>`).join("<i>→</i>")}</div>
      <p class="kecil">Kini di meja <b>${esc(namaPemutus(lv, km))}</b>${sayaPemutus(lv, km) ? " (anda sendiri: lulus automatik)" : ""} · peluang lulus peringkat ini ~<b>${Math.round(peluangTahap(M))}%</b>${sayaPengarah(lv) ? " · ⭐ anda Pengarah Pilihan Raya peringkat ini (+25)" : ""}. Keputusan minggu depan.</p>
      ${sayaPemutus(lv, km) ? "" : `<div class="baris"><button class="kedua" onclick="lobiTahap('${jenis}','ketua')" ${(M.lobi[lv] || 0) >= 2 ? "disabled" : ""}>🤝 Lobi ${esc(namaPemutus(lv, km))} (${RM(KOS_LOBI_TAHAP[lv])}) · ${M.lobi[lv] || 0}/2</button><button class="kedua" onclick="lobiTahap('${jenis}','pengarah')" ${M.pengarah[lv] ? "disabled" : ""}>🧭 Runding Pengarah PR ${namaTahap(lv).slice(3)} (${RM(KOS_PENGARAH[lv])})</button></div>`}
      <div class="baris"><button class="kedua" onclick="batalMohon('${jenis}')">Tarik balik</button></div></div>`;
  }
  h += `<h4>Mohon bertanding di kerusi lain</h4>
    <p class="kecil">Pilih mana-mana kerusi DUN atau Parlimen di seluruh Malaysia. <b>Pindah kerusi utama</b>: anda bertanding di sana dan bukan lagi di kerusi sekarang. <b>Kerusi kedua</b>: bertanding dua kerusi serentak (satu DUN + satu Parlimen). Permohonan diputuskan berperingkat oleh <b>Ketua ${esc(templat()?.unit || "Bahagian")} → Ketua Negeri</b> (DUN) dan seterusnya <b>Presiden</b> (Parlimen), atas syor Pengarah Pilihan Raya setiap peringkat.${S.presiden ? " Sebagai Presiden, anda tentukan sendiri." : ""}</p>
    <label class="kecil">Negeri</label><select class="penuh" onchange="S._tdgN=this.value;S._tdgK=null;render()">${MALAYSIA.map((x) => `<option value="${x.id}" ${x.id === n.id ? "selected" : ""}>${esc(x.nama)}</option>`).join("")}</select>
    <label class="kecil">Kerusi</label><select class="penuh" onchange="S._tdgK=this.value;render()">
      <optgroup label="Parlimen">${K.P.filter((x) => x.nid === n.id).map((x) => `<option value="${x.key}" ${x.key === k.key ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</optgroup>
      ${K.D.some((x) => x.nid === n.id) ? `<optgroup label="DUN">${K.D.filter((x) => x.nid === n.id).map((x) => `<option value="${x.key}" ${x.key === k.key ? "selected" : ""}>${esc(x.label)} (${esc(x.pkod)})</option>`).join("")}</optgroup>` : ""}
    </select>`;
  if (k.key === kunciKerusiSaya()) h += `<p class="kecil">Ini kerusi utama anda sekarang.</p>`;
  else {
    const sy = kerusiSemasa([k]).menang[k.key], u = ramalUndi(k), b = pengundiBlok(u, gab());
    h += `<p class="kecil">${esc(labelPenuh(k))} · penyandang <b>${esc(sy)}</b> · ramalan ${esc(gab())} ${(u[b] || 0).toFixed(1)}% · ${{ rumah: "bertindih dengan kawasan anda", negeri: "dalam negeri yang sama", luar: "luar negeri (payung terjun)" }[jarakKerusi(k)]}</p>
      <div class="baris">Bayar guna: ${pilihSumber("tdg-src")}</div><div class="baris">`;
    const cu = T.cuba["utama|" + k.key] || 0, cd2 = T.cuba["kedua|" + k.key] || 0;
    const adaM = (j) => !!T.mohon?.[j];
    h += adaM("utama") ? `<span class="kecil">Permohonan pindah kerusi sedang diproses.</span>` : bolehTukarUtama() ? `<button onclick="mohonTanding('utama')" ${cu >= MAKS_CUBA_TDG && !S.presiden ? "disabled" : ""}>🔁 Pindah kerusi utama ke sini · ${S.presiden ? "tentukan sendiri" : `${RM(kosTanding(k))} · ~${Math.round(peluangTanding(k, "utama"))}% · ${cu}/${MAKS_CUBA_TDG}`}${S.presiden ? "" : labelCd("tdg_utama", CD_TDG.utama)}</button>` : `<span class="kecil">Calon sudah ditetapkan: kerusi utama tidak boleh ditukar.</span>`;
    if (!K2 && adaM("kedua")) h += `<span class="kecil">Permohonan kerusi kedua sedang diproses.</span>`;
    else if (!K2 && bolehKedua(k)) h += `<button onclick="mohonTanding('kedua')" ${cd2 >= MAKS_CUBA_TDG && !S.presiden ? "disabled" : ""}>➕ Jadikan kerusi kedua · ${S.presiden ? "tentukan sendiri" : `${RM(kosTanding(k))} · ~${Math.round(peluangTanding(k, "kedua"))}% · ${cd2}/${MAKS_CUBA_TDG}`}${S.presiden ? "" : labelCd("tdg_kedua", CD_TDG.kedua)}</button>`;
    else if (!K2 && k.jenis === jenisKerusi()) h += `<span class="kecil">Kerusi kedua mesti ${jenisKerusi() === "dun" ? "kerusi Parlimen" : "kerusi DUN"}.</span>`;
    h += `</div>`;
  }
  return h + `</section>`;
}
{
  const _vp = vPRN;
  vPRN = function vPRN__calonkerusi() { return kadTanding() + _vp.apply(this, arguments); };
  // Butang "Mohon bertanding di sini" dalam Jelajah (paparan satu kerusi)
  const _vj = vJelajah;
  vJelajah = function vJelajah__calonkerusi() {
    const h = _vj.apply(this, arguments), j = S.jelajah;
    if (!adaParti() || !j || (j.skop !== "parlimen" && j.skop !== "dun")) return h;
    const k = kerusiJelajah(); if (!k || k.key === kunciKerusiSaya()) return h;
    const b = `<section class="kad"><div class="baris"><button class="kedua" onclick="S._tdgN='${k.nid}';S._tdgK='${k.key}';TAB='prn';render()">🎯 Mohon bertanding di ${esc(k.label)}</button></div></section>`;
    const i = h.indexOf("</section>", h.indexOf("</section>") + 10);
    return i > 0 ? h.slice(0, i + 10) + b + h.slice(i + 10) : h + b;
  };
}

// Kiraan undi kerusi kedua: jalur kiraan berasingan dengan keputusan sendiri (dipapar selepas kiraan kerusi utama)
function kiraUndiKedua(k, u, menang, w) {
  if (typeof document === "undefined" || typeof dmKerusi !== "function") return;
  const b = pengundiBlok(u, gab()), lw = menang ? Object.entries(u).filter(([g]) => g !== b).sort((x, y) => y[1] - x[1])[0]?.[0] : w;
  let dms = dmKerusi(k) || [];
  if (!dms.length) dms = Array.from({ length: 8 }, (_, i) => ({ kod: `S${i + 1}`, nama: `Pusat Mengundi ${i + 1}`, pemilih: Math.round(((k.pemilih || 40000) / 8) * (0.7 + Math.random() * 0.6)), kaum: k.kaum }));
  const keluar = rnd(66, 74) / 100, tot = dms.reduce((a, d) => a + d.pemilih, 0) || 1;
  const raw = dms.map((d) => sokDMLuar(k, d, u)), avg = raw.reduce((a, s, i) => a + s * dms[i].pemilih, 0) / tot || 1;
  const sk = (u[b] || 0) / avg, sl = u[lw] || 0, bakiK = Math.max(1, 100 - (u[b] || 0));
  const baris = dms.map((d, i) => { const undi = Math.round(d.pemilih * keluar), s = clamp(raw[i] * sk + rnd(-3, 3), 0, 100); return { d, kita: Math.round((undi * s) / 100), lawan: Math.round((undi * sl * (100 - s)) / bakiK / 100) }; });
  const mula = () => {
    if (typeof _kiraJalan !== "undefined" && _kiraJalan) return setTimeout(mula, 400);
    let i = 0, tk = 0, tl = 0;
    modal(`🗳️ Kiraan Undi Kerusi Kedua — ${esc(k.label)}`, `<p class="kecil">${esc(labelPenuh(k))} · jalur kiraan berasingan daripada kerusi utama.</p><div id="kira2"></div><div id="kira2-jum" class="jum"></div><p id="kira2-hasil"></p>`);
    const mod = [...document.querySelectorAll(".modal")].pop();
    const tick = setInterval(() => {
      if (!mod.isConnected || i >= baris.length) {
        clearInterval(tick);
        if (!mod.isConnected) return;
        const h = mod.querySelector("#kira2-hasil");
        if (h) h.innerHTML = menang ? `<b class="hijau">🎉 MENANG kerusi kedua · majoriti ${Math.abs(tk - tl).toLocaleString()}</b>` : `<b class="merah">😞 Kalah kepada ${esc(w)}</b>`;
        return;
      }
      const r = baris[i++]; tk += r.kita; tl += r.lawan;
      const box = mod.querySelector("#kira2"), jum = mod.querySelector("#kira2-jum");
      if (box) { box.insertAdjacentHTML("beforeend", `<div class="kira-row"><span>${esc(r.d.kod || "")} ${esc(r.d.nama)}</span><b class="${r.kita > r.lawan ? "hijau" : "merah"}">${r.kita.toLocaleString()}</b><span>${r.lawan.toLocaleString()}</span></div>`); box.scrollTop = box.scrollHeight; }
      if (jum) jum.innerHTML = `Anda (${esc(parti().id)}): <b>${tk.toLocaleString()}</b> &nbsp;|&nbsp; ${esc(lw || "Lawan")}: <b>${tl.toLocaleString()}</b> <span class="kecil">(${i}/${baris.length} DM)</span>`;
    }, Math.max(80, Math.min(300, 5000 / baris.length)));
  };
  setTimeout(mula, 300);
}
