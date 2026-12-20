// ============================================================
// PAKATAN ANTARA GABUNGAN & PERMOHONAN PARTI MENYERTAI GABUNGAN
// - Gabungan pemain boleh menjalin pakatan dengan gabungan lain (cth. PN–BN):
//     bertindih = pakatan tidak bertindih kerusi (gabungan lebih lemah di sesuatu kerusi beri laluan,
//                 sebahagian undinya berpindah kepada rakan pakatan)
//     kerajaan  = persefahaman membentuk kerajaan selepas pilihan raya
//     mou       = MoU kerjasama dasar & kestabilan politik
//   Setiap pakatan mesti dibawa ke Mesyuarat Majlis Presiden dan diundi majoriti parti komponen;
//   kemudian gabungan rakan pula memutuskan (kecuali jika merekalah yang mengajak).
// - Gabungan lain boleh mengajak gabungan pemain berpakatan.
// - Parti di luar gabungan boleh bertemu parti pemain untuk memohon menyertai gabungan;
//   permohonan dibawa ke mesyuarat gabungan untuk diundi.
// State: S.pakatan [{id, milik, g, jenis, mula, hub}], S.pakatanBulan
// ============================================================
const JENIS_PAKATAN = {
  bertindih: { ikon: "🗺️", nama: "Pakatan tidak bertindih kerusi", teks: "Di setiap kerusi, gabungan yang lebih kuat bertanding; rakan beri laluan dan sebahagian besar penyokongnya mengundi calon pakatan. Kerusi anda sendiri dikekalkan untuk parti anda." },
  kerajaan: { ikon: "🏛️", nama: "Persefahaman membentuk kerajaan", teks: "Selepas pilihan raya, kedua-dua gabungan mengutamakan satu sama lain untuk membentuk kerajaan (keserasian rundingan sangat tinggi)." },
  mou: { ikon: "📜", nama: "MoU kerjasama dasar & kestabilan", teks: "Kerjasama dasar dan kestabilan politik: keserasian rundingan naik dan pengaruh parti meningkat." },
};
const BLOK_UTAMA = ["PN", "PH", "BN", "GPS", "GRS", "WARISAN"];
const pakatanSemua = () => (S.pakatan ??= []);
function pakatanAktif(jenis) {
  if (!S) return [];
  const g = gab(); if (g === "BEBAS" || ahliBlok(g).length < 2) return [];
  return pakatanSemua().filter((p) => p.milik === g && (!jenis || p.jenis === jenis));
}
const adaPakatan = (gp, jenis) => pakatanAktif(jenis).some((p) => p.g === gp);
function blokLain() {
  const g = gab();
  const L = [...BLOK_UTAMA, ...(S.gabBaru || []).map((x) => x.id)];
  return [...new Set(L)].filter((x) => x !== g && x !== "BEBAS" && ahliBlok(x).length);
}
// Variasi pendirian setiap parti komponen (tetap bagi pasangan parti–gabungan)
function pendirian(c, gp) { let h = 0; for (const ch of String(c) + "|" + gp) h = (h * 31 + ch.charCodeAt(0)) % 997; return (h / 997 - 0.5) * 0.3; }
const kadarPindah = (p) => clamp(0.45 + serasi(gab(), p.g) * 0.3 + ((p.hub ?? 60) - 50) * 0.003, 0.35, 0.85);

