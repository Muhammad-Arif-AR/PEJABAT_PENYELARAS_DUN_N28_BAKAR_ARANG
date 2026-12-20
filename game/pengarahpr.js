// ============================================================
// PENGARAH PILIHAN RAYA: jawatan penting yang menentukan hala tuju
// parti dalam pilihan raya. Pengarah PR (parti atau gabungan) dan
// ketua di setiap peringkat boleh membuka "Bilik Gerakan":
//  - menetapkan STRATEGI kempen bagi kerusi dalam skop peringkatnya
//    (kesan mingguan terkumpul kepada undi gabungan di kerusi sasaran),
//  - mengagih jentera ke kerusi sasaran,
//  - syor calon: menaikkan peluang dicalonkan / permohonan kerusi.
// State: S.bilikPR = { [lv]: { st, w, jentera: { key: n }, kesan } }
// ============================================================
const STRATEGI_PR = [
  { id: "pertahan", ikon: "🛡️", nama: "Pertahan kubu", teks: "Kerusi yang dimenangi dengan majoriti tipis (< 15%)", v: 0.07, sasar: (m) => m >= 0 && m < 15 },
  { id: "serang", ikon: "⚔️", nama: "Serang kerusi panas", teks: "Kerusi yang kalah tipis (beza < 12%)", v: 0.07, sasar: (m) => m < 0 && m > -12 },
  { id: "menyeluruh", ikon: "🌐", nama: "Gerak gempur menyeluruh", teks: "Semua kerusi dalam skop", v: 0.03, sasar: () => true },
  { id: "digital", ikon: "📱", nama: "Perang siber & media sosial", teks: "Semua kerusi (kecil) + tular setiap minggu", v: 0.02, sasar: () => true, viral: 0.15 },
  { id: "bandar", ikon: "🏙️", nama: "Fokus pengundi bandar, muda & bukan Melayu", teks: "Kerusi campuran (Melayu < 60%)", v: 0.06, sasar: (m, k) => (k.kaum?.melayu || 0) < 60 },
  { id: "desa", ikon: "🌾", nama: "Fokus luar bandar & tradisional", teks: "Kerusi majoriti Melayu/Bumiputera (≥ 60%)", v: 0.06, sasar: (m, k) => (k.kaum?.melayu || 0) + (k.kaum?.lain || 0) >= 60 },
];
const KOS_STRATEGI = { kawasan: 3000, negeri: 10000, pusat: 25000 }, GANDA_LV_PR = { kawasan: 1.5, negeri: 1, pusat: 0.8 };
const infoSt = (id) => STRATEGI_PR.find((x) => x.id === id);
// Peringkat yang boleh dikawal pemain: Pengarah PR (parti/gabungan) atau ketua peringkat itu
function aksesBilikPR(lv) {
  if (!adaParti()) return null;
  if (sayaPengarah(lv)) return "pengarah";
  if (lv === "pusat" ? S.presiden : lv === "negeri" ? ketuaNegeri() : ketuaPeringkat("kawasan")) return "ketua";
  return null;
}
function skopPR(lv) {
  const K = semuaKerusi();
  if (lv === "kawasan") return [...K.P, ...K.D].filter((k) => k.nid === S.kerusi.nid && k.pkod === S.kerusi.pkod);
  if (lv === "negeri") return [...K.P, ...K.D].filter((k) => k.nid === S.kerusi.nid);
  return K.P;
}
// beza undi gabungan pemain di kerusi (keputusan terkini, murah dikira)
function bezaKerusi(k) {
  const u = nasional().hasil[k.key] || k.undi || {}, b = pengundiBlok(u, gab());
  const lw = Math.max(0, ...Object.entries(u).filter(([g]) => g !== b).map(([, x]) => x));
  return (u[b] || 0) - lw;
}
function bilikPR(lv) { S.bilikPR ??= {}; return (S.bilikPR[lv] ??= { st: null, w: -99, jentera: {}, kesan: 0 }); }
function tetapStrategi(lv, id) {
  if (!aksesBilikPR(lv)) return;
  const B = bilikPR(lv);
  if (B.st === id) return;
  if (B.st && S.minggu - B.w < 6) return toast(`Strategi baru ditukar: boleh ditukar semula dalam ${6 - (S.minggu - B.w)} minggu.`);
  if (!bayar(KOS_STRATEGI[lv], $(`#pr-src-${lv}`)?.value || "parti")) return render();
  B.st = id; B.w = S.minggu; xp("strategi", 10); tambahPengaruh(0.5);
  log(`🧭 Bilik Gerakan ${namaTahap(lv).slice(3)}: strategi pilihan raya ditetapkan kepada "${infoSt(id).nama}".`, "penting");
  simpan(); render();
}
function agihJentera(lv, key) {
  if (!aksesBilikPR(lv)) return;
  const B = bilikPR(lv), n = Object.values(B.jentera).reduce((a, b) => a + b, 0), maks = { kawasan: 3, negeri: 6, pusat: 10 }[lv];
  if (n >= maks) return toast(`Semua ${maks} pasukan jentera sudah diagih.`);
  if (!bayar({ kawasan: 2000, negeri: 4000, pusat: 6000 }[lv], $(`#pr-src-${lv}`)?.value || "parti")) return render();
  B.jentera[key] = (B.jentera[key] || 0) + 1; xp("organisasi", 4); xp("strategi", 3);
  log(`🚩 Pasukan jentera dihantar ke ${semuaKerusi().byKey[key].label}.`);
  simpan(); render();
}
// Kesan mingguan
function kesanBilikPR() {
  if (!S.bilikPR || gab() === "BEBAS") return;
  const N = nasional(), mult = 1 + 0.05 * (lvl("strategi") - 1), saya = kunciKerusiSaya();
  for (const lv of Object.keys(S.bilikPR)) {
    const B = S.bilikPR[lv];
    if (!aksesBilikPR(lv)) { if (B.st || Object.keys(B.jentera).length) { B.st = null; B.jentera = {}; } continue; }
    let tot = 0;
    if (B.st) {
      const st = infoSt(B.st), v = st.v * mult * GANDA_LV_PR[lv];
      skopPR(lv).forEach((k) => {
        if (!st.sasar(bezaKerusi(k), k)) return;
        if (k.key === saya) { kesanSemua(v * 0.6); tot += v; return; }
        N.luarK[k.key] = (N.luarK[k.key] || 0) + v; tot += v;
      });
      if (st.viral) S.viral = clamp(S.viral + st.viral, -50, 50);
      xp("strategi", 2);
    }
    for (const [key, n] of Object.entries(B.jentera)) {
      const v = 0.12 * n * mult;
      if (key === saya) kesanSemua(v * 0.6); else N.luarK[key] = (N.luarK[key] || 0) + v;
      tot += v;
    }
    B.kesan = +(B.kesan + tot).toFixed(2);
  }
}
{
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__pengarahpr() { const r = _tm.apply(this, arguments); try { kesanBilikPR(); } catch (e) { console.error(e); } return r; };
  // Jentera hilang selepas pilihan raya peringkat itu (luarK dipadam oleh jalankanPilihanRaya)
  const _jpr = jalankanPilihanRaya;
  jalankanPilihanRaya = function jalankanPilihanRaya__pengarahpr(id) {
    const r = _jpr.apply(this, arguments);
    try { for (const lv of Object.keys(S.bilikPR || {})) { if ((lv === "pusat") === (id === "pusat") && (lv === "pusat" || id === S.kerusi.nid)) { S.bilikPR[lv].jentera = {}; S.bilikPR[lv].kesan = 0; } } } catch (e) { console.error(e); }
    return r;
  };
}
// Syor Pengarah PR / ketua menaikkan peluang permohonan kerusi (dikira dalam peluangTanding)
{
  const _pt = peluangTanding;
  peluangTanding = function peluangTanding__pengarahpr(k, jenis) {
    let v = _pt.apply(this, arguments);
    if (v >= 100) return v;
    if (sayaPengarah("pusat")) v += 10; else if (sayaPengarah("negeri") && k.nid === S.kerusi.nid) v += 10; else if (sayaPengarah("kawasan") && k.pkod === S.kerusi.pkod && k.nid === S.kerusi.nid) v += 8;
    return clamp(v, 3, 97);
  };
}
function kadBilikPR() {
  const L = ["kawasan", "negeri", "pusat"].filter((lv) => aksesBilikPR(lv));
  if (!L.length) {
    if (!adaParti()) return "";
    return `<section class="kad"><h3>🧭 Pengarah Pilihan Raya</h3><p class="kecil">Pengarah Pilihan Raya di setiap peringkat menentukan hala tuju parti dalam pilihan raya: strategi kempen, agihan jentera dan syor calon. Dapatkan lantikan <b>Pengarah Pilihan Raya</b> (menu Politik → Jawatan, Lantikan & Carta; atau jawatankuasa gabungan) atau menjadi ketua peringkat untuk membuka Bilik Gerakan.</p></section>`;
  }
  let h = "";
  for (const lv of L) {
    const B = bilikPR(lv), akses = aksesBilikPR(lv), sk = skopPR(lv);
    const nmLv = lv === "pusat" ? "Pusat" : lv === "negeri" ? `Negeri ${S.kerusi.nnama}` : `${templat()?.unit || "Bahagian"} ${S.kerusi.pnama}`;
    const st = B.st ? infoSt(B.st) : null, sasar = st ? sk.filter((k) => st.sasar(bezaKerusi(k), k)).length : 0;
    h += `<section class="kad"><h3>🧭 Bilik Gerakan Pilihan Raya · ${esc(nmLv)}</h3>
      <p class="kecil">${akses === "pengarah" ? "⭐ Anda <b>Pengarah Pilihan Raya</b> peringkat ini" : "Anda ketua peringkat ini"}: tentukan hala tuju parti bagi ${sk.length} kerusi. Kesan strategi terkumpul setiap minggu hingga hari mengundi. Syor anda menaikkan peluang permohonan calon.</p>
      <div class="baris">Bayar guna: ${pilihSumber("pr-src-" + lv)}</div>
      <p>Strategi semasa: <b>${st ? `${st.ikon} ${esc(st.nama)}` : "Belum ditetapkan"}</b>${st ? ` · ${sasar} kerusi sasaran · kesan terkumpul +${B.kesan.toFixed(1)}` : ""}</p>
      <div class="dana-grid">${STRATEGI_PR.map((x) => `<button ${B.st === x.id ? "disabled" : ""} onclick="tetapStrategi('${lv}','${x.id}')">${x.ikon} ${esc(x.nama)}<br><span class="kecil">${esc(x.teks)} · ${RM(KOS_STRATEGI[lv])}</span></button>`).join("")}</div>`;
    // Jentera: cadang kerusi paling sengit dalam skop
    const sengit = sk.map((k) => ({ k, m: bezaKerusi(k) })).sort((a, b) => Math.abs(a.m) - Math.abs(b.m)).slice(0, lv === "kawasan" ? sk.length : 8);
    const n = Object.values(B.jentera).reduce((a, b) => a + b, 0), maks = { kawasan: 3, negeri: 6, pusat: 10 }[lv];
    h += `<h4>🚩 Agih jentera (${n}/${maks}) · ${RM({ kawasan: 2000, negeri: 4000, pusat: 6000 }[lv])} sepasukan</h4>
      ${sengit.map(({ k, m }) => `<div class="baris-s"><span>${esc(k.label)} <span class="kecil">${k.jenis === "dun" ? "DUN" : "Parlimen"} · beza ${m >= 0 ? "+" : ""}${m.toFixed(1)}%${B.jentera[k.key] ? ` · 🚩×${B.jentera[k.key]}` : ""}</span></span><button class="kedua" onclick="agihJentera('${lv}','${k.key}')" ${n >= maks ? "disabled" : ""}>🚩 Hantar</button></div>`).join("")}
      </section>`;
  }
  return h;
}
{
  const _vp = vPRN;
  vPRN = function vPRN__pengarahpr() {
    const h = _vp.apply(this, arguments), b = kadBilikPR();
    // letak selepas kad Kerusi Pertandingan
    const i = h.indexOf("</section>");
    return i > 0 && h.includes("Kerusi Pertandingan") ? h.slice(0, i + 10) + b + h.slice(i + 10) : b + h;
  };
}
