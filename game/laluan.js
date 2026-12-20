// ============================================================
// CABANG_KERJAYA KERJAYA BERCABANG (P3, pakej 6.2)
// Pemain memilih satu laluan kerjaya. Setiap laluan ada kelebihan mingguan, risiko dan
// sasaran kerjaya tersendiri (4 peringkat). Sasaran yang dicapai memberi ganjaran dan
// dikira dalam legasi. Laluan boleh ditukar sekali setahun dengan kos pengaruh.
//   wakil    — Wakil rakyat dan pemimpin kerajaan (laluan asal)
//   strategis — Strategis parti: jentera, pengaruh dalaman dan kemenangan gabungan
//   tokoh    — Tokoh masyarakat: sokongan akar umbi, integriti dan khidmat rakyat
//   niaga    — Ahli perniagaan politik: kekayaan dan GLC, dengan risiko integriti
// State: S.laluan { id, mula, tukar, capai: { [laluan]: { [sasaran]: minggu } }, aduan }
// ============================================================
const CABANG_KERJAYA = {
  wakil: {
    ikon: "🏛️", nama: "Wakil rakyat dan pemimpin kerajaan",
    teks: "Fokus memenangi kerusi dan memegang jawatan kerajaan. Kelebihan: sokongan pengundi naik sedikit setiap minggu dan kemahiran pidato bertambah.",
    risiko: "Tiada risiko tambahan, tetapi tiada kelebihan wang atau pengaruh parti.",
    minggu: () => { denganPunca("Laluan kerjaya: wakil rakyat", () => kesanSemua(0.012)); xp("pidato", 1); },
    sasaran: [
      { id: "menang", t: "Menang kerusi dalam pilihan raya", ok: () => (S.rekodPRN || []).some((r) => r.menang && r.calon) || !!S.adun },
      { id: "exco", t: "Dilantik Exco, Timbalan Menteri atau lebih tinggi", ok: () => !!(S.exco?.length || S.mb || S.kabinet?.jaw) },
      { id: "sok55", t: "Sokongan purata kawasan 55% atau lebih", ok: () => sokPurata() >= 55 },
      { id: "ketua", t: "Menjadi Menteri Besar, Menteri atau Perdana Menteri", ok: () => !!(S.mb || ["menteri", "tpm", "pm"].includes(S.kabinet?.jaw)) },
    ],
  },
  strategis: {
    ikon: "♟️", nama: "Strategis parti",
    teks: "Fokus membina jentera, pengaruh dalaman dan kemenangan gabungan. Kelebihan: pengaruh parti dan jentera naik sedikit setiap minggu, kemahiran strategi bertambah.",
    risiko: "Pengundi melihat anda sebagai orang parti: sokongan di kawasan susut sedikit setiap minggu.",
    minggu: () => {
      if (S.parti !== "BEBAS") denganPunca("Laluan kerjaya: strategis parti", () => { S.pengaruh = clamp(S.pengaruh + 0.05, 0, 100); kesanSemua(-0.006); });
      S.jentera = Math.min(10, (S.jentera || 0) + 0.02); xp("strategi", 1);
    },
    sasaran: [
      { id: "p50", t: "Pengaruh parti 50", ok: () => S.pengaruh >= 50 },
      { id: "jentera", t: "Jentera kempen tahap 8", ok: () => (S.jentera || 0) >= 8 },
      { id: "pusat", t: "Memegang jawatan parti peringkat pusat", ok: () => !!(S.pjPusat || S.lantik?.pusat || S.presiden) },
      { id: "kerajaan", t: "Gabungan anda membentuk kerajaan negeri atau persekutuan", ok: () => gab() !== "BEBAS" && (kerajaanNegeri() || (typeof kerajaanPusat === "function" && kerajaanPusat().includes(gab()))) },
    ],
  },
  tokoh: {
    ikon: "🤲", nama: "Tokoh masyarakat",
    teks: "Fokus khidmat rakyat, aduan dan integriti. Kelebihan: sokongan dan integriti naik sedikit setiap minggu.",
    risiko: "Kurang masa untuk politik dalaman: pengaruh parti susut sedikit setiap minggu.",
    minggu: () => denganPunca("Laluan kerjaya: tokoh masyarakat", () => { kesanSemua(0.02); S.integ = clamp(S.integ + 0.03, 0, 100); S.pengaruh = clamp(S.pengaruh - 0.03, 0, 100); }),
    sasaran: [
      { id: "aduan25", t: "Selesaikan 25 aduan rakyat selepas memilih laluan ini", ok: () => (S.laluan?.aduan || 0) >= 25 },
      { id: "integ80", t: "Integriti 80 atau lebih", ok: () => S.integ >= 80 },
      { id: "percaya", t: "Kepercayaan pengundi (memori politik) 40 atau lebih", ok: () => (typeof percaya === "function" ? percaya("pengundi") : 0) >= 40 },
      { id: "sok60", t: "Sokongan purata kawasan 60% atau lebih", ok: () => sokPurata() >= 60 },
    ],
  },
  niaga: {
    ikon: "💼", nama: "Ahli perniagaan politik",
    teks: "Fokus kekayaan, rangkaian korporat dan GLC. Kelebihan: pulangan rangkaian perniagaan RM1,500 hingga RM8,000 dibayar setiap awal bulan.",
    risiko: "Konflik kepentingan: integriti susut sedikit setiap minggu dan risiko siasatan SPRM meningkat.",
    minggu: () => {
      // Pulangan rangkaian dibayar sebulan sekali (RM1,500 hingga RM8,000 sebulan)
      const t = tarikh(), kb = t.tahun * 12 + t.bulan;
      if (S.laluan._blnNiaga == null) S.laluan._blnNiaga = kb;
      else if (S.laluan._blnNiaga !== kb) {
        S.laluan._blnNiaga = kb;
        const amt = Math.round(Math.min(8000, 1500 + Math.max(0, S.wang) * 0.002));
        ubahWang(amt, "Pulangan bulanan rangkaian perniagaan (laluan kerjaya)", "mingguan");
      }
      denganPunca("Laluan kerjaya: konflik kepentingan perniagaan", () => { S.integ = clamp(S.integ - 0.03, 0, 100); });
      if (typeof S.sprm === "number") S.sprm += 0.02;
    },
    sasaran: [
      { id: "w2j", t: "Simpanan RM2 juta", ok: () => S.wang >= 2e6 },
      { id: "glc", t: "Memegang jawatan dalam GLC", ok: () => Object.keys(S.glc?.jawatan || {}).length > 0 },
      { id: "w10j", t: "Simpanan RM10 juta", ok: () => S.wang >= 1e7 },
      { id: "bersih", t: "Kekal 3 tahun dalam laluan ini dengan integriti 60 atau lebih", ok: () => S.minggu - (S.laluan?.mula ?? S.minggu) >= 156 && S.integ >= 60 },
    ],
  },
};
const SEJUK_TUKAR_LALUAN = 52;
function dataLaluan() { return S.laluan || null; }
function pilihLaluan(id) {
  if (!CABANG_KERJAYA[id]) return;
  const L = S.laluan;
  if (L?.id === id) return;
  if (L && S.minggu - (L.tukar ?? L.mula) < SEJUK_TUKAR_LALUAN) return toast(`Laluan hanya boleh ditukar sekali setahun. Baki ${SEJUK_TUKAR_LALUAN - (S.minggu - (L.tukar ?? L.mula))} minggu lagi.`);
  const buat = () => {
    if (L) {
      tambahPengaruh(-3);
      if (typeof ingatPolitik === "function") ingatPolitik("pimpinan", -5, `Anda menukar haluan kerjaya kepada ${CABANG_KERJAYA[id].nama.toLowerCase()}`);
      S.laluan = { ...L, id, tukar: S.minggu, mula: S.minggu, aduan: 0 };
    } else S.laluan = { id, mula: S.minggu, tukar: null, capai: {}, aduan: 0 };
    log(`🧭 Anda memilih laluan kerjaya: ${CABANG_KERJAYA[id].nama}.`, "penting");
    simpan(); render();
  };
  if (L) sahkan(`Tukar laluan kepada ${CABANG_KERJAYA[id].nama}?`, "Pengaruh parti turun 3 dan pimpinan mencatat perubahan haluan anda. Sasaran yang sudah dicapai kekal dalam rekod.", buat, "Ya, tukar");
  else buat();
}
function semakLaluan() {
  const L = S.laluan; if (!L) return;
  const Ld = CABANG_KERJAYA[L.id]; if (!Ld) return;
  try { Ld.minggu(); } catch (e) { console.error(e); }
  const C = ((L.capai ??= {})[L.id] ??= {});
  Ld.sasaran.forEach((s, i) => {
    if (C[s.id] != null) return;
    let ok = false; try { ok = s.ok(); } catch (e) { /* abai */ }
    if (!ok) return;
    C[s.id] = S.minggu;
    const ganj = 2 + i;
    tambahPengaruh(ganj);
    log(`🏆 Sasaran kerjaya (${Ld.nama}) tercapai: ${s.t}. Ganjaran +${ganj} pengaruh.`, "baik penting");
  });
}
function mataLaluan() {
  // Untuk legasi: setiap sasaran bernilai 5 × peringkat, semua laluan dikira
  const C = S.laluan?.capai || {};
  return Object.entries(C).reduce((a, [lid, c]) => a + (CABANG_KERJAYA[lid]?.sasaran || []).reduce((b, s, i) => b + (c[s.id] != null ? 5 * (i + 1) : 0), 0), 0);
}
function kadLaluan() {
  if (!S) return "";
  const L = S.laluan;
  if (!L) {
    return `<section class="kad"><h3>🧭 Laluan kerjaya</h3><p class="kecil">Pilih satu laluan kerjaya. Setiap laluan ada kelebihan, risiko dan sasaran tersendiri. Anda boleh menukar laluan sekali setahun.</p>
      ${Object.entries(CABANG_KERJAYA).map(([id, x]) => `<div class="kad-dalam" style="margin:.4em 0"><b>${x.ikon} ${x.nama}</b><p class="kecil">${x.teks}</p><p class="kecil merah">Risiko: ${x.risiko}</p><button class="kecil" onclick="pilihLaluan('${id}')">Pilih laluan ini</button></div>`).join("")}</section>`;
  }
  const Ld = CABANG_KERJAYA[L.id], C = L.capai?.[L.id] || {}, baki = Math.max(0, SEJUK_TUKAR_LALUAN - (S.minggu - (L.tukar ?? L.mula)));
  return `<section class="kad"><h3>🧭 Laluan kerjaya: ${Ld.ikon} ${Ld.nama}</h3><p class="kecil">${Ld.teks}</p><p class="kecil merah">Risiko: ${Ld.risiko}</p>
    <h4>Sasaran kerjaya</h4>${Ld.sasaran.map((s, i) => `<div class="baris-s"><span class="kecil">${C[s.id] != null ? "✅" : "⬜"} ${i + 1}. ${esc(s.t)}</span><span class="kecil" style="white-space:nowrap">${C[s.id] != null ? tarikh(C[s.id]).teks : `+${2 + i} pengaruh`}</span></div>`).join("")}
    <p class="kecil">Mata legasi daripada laluan kerjaya: <b>${mataLaluan()}</b>.</p>
    <details><summary class="kecil">Tukar laluan${baki ? ` (boleh dalam ${baki} minggu)` : ""}</summary>${Object.entries(CABANG_KERJAYA).filter(([id]) => id !== L.id).map(([id, x]) => `<div class="baris-s"><span class="kecil">${x.ikon} ${x.nama}</span><button class="kecil kedua" ${baki ? "disabled" : ""} onclick="pilihLaluan('${id}')">Tukar</button></div>`).join("")}</details></section>`;
}
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__laluan() {
    const w0 = S?.minggu, r = _ms.apply(this, arguments);
    try { if (S && S.minggu !== w0) semakLaluan(); } catch (e) { console.error(e); }
    return r;
  };
  const _sa = selesaiAduan;
  selesaiAduan = function selesaiAduan__laluan(id) {
    const ada = S.aduan.some((x) => x.id === id), r = _sa.apply(this, arguments);
    try { if (S.laluan && ada && !S.aduan.some((x) => x.id === id)) S.laluan.aduan = (S.laluan.aduan || 0) + 1; } catch (e) { console.error(e); }
    return r;
  };
  const _kp = kadProfil;
  kadProfil = function kadProfil__laluan() { return _kp.apply(this, arguments) + kadLaluan(); };
}