// ---------- Kesan pada keserasian rundingan & pembentukan kerajaan ----------
const SERASI_ASAL = { ...SERASI }, KAWAN_ASAL = JSON.parse(JSON.stringify(KAWAN_GAB));
let PAKATAN_DITERAP = "";
function segerakPakatan() {
  const kunci = S ? gab() + "|" + pakatanAktif().map((p) => p.g + ":" + p.jenis).join(",") : "";
  if (kunci === PAKATAN_DITERAP) return;
  PAKATAN_DITERAP = kunci;
  Object.keys(SERASI).forEach((k) => delete SERASI[k]); Object.assign(SERASI, SERASI_ASAL);
  Object.keys(KAWAN_GAB).forEach((k) => delete KAWAN_GAB[k]); Object.assign(KAWAN_GAB, JSON.parse(JSON.stringify(KAWAN_ASAL)));
  if (!S) return;
  const g = gab();
  pakatanAktif().forEach((p) => {
    const asal = SERASI_ASAL[g + "|" + p.g] ?? SERASI_ASAL[p.g + "|" + g] ?? 0.3;
    const cur = serasi(g, p.g);
    const baru = p.jenis === "kerajaan" ? 0.95 : p.jenis === "mou" ? Math.min(0.9, Math.max(cur, asal + 0.25)) : Math.min(0.9, Math.max(cur, asal + 0.1));
    SERASI[g + "|" + p.g] = SERASI[p.g + "|" + g] = baru;
    if (p.jenis === "kerajaan") {
      KAWAN_GAB[g] = [p.g, ...(KAWAN_GAB[g] || []).filter((x) => x !== p.g)];
      KAWAN_GAB[p.g] = [g, ...(KAWAN_GAB[p.g] || []).filter((x) => x !== g)];
    }
  });
}
// Pakatan tidak bertindih: pindah undi di setiap kerusi
// Bahagian undi rakan yang 'tertanam' dalam blok sekutu tradisinya (cth. BN dalam PH apabila hanya PH bertanding)
function undiTertanam(u, gp, A, kaum) {
  const r = RAKAN[gp]; if (!r || r === A || !(u[r] > 0)) return 0;
  return Math.min(u[r] * 0.5, model(gp, kaum) * 0.5);
}
function terapBertindih(u, key, kaum) {
  const A = gab(); if (A === "BEBAS" || !u) return u;
  const L = pakatanAktif("bertindih"); if (!L.length) return u;
  const saya = key && typeof kunciKerusiSaya === "function" && key === kunciKerusiSaya();
  L.forEach((p) => {
    const a = pengundiBlok(u, A); if (!(u[a] > 0)) return;
    if (u[p.g] > 0 && p.g !== a) {
      const [menang, kalah] = saya || u[a] >= u[p.g] ? [a, p.g] : [p.g, a];
      u[menang] += u[kalah] * kadarPindah(p); u[kalah] = 0;
    } else if (u[p.g] == null && kaum) {
      const e = undiTertanam(u, p.g, a, kaum); // rakan tidak bertanding sendiri: sebahagian penyokongnya beralih
      if (e > 0) { u[RAKAN[p.g]] -= e; u[a] += e * kadarPindah(p); }
    }
  });
  return u;
}
{
  const _pu = pindahUndi;
  pindahUndi = function pindahUndi__pakatan(u, kaum, key) { const r = _pu.apply(this, arguments) || u; return terapBertindih(r, key, kaum); };
  // Kerusi pemain: rakan pakatan beri laluan → sebahagian penyokongnya menyokong calon parti anda
  const _sk = sokKerusiAsas;
  sokKerusiAsas = function sokKerusiAsas__pakatan(g) {
    let v = _sk.apply(this, arguments);
    if (g === gab() && g !== "BEBAS" && !S.pindahGab?.length) {
      const h = S.kerusi.hasil?.undi;
      pakatanAktif("bertindih").forEach((p) => {
        const b = h ? h[p.g] ?? undiTertanam(h, p.g, g, S.kerusi.kaum) : model(p.g, S.kerusi.kaum) * 0.6;
        v += Math.min(20, (b || 0) * kadarPindah(p) * 0.8);
      });
    }
    return v;
  };
  const _r = render;
  render = function render__pakatan() { try { segerakPakatan(); } catch (e) { console.error(e); } return _r.apply(this, arguments); };
}

// ---------- Jenis usul baharu dalam mesyuarat gabungan ----------
USUL_LAIN.pakatan = {
  teks: (u) => `${u.dari === "luar" ? "menerima ajakan" : "menjalin"} ${JENIS_PAKATAN[u.pj]?.nama.toLowerCase() || "pakatan"} dengan ${u.sasaran}`,
  peluang: (u, c) => {
    const kita = u.oleh === S.parti;
    return serasi(gab(), u.sasaran) * 0.75 + 0.12 + (c ? pendirian(c, u.sasaran) : 0) + (u.dari === "luar" ? 0.08 : 0)
      + (kita ? lvl("rundingan") * 0.015 + lvl("rangkaian") * 0.015 + hubGab() * 0.002 : 0) + (u.lobi || 0) * 0.08 + (u.pj === "mou" ? 0.08 : u.pj === "kerajaan" ? -0.04 : 0);
  },
  putus: (u, lulus) => {
    if (!lulus) { if (u.dari === "luar") log(`✉️ ${gab()} menolak ajakan ${u.sasaran} untuk ${JENIS_PAKATAN[u.pj].nama.toLowerCase()}.`, "buruk"); return ""; }
    if (adaPakatan(u.sasaran, u.pj)) return `Pakatan ini sudah wujud.`;
    if (!ahliBlok(u.sasaran).length) return `${esc(u.sasaran)} sudah tidak wujud sebagai gabungan.`;
    const terima = u.dari === "luar" || Math.random() < clamp(serasi(gab(), u.sasaran) * 0.8 + 0.12 + lvl("rundingan") * 0.02 + (u.lobi || 0) * 0.04, 0.05, 0.95);
    if (!terima) {
      log(`✉️ Komponen ${gab()} bersetuju, tetapi ${u.sasaran} menolak ${JENIS_PAKATAN[u.pj].nama.toLowerCase()}.`, "buruk");
      return `Komponen ${esc(gab())} bersetuju, tetapi <b>${esc(u.sasaran)}</b> menolak cadangan pakatan.`;
    }
    bentukPakatan(u.sasaran, u.pj, u.oleh === S.parti);
    return `✅ <b>${JENIS_PAKATAN[u.pj].ikon} ${esc(JENIS_PAKATAN[u.pj].nama)}</b> antara ${esc(gab())} dan ${esc(u.sasaran)} dimeterai.`;
  },
};
USUL_LAIN.putusPakatan = {
  teks: (u) => `menamatkan ${JENIS_PAKATAN[u.pj]?.nama.toLowerCase() || "pakatan"} dengan ${u.sasaran}`,
  peluang: (u, c) => { const p = pakatanAktif(u.pj).find((x) => x.g === u.sasaran); return 0.3 + (50 - (p?.hub ?? 50)) * 0.012 + (c ? pendirian(c, u.sasaran) : 0) + (u.lobi || 0) * 0.08; },
  putus: (u, lulus) => {
    if (!lulus) return "";
    const ada = putusPakatan(u.sasaran, u.pj, `diputuskan oleh mesyuarat ${gab()}`);
    return ada ? `Pakatan dengan <b>${esc(u.sasaran)}</b> ditamatkan.` : `Pakatan itu sudah tiada.`;
  },
};
USUL_LAIN.mohon = {
  teks: (u) => `menerima permohonan ${u.sasaran} menyertai ${gab()}`,
  peluang: (u, c) => serasi(asalBlok(u.sasaran), gab()) * 0.7 + 0.18 + (c ? pendirian(c, u.sasaran) : 0) + (u.oleh === S.parti ? lvl("rangkaian") * 0.015 + hubGab() * 0.002 : 0) + (u.lobi || 0) * 0.08,
  putus: (u, lulus) => {
    if (!lulus) { log(`❌ Permohonan ${u.sasaran} menyertai ${gab()} ditolak mesyuarat gabungan.`, "buruk"); return `Permohonan <b>${esc(u.sasaran)}</b> ditolak.`; }
    if (gabParti(u.sasaran) === gab()) return `${esc(u.sasaran)} sudah pun dalam ${esc(gab())}.`;
    pindahParti(u.sasaran, gab(), "permohonan diterima mesyuarat gabungan");
    if (u.oleh === S.parti) { tambahPengaruh(2.5); ubahHub(2); }
    return `🎉 <b>${esc(u.sasaran)}</b> diterima menyertai ${esc(gab())}.`;
  },
};

// ---------- Bentuk / putus pakatan ----------
function bentukPakatan(gp, jenis, olehKita) {
  pakatanSemua().push({ id: (S.nextId = (S.nextId || 1) + 1), milik: gab(), g: gp, jenis, mula: S.minggu, hub: 60 });
  if (olehKita) { tambahPengaruh(S.presiden ? 3 : 2); xp("rundingan", 12); }
  if (jenis === "mou") tambahPengaruh(1);
  ubahHub(2);
  log(`🤝 ${JENIS_PAKATAN[jenis].ikon} ${JENIS_PAKATAN[jenis].nama} antara ${gab()} dan ${gp} dimeterai.`, "baik penting");
  PAKATAN_DITERAP = ""; segerakPakatan();
}
function putusPakatan(gp, jenis, sebab) {
  const L = pakatanSemua(), i = L.findIndex((p) => p.milik === gab() && p.g === gp && p.jenis === jenis);
  if (i < 0) return false;
  L.splice(i, 1);
  log(`💔 ${JENIS_PAKATAN[jenis].nama} antara ${gab()} dan ${gp} tamat (${sebab}).`, "buruk penting");
  PAKATAN_DITERAP = ""; segerakPakatan();
  return true;
}
const usulMenunggu = () => [...(S.mesyGab && !S.mesyGab.siap ? S.mesyGab.usul.filter((u) => !u.hasil) : []), ...(S.usulGabTunggu || [])];
function usulPakatan() {
  if (!pemimpinGab()) return toast("Hanya Presiden parti atau Pengerusi / Timbalan / Setiausaha Agung gabungan Pusat boleh membawa usul pakatan.");
  const gp = $("#pk-g")?.value, pj = $("#pk-j")?.value; if (!gp || !pj) return toast("Pilih gabungan dan jenis pakatan.");
  if (adaPakatan(gp, pj)) return toast("Pakatan ini sudah wujud.");
  if (usulMenunggu().some((u) => u.jenis === "pakatan" && u.sasaran === gp && u.pj === pj)) return toast("Usul ini sudah menunggu dalam mesyuarat.");
  if (!bayar(5000, "sendiri")) return render();
  const u = buatUsul("pakatan", gp, S.parti); u.pj = pj; xp("rundingan", 6);
  log(`📜 ${parti().id} membawa usul ${JENIS_PAKATAN[pj].nama.toLowerCase()} dengan ${gp} ke ${S.mesyGab && !S.mesyGab.siap ? "mesyuarat gabungan sekarang" : "mesyuarat gabungan akan datang"}.`);
  simpan(); render();
}
function usulPutusPakatan(gp, pj) {
  if (!pemimpinGab()) return toast("Hanya pimpinan gabungan boleh membawa usul ini.");
  if (usulMenunggu().some((u) => u.jenis === "putusPakatan" && u.sasaran === gp && u.pj === pj)) return toast("Usul ini sudah menunggu.");
  if (!bayar(3000, "sendiri")) return render();
  const u = buatUsul("putusPakatan", gp, S.parti); u.pj = pj;
  log(`📜 ${parti().id} membawa usul menamatkan pakatan dengan ${gp} ke mesyuarat gabungan.`);
  simpan(); render();
}
function eratPakatan(id) {
  const p = pakatanSemua().find((x) => x.id === id); if (!p) return;
  if (!wakilGab()) return toast("Hanya wakil parti dalam gabungan boleh menghadiri jawatankuasa bersama.");
  if (sejukLagi("pk_" + id, 4)) return;
  if (!bayar(10000, "sendiri")) { delete S.cd["pk_" + id]; return render(); }
  p.hub = clamp((p.hub ?? 60) + rint(5, 9) + lvl("rundingan"), 0, 100); xp("rundingan", 5); xp("rangkaian", 4);
  toast(`Hubungan dengan ${p.g}: ${p.hub.toFixed(0)}/100`); simpan(); render();
}

// ---------- Tawaran daripada gabungan & parti lain ----------
function tawaranPakatan(gp, pj) {
  const J = JENIS_PAKATAN[pj];
  const bawa = () => { const u = buatUsul("pakatan", gp, S.parti); u.pj = pj; u.dari = "luar"; u.nota = `ajakan ${gp}`; };
  log(`✉️ ${gp} mengajak ${gab()} menjalin ${J.nama.toLowerCase()}.`, "penting");
  if (pemimpinGab()) {
    modal(`✉️ Ajakan daripada ${gp}`, `<p>Pimpinan <b>${esc(gp)}</b> (${esc(ahliBlok(gp).join(", "))}) mengajak <b>${esc(gab())}</b> menjalin <b>${J.ikon} ${esc(J.nama)}</b>.</p><p class="kecil">${esc(J.teks)}</p><p>Ajakan ini mesti dibawa ke Mesyuarat Majlis Presiden ${esc(gab())} untuk diundi parti komponen.</p>`,
      [["📜 Bawa ke mesyuarat gabungan", () => { bawa(); xp("rundingan", 4); simpan(); render(); }],
       ["Tolak terus", () => { log(`✉️ Anda menolak ajakan ${gp} tanpa membawanya ke mesyuarat.`); ubahHub(-1); simpan(); render(); }]]);
  } else { bawa(); log(`📜 Pimpinan ${gab()} membawa ajakan ${gp} ke mesyuarat gabungan akan datang.`); }
}
function permohonanParti(pid) {
  const P = PARTI.find((p) => p.id === pid); if (!P) return;
  const bawa = (sokong) => { const u = buatUsul("mohon", pid, S.parti); u.nota = `permohonan ${pid}`; if (sokong) u.lobi = 1; };
  log(`🚪 Pimpinan ${pid} bertemu pimpinan ${parti().id} memohon menyertai ${gab()}.`, "penting");
  if (S.presiden || pemimpinGab()) {
    modal(`🚪 ${pid} mohon menyertai ${gab()}`, `<p>Presiden <b>${esc(P.nama || pid)}</b> (kini ${esc(namaBlok(gabParti(pid)))}) bertemu anda dan memohon untuk menyertai <b>${esc(gab())}</b>.</p>
      <p class="kecil">Kekuatan: ${KEKUATAN_PARTI[pid]?.kerusi ?? 0} kerusi · asas kaum ${esc(KEKUATAN_PARTI[pid]?.kaum || "campur")} · keserasian dengan ${esc(gab())} ~${Math.round(serasi(asalBlok(pid), gab()) * 100)}%</p>
      <p>Permohonan ini mesti dibawa ke Mesyuarat Majlis Presiden ${esc(gab())}; parti komponen akan mengundi.</p>`,
      [["📜 Bawa ke mesyuarat & sokong", () => { bawa(true); xp("rangkaian", 5); simpan(); render(); }],
       ["📜 Bawa ke mesyuarat (berkecuali)", () => { bawa(false); simpan(); render(); }],
       ["Tolak", () => { log(`🚪 Anda menolak permohonan ${pid} menyertai ${gab()}.`); simpan(); render(); }]]);
  } else { bawa(false); log(`📜 Pimpinan ${parti().id} membawa permohonan ${pid} ke mesyuarat ${gab()} akan datang.`); }
}
function pakatanBulanan() {
  const g = gab(); if (g === "BEBAS" || ahliBlok(g).length < 2) return;
  // Buang pakatan dengan gabungan yang sudah tiada
  pakatanAktif().forEach((p) => { if (!ahliBlok(p.g).length) putusPakatan(p.g, p.jenis, `${p.g} sudah tidak wujud`); });
  // Turun naik hubungan & risiko rakan memutuskan pakatan
  pakatanAktif().forEach((p) => {
    p.hub = clamp((p.hub ?? 60) + rint(-3, 2), 0, 100);
    if (Math.random() < 0.12) { p.hub = clamp(p.hub - rint(4, 8), 0, 100); log(`⚡ Pemimpin ${p.g} mengkritik ${g} secara terbuka; hubungan pakatan menurun (${p.hub.toFixed(0)}/100).`, "buruk"); }
    if (p.hub < 20 && Math.random() < 0.5) putusPakatan(p.g, p.jenis, `${p.g} menarik diri kerana hubungan merosot`);
  });
  const dekatPRU = Math.min(S.prn - S.minggu, (juris("pusat")?.tarikh ?? juris("pusat")?.mula + PENGGAL_MAX) - S.minggu) < 40;
  // Ajakan gabungan lain
  if (Math.random() < (dekatPRU ? 0.14 : 0.06)) {
    const C = blokLain().filter((x) => serasi(g, x) >= 0.3);
    const x = C.sort((a, b) => serasi(g, b) - serasi(g, a))[rint(0, Math.min(2, C.length - 1))];
    if (x) {
      const pj = dekatPRU ? (Math.random() < 0.65 ? "bertindih" : "kerajaan") : Math.random() < 0.6 ? "mou" : "kerajaan";
      if (!adaPakatan(x, pj) && !usulMenunggu().some((u) => u.sasaran === x && u.pj === pj)) tawaranPakatan(x, pj);
    }
  }
  // Parti lain memohon menyertai gabungan pemain
  if (Math.random() < 0.05) {
    const C = calonJemputan().filter((id) => !ahliBlok(id).length || gabParti(id) === id || ["LAIN", "BEBAS"].includes(gabParti(id)) || serasi(asalBlok(id), g) > 0.55)
      .filter((id) => !usulMenunggu().some((u) => u.sasaran === id));
    const id = C.sort((a, b) => serasi(asalBlok(b), g) - serasi(asalBlok(a), g))[rint(0, Math.min(3, C.length - 1))];
    if (id) permohonanParti(id);
  }
}
{
  const _bg = bulananGab;
  bulananGab = function bulananGab__pakatan(bulanBaru) {
    const r = _bg.apply(this, arguments);
    if (bulanBaru) try { pakatanBulanan(); } catch (e) { console.error(e); }
    return r;
  };
}

// ---------- Paparan ----------
function kadPakatan() {
  const g = gab(); if (g === "BEBAS" || ahliBlok(g).length < 2) return "";
  const A = pakatanAktif(), calon = blokLain(), boleh = pemimpinGab();
  let h = `<section class="kad"><h3>🤝 Pakatan Antara Gabungan</h3>
    <p class="kecil">Kerjasama ${esc(g)} dengan gabungan lain. Setiap pakatan (atau ajakan gabungan lain) mesti dibawa ke Mesyuarat Majlis Presiden dan diundi majoriti parti komponen; kemudian gabungan rakan memutuskan.</p>`;
  if (A.length) h += A.map((p) => {
    const J = JENIS_PAKATAN[p.jenis];
    return `<div class="baris-s" style="flex-wrap:wrap"><span>${J.ikon} <b>${esc(J.nama)}</b> dengan <b style="color:${warnaBlok(p.g)}">${esc(p.g)}</b><br><span class="kecil">Sejak minggu ${p.mula} · hubungan ${(p.hub ?? 60).toFixed(0)}/100${p.jenis === "bertindih" ? ` · ~${Math.round(kadarPindah(p) * 100)}% penyokong rakan mengundi calon pakatan` : ""}</span></span>
      <span><button class="kedua" onclick="eratPakatan(${p.id})">🤝 Jawatankuasa bersama (RM10,000)${labelCd("pk_" + p.id, 4)}</button><button class="kedua" ${boleh ? "" : "disabled"} onclick="usulPutusPakatan('${p.g}','${p.jenis}')">💔 Usul tamatkan (RM3,000)</button></span></div>`;
  }).join("");
  else h += `<p>Tiada pakatan aktif.</p>`;
  const tunggu = usulMenunggu().filter((u) => ["pakatan", "putusPakatan", "mohon"].includes(u.jenis));
  if (tunggu.length) h += `<p class="kecil">📅 Menunggu keputusan mesyuarat gabungan: ${tunggu.map((u) => esc(teksUsul(u))).join(" · ")}</p>`;
  if (calon.length) h += `<h4>Cadang pakatan baharu ${boleh ? "" : "<span class='kecil'>(hanya Presiden / pimpinan gabungan Pusat)</span>"}</h4>
    <div class="baris">Dengan: <select id="pk-g">${calon.map((x) => `<option value="${x}">${x} (${esc(ahliBlok(x).join(", "))}) · serasi ~${Math.round(serasi(g, x) * 100)}%</option>`).join("")}</select></div>
    <div class="baris">Jenis: <select id="pk-j">${Object.entries(JENIS_PAKATAN).map(([k, J]) => `<option value="${k}">${J.ikon} ${J.nama}</option>`).join("")}</select>
    <button ${boleh ? "" : "disabled"} onclick="usulPakatan()">📜 Bawa ke mesyuarat (RM5,000)</button></div>
    <ul class="kecil">${Object.values(JENIS_PAKATAN).map((J) => `<li>${J.ikon} <b>${esc(J.nama)}</b>: ${esc(J.teks)}</li>`).join("")}</ul>`;
  return h + `</section>`;
}
{
  const _kg = kadGabDinamik;
  kadGabDinamik = function kadGabDinamik__pakatan() { return _kg.apply(this, arguments) + kadPakatan(); };
}
