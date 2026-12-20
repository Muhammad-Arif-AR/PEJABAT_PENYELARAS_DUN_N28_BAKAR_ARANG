// ============================================================
// SISTEM TAMBAHAN (P3, sistem daripada Panduan Induk)
// A. Puak dalaman parti   — tiga puak dengan agenda, pemimpin, kuasa dan kesetiaan; konflik dalaman dan pendamaian
// B. Reputasi media        — kredibiliti, berita palsu, pembetulan fakta, jurang antara fakta dan persepsi
// C. Daftar lobi telus     — pertemuan kepentingan direkod; pertemuan tertutup membawa risiko SPRM dan pendedahan
// D. Pusat keputusan tunggal — semua perkara yang menunggu keputusan pemain di satu tempat, ikut tarikh tamat
// Simulasi lobi memodelkan akibat (SPRM, pendedahan media, hilang kepercayaan), bukan cara melakukannya.
// State: S.puak, S.media2, S.lobi
// ============================================================

// ---------- A. Puak dalaman parti ----------
const JENIS_PUAK = [
  { id: "tradisi", nama: "Puak Tradisionalis", agenda: "Mempertahankan dasar asal parti dan menghormati kepimpinan senior" },
  { id: "reformis", nama: "Puak Pembaharuan", agenda: "Menuntut pembaharuan dalaman, ketelusan dan peluang untuk pemimpin muda" },
  { id: "pragmatis", nama: "Puak Pragmatis", agenda: "Mengutamakan kemenangan pilihan raya dan kerjasama dengan rakan gabungan" },
];
const ISU_PUAK = ["pembahagian kerusi pilihan raya", "hala tuju kerjasama gabungan", "pelantikan jawatan dalam parti", "pendirian parti terhadap isu agama dan kaum", "pengurusan tabung parti", "calon muda berbanding calon veteran"];
function puak() {
  if (!S || S.parti === "BEBAS") return null;
  if (!S.puak || S.puak.parti !== S.parti) {
    const kuasa = [40, 35, 25].map((k) => k + rint(-6, 6)), jum = kuasa.reduce((a, b) => a + b, 0);
    S.puak = {
      parti: S.parti, pihak: null, tukar: null, damai: null, konflik: S._puakSerpihan ? 70 : 30 + rint(0, 15),
      senarai: JENIS_PUAK.map((j, i) => ({ ...j, pemimpin: pick(NAMA_NPC), kuasa: Math.round((kuasa[i] / jum) * 100), setia: 0 })),
    };
  }
  return S.puak;
}
const puakId = (id) => puak()?.senarai.find((p) => p.id === id);
function puakTerkuat() { const P = puak(); return P ? [...P.senarai].sort((a, b) => b.kuasa - a.kuasa)[0] : null; }
function sokongPuak(id) {
  const P = puak(), x = puakId(id); if (!P || !x || P.pihak === id) return;
  if (P.tukar != null && S.minggu - P.tukar < 26) return toast(`Anda baru menukar pihak. Tunggu ${26 - (S.minggu - P.tukar)} minggu lagi.`);
  if (P.pihak) { ingatPolitik?.("pimpinan", -4, `Anda berpaling daripada ${puakId(P.pihak).nama} kepada ${x.nama}`); puakId(P.pihak).setia -= 25; }
  P.pihak = id; P.tukar = S.minggu; x.setia = clamp(x.setia + 20, -100, 100);
  log(`🏴 Anda menyertai ${x.nama} yang dipimpin ${x.pemimpin}. Agenda: ${x.agenda}.`, "penting");
  simpan(); render();
}
function jumpaPuak(id) {
  const P = puak(), x = puakId(id); if (!P || !x) return;
  if (sejukLagi("jumpaPuak_" + id, 4)) return render();
  if (!bayar(5000, "sendiri")) return render();
  x.setia = clamp(x.setia + 8, -100, 100); if (P.pihak === id) x.kuasa = Math.min(70, x.kuasa + 2);
  xp("rundingan", 3); log(`🤝 Anda berjumpa ${x.pemimpin}, pemimpin ${x.nama}. Kesetiaan puak itu terhadap anda meningkat.`);
  simpan(); render();
}
function damaikanPuak() {
  const P = puak(); if (!P) return;
  if (S.pengaruh < 35) return toast("Perlu pengaruh parti sekurang-kurangnya 35 untuk mendamaikan puak.");
  if (sejukLagi("damaiPuak", 13)) return render();
  if (!bayar(20000, "sendiri")) return render();
  const ok = Math.random() < clamp(0.35 + lvl("rundingan") * 0.06 + S.pengaruh / 300, 0.2, 0.9);
  if (ok) { P.konflik = clamp(P.konflik - 18, 0, 100); P.senarai.forEach((x) => (x.setia = clamp(x.setia + 4, -100, 100))); tambahPengaruh(2); log("🕊️ Anda berjaya mendamaikan puak-puak dalam parti. Konflik dalaman reda dan semua puak menghargai usaha anda.", "baik penting"); }
  else { P.konflik = clamp(P.konflik - 5, 0, 100); log("🕊️ Usaha pendamaian anda hanya separuh berjaya. Puak-puak bersetuju berbincang lagi selepas ini.", "buruk"); }
  P.damai = S.minggu; xp("rundingan", 6); simpan(); render();
}
function puakBulanan() {
  const P = puak(); if (!P) return;
  P.senarai.forEach((x) => (x.kuasa = Math.max(5, x.kuasa + rint(-3, 3))));
  const jum = P.senarai.reduce((a, x) => a + x.kuasa, 0); P.senarai.forEach((x) => (x.kuasa = Math.round((x.kuasa / jum) * 100)));
  P.konflik = clamp(P.konflik + rint(-3, 4), 0, 100);
  if (P.pihak) {
    const x = puakId(P.pihak), d = clamp((x.kuasa - 33) * 0.02, -0.6, 0.6);
    if (Math.abs(d) > 0.01) denganPunca(`Kedudukan ${x.nama} dalam parti`, () => (S.pengaruh = clamp(S.pengaruh + d, 0, 100)));
  }
  if (P.konflik > 60 && Math.random() < 0.35) {
    const isu = pick(ISU_PUAK), kuat = puakTerkuat();
    denganPunca("Pertikaian puak dalaman parti", () => {
      kesanSemua(-0.2);
      if (P.pihak) S.pengaruh = clamp(S.pengaruh + (P.pihak === kuat.id ? 1 : -1), 0, 100);
    });
    log(`⚔️ Pertikaian puak tentang ${isu}. ${kuat.nama} menang dalam perbalahan itu${P.pihak ? (P.pihak === kuat.id ? " dan kedudukan anda bertambah kukuh" : " dan kedudukan anda terjejas") : ""}.`, P.pihak === kuat.id ? "baik" : "buruk");
  }
  P.senarai.filter((x) => x.setia < -20 && x.id !== P.pihak).forEach((x) => {
    if (Math.random() < 0.25) denganPunca(`Serangan dalaman ${x.nama}`, () => { S.pengaruh = clamp(S.pengaruh - 0.5, 0, 100); log(`💢 ${x.pemimpin} dari ${x.nama} mempersoal kepimpinan anda dalam mesyuarat parti.`, "buruk"); });
  });
}
function kadPuak() {
  const P = puak(); if (!P) return "";
  const bar = (v, c) => `<div style="background:#0001;border-radius:4px;height:6px"><i style="display:block;height:6px;width:${clamp(v, 0, 100)}%;background:${c};border-radius:4px"></i></div>`;
  return `<section class="kad"><h3>🏴 Puak dalaman ${esc(S.parti)}</h3><p class="kecil">Konflik dalaman: <b class="${P.konflik > 60 ? "merah" : ""}">${P.konflik}/100</b>${P.pihak ? `. Anda bersama <b>${esc(puakId(P.pihak).nama)}</b>.` : ". Anda belum memihak kepada mana-mana puak."}</p>${bar(P.konflik, P.konflik > 60 ? "#c0392b" : "#e67e22")}
    ${P.senarai.map((x) => `<div class="kad-dalam" style="margin:.4em 0"><div class="baris-s"><b>${esc(x.nama)}</b><span class="kecil">Kuasa ${x.kuasa}%</span></div>${bar(x.kuasa, "#3f6ad8")}<p class="kecil">Pemimpin: ${esc(x.pemimpin)}. Agenda: ${esc(x.agenda)}.</p><p class="kecil">Kesetiaan terhadap anda: <b class="${x.setia >= 0 ? "hijau" : "merah"}">${x.setia >= 0 ? "+" : "−"}${Math.abs(x.setia)}</b></p>
      <div class="baris">${P.pihak === x.id ? `<span class="kecil">✅ Puak anda</span>` : `<button class="kecil" onclick="sokongPuak('${x.id}')">Sertai puak ini</button>`}<button class="kecil kedua" onclick="jumpaPuak('${x.id}')">Jumpa pemimpin (RM5,000)</button></div></div>`).join("")}
    <button class="kecil" onclick="damaikanPuak()" ${S.pengaruh < 35 ? "disabled" : ""}>🕊️ Damaikan puak (RM20,000, perlu pengaruh 35)</button></section>`;
}

// ---------- B. Reputasi media ----------
const TAJUK_PALSU = ["{n} didakwa memiliki kondominium mewah di luar negara", "Gambar suntingan menunjukkan {n} bercuti ketika banjir", "Rakaman audio palsu kononnya {n} menghina pengundi", "Dakwaan {n} menerima kontrak untuk syarikat keluarga", "Hantaran tular mendakwa {n} akan keluar parti", "Kenyataan palsu kononnya {n} menolak bantuan kepada penduduk miskin"];
function media2() { return (S.media2 ??= { kred: 60, palsu: [], id: 0 }); }
function mediaMingguan(bulanBaru) {
  const M = media2(), sasar = clamp(50 + (S.integ - 50) * 0.4, 10, 90);
  M.kred = clamp(M.kred + (sasar - M.kred) * 0.02, 0, 100);
  if (Math.abs(M.kred - 50) > 5) denganPunca("Kredibiliti anda di mata media", () => (S.viral = clamp(S.viral + (M.kred - 50) * 0.002, -50, 50)));
  // Berita palsu tamat tempoh tanpa pembetulan
  M.palsu.filter((x) => !x.st && S.minggu > x.tamat).forEach((x) => {
    x.st = "abai"; M.kred = clamp(M.kred - 1, 0, 100);
    denganPunca("Berita palsu tidak dijawab", () => kesanSemua(-0.4));
    log(`📵 Berita palsu "${x.tajuk}" tidak dijawab dan dipercayai sebahagian pengundi.`, "buruk");
  });
  M.palsu = M.palsu.filter((x) => !x.st || S.minggu - x.w < 26);
  if (bulanBaru && Math.random() < 0.25) {
    const tajuk = pick(TAJUK_PALSU).replace("{n}", S.nama);
    M.palsu.push({ id: ++M.id, w: S.minggu, tamat: S.minggu + 4, tajuk, st: null });
    log(`📵 Berita palsu tersebar: "${tajuk}". Buat pembetulan fakta dalam 4 minggu atau sebahagian pengundi akan mempercayainya.`, "buruk");
  }
}
function betulFakta(id) {
  const M = media2(), x = M.palsu.find((y) => y.id === id && !y.st); if (!x) return;
  if (!bayar(3000, "sendiri")) return render();
  const ok = Math.random() < clamp(0.35 + M.kred / 150 + lvl("media") * 0.03, 0.2, 0.95);
  if (ok) { x.st = "betul"; M.kred = clamp(M.kred + 2, 0, 100); log(`✅ Pembetulan fakta anda tentang "${x.tajuk}" diterima media arus perdana. Kredibiliti anda meningkat.`, "baik"); }
  else { x.st = "gagal"; M.kred = clamp(M.kred - 2, 0, 100); denganPunca("Pembetulan fakta yang gagal", () => (S.viral = clamp(S.viral - 1, -50, 50))); log(`❌ Pembetulan fakta anda tentang "${x.tajuk}" tidak dipercayai dan menyebabkan isu itu lebih tular.`, "buruk"); }
  xp("media", 3); simpan(); render();
}
function kadMedia() {
  const M = media2(), aktif = M.palsu.filter((x) => !x.st);
  const persepsi = Math.round(sokPurata()), fakta = Math.round(clamp(40 + (S.integ - 50) * 0.3 + ((S.projek || []).filter((p) => p.st === "siap").length) * 1.5 + Math.min(15, (S.laluan?.aduan || 0) * 0.3), 0, 100));
  return `<section class="kad"><h3>📺 Reputasi media</h3><div class="baris-s"><span>Kredibiliti</span><b class="${M.kred >= 55 ? "hijau" : M.kred < 40 ? "merah" : ""}">${M.kred.toFixed(0)}/100</b></div>
    <p class="kecil">Kredibiliti tinggi menjadikan pembetulan fakta lebih dipercayai dan menaikkan tular anda secara perlahan. Kredibiliti mengikut integriti anda dan berubah dengan cara anda menjawab isu.</p>
    <div class="baris-s"><span class="kecil">Persepsi umum (sokongan purata)</span><b>${persepsi}%</b></div><div class="baris-s"><span class="kecil">Anggaran prestasi sebenar (integriti, projek, aduan)</span><b>${fakta}/100</b></div>
    <p class="kecil">${Math.abs(persepsi - fakta) > 12 ? (persepsi > fakta ? "⚠️ Persepsi jauh lebih baik daripada prestasi sebenar. Pendedahan boleh menjatuhkan sokongan secara mendadak." : "⚠️ Prestasi anda lebih baik daripada persepsi umum. Komunikasi media yang lebih baik boleh membantu.") : "Persepsi dan prestasi sebenar seimbang."}</p>
    ${aktif.length ? `<h4>Berita palsu yang perlu dijawab</h4>${aktif.map((x) => `<div class="baris-s"><span class="kecil">📵 ${esc(x.tajuk)} <span class="${x.tamat - S.minggu <= 1 ? "merah" : ""}">(${Math.max(0, x.tamat - S.minggu)} minggu lagi)</span></span><button class="kecil" style="white-space:nowrap" onclick="betulFakta(${x.id})">Betulkan fakta (RM3,000)</button></div>`).join("")}` : `<p class="kecil">Tiada berita palsu aktif tentang anda.</p>`}</section>`;
}

// ---------- C. Daftar lobi telus ----------
const SYARIKAT_LOBI = ["Teras Nusa", "Bayu Perkasa", "Gemilang Jaya", "Puncak Delima", "Sinar Kenanga", "Mutiara Seri", "Damai Utama", "Cahaya Lestari"];
const KEPENTINGAN_LOBI = [
  ["lesen kuari di kawasan hutan simpan", "alam"], ["kontrak penyelenggaraan jalan negeri", "projek"], ["tanah untuk projek perumahan mewah", "tanah"],
  ["kelulusan pusat data di tanah pertanian", "tanah"], ["konsesi kutipan sampah", "projek"], ["pelepasan cukai untuk kilang baharu", "ekonomi"],
  ["tender pembekalan makanan sekolah", "projek"], ["permit pembalakan semula", "alam"],
];
function lobi() { return (S.lobi ??= { minta: [], rekod: [], dedah: [], id: 0 }); }
const adaJawatanLobi = () => !!(S.adun || S.exco?.length || S.mb || S.kabinet?.jaw || S.pj || S.pjNegeri || S.pjPusat || S.presiden || Object.keys(S.glc?.jawatan || {}).length);
function lobiBulanan() {
  const L = lobi();
  if (!adaJawatanLobi() || L.minta.length >= 2 || Math.random() > 0.35) return;
  const [kep, bidang] = pick(KEPENTINGAN_LOBI), syarikat = `${pick(SYARIKAT_LOBI)} ${pick(["Holdings", "Berhad", "Resources", "Development"])}`;
  const nilai = Math.round((20000 + Math.random() * 80000) / 1000) * 1000;
  L.minta.push({ id: ++L.id, w: S.minggu, tamat: S.minggu + 4, syarikat, kep, bidang, nilai, wakil: pick(NAMA_NPC) });
  log(`📒 ${syarikat} memohon pertemuan berkaitan ${kep}. Putuskan dalam 4 minggu.`);
}
function konflikLobi(m) { return S.laluan?.id === "niaga" || Object.keys(S.glc?.jawatan || {}).length > 0 || (m.bidang === "tanah" && (S.harta || []).length > 0); }
function putusLobi(id, pil) {
  const L = lobi(), m = L.minta.find((x) => x.id === id); if (!m) return;
  L.minta = L.minta.filter((x) => x !== m);
  const konflik = konflikLobi(m), r = { id: m.id, w: S.minggu, syarikat: m.syarikat, kep: m.kep, wakil: m.wakil, pil, konflik };
  if (pil === "telus") {
    denganPunca("Pertemuan lobi direkod secara telus", () => { S.integ = clamp(S.integ + (konflik ? 0.2 : 0.5), 0, 100); });
    xp("ekonomi", 3);
    log(`📒 Anda berjumpa ${m.wakil} dari ${m.syarikat} tentang ${m.kep}. Pertemuan direkod dalam daftar lobi awam${konflik ? " dan konflik kepentingan anda diisytiharkan" : ""}.`, "baik");
  } else if (pil === "tolak") {
    denganPunca("Menolak permohonan lobi", () => { S.integ = clamp(S.integ + 0.3, 0, 100); });
    log(`📒 Anda menolak permohonan pertemuan ${m.syarikat} tentang ${m.kep}.`);
  } else if (pil === "tertutup") {
    ubahWang(m.nilai, `"Sumbangan" tidak direkod daripada ${m.syarikat}`, "lain");
    denganPunca("Pertemuan lobi tertutup tanpa rekod", () => { S.integ = clamp(S.integ - 3, 0, 100); });
    S.sprm = (S.sprm || 0) + 6;
    if (Math.random() < 0.35) L.dedah.push({ id: m.id, w: S.minggu + rint(6, 20) });
    log(`🤫 Anda berjumpa ${m.syarikat} secara tertutup tanpa rekod. Risiko siasatan SPRM dan pendedahan media meningkat.`, "buruk");
  }
  L.rekod.unshift(r); L.rekod = L.rekod.slice(0, 40);
  simpan(); render();
}
function lobiMingguan() {
  const L = lobi();
  // Permohonan tamat tempoh dianggap ditolak
  L.minta.filter((m) => S.minggu > m.tamat).forEach((m) => { L.minta = L.minta.filter((x) => x !== m); L.rekod.unshift({ id: m.id, w: S.minggu, syarikat: m.syarikat, kep: m.kep, wakil: m.wakil, pil: "tamat", konflik: false }); });
  L.dedah.filter((d) => S.minggu >= d.w).forEach((d) => {
    L.dedah = L.dedah.filter((x) => x !== d);
    const r = L.rekod.find((x) => x.id === d.id); if (r) r.didedah = S.minggu;
    denganPunca("Pendedahan pertemuan lobi tertutup", () => { S.integ = clamp(S.integ - 6, 0, 100); kesanSemua(-1.5); });
    S.sprm = (S.sprm || 0) + 10; media2().kred = clamp(media2().kred - 8, 0, 100);
    log(`🚨 Media mendedahkan pertemuan tertutup anda dengan ${r?.syarikat || "sebuah syarikat"} tentang ${r?.kep || "satu kepentingan perniagaan"}. SPRM membuka kertas siasatan.`, "buruk penting");
    beritaBaru?.({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `Pendedahan: ${S.nama} berjumpa ${r?.syarikat || "syarikat swasta"} secara tertutup` });
  });
}
function kadLobi() {
  const L = lobi(); if (!adaJawatanLobi() && !L.rekod.length) return "";
  const label = { telus: "✅ Direkod telus", tolak: "🚫 Ditolak", tertutup: "🤫 Tidak direkod", tamat: "⌛ Tamat tempoh" };
  return `<section class="kad"><h3>📒 Daftar lobi</h3><p class="kecil">Setiap pertemuan dengan pihak berkepentingan sepatutnya direkod secara terbuka. Pertemuan tertutup memberi wang segera tetapi berisiko disiasat SPRM dan didedahkan media.</p>
    ${L.minta.map((m) => `<div class="kad-dalam" style="margin:.4em 0"><b>${esc(m.syarikat)}</b><p class="kecil">Wakil ${esc(m.wakil)} mahu berbincang tentang ${esc(m.kep)}. Tamat dalam ${Math.max(0, m.tamat - S.minggu)} minggu.${konflikLobi(m) ? " ⚠️ Anda ada konflik kepentingan dalam perkara ini." : ""}</p>
      <div class="baris"><button class="kecil" onclick="putusLobi(${m.id},'telus')">Jumpa dan rekod secara telus</button><button class="kecil kedua" onclick="putusLobi(${m.id},'tolak')">Tolak</button><button class="kecil kedua merah" onclick="putusLobi(${m.id},'tertutup')">Jumpa secara tertutup</button></div></div>`).join("")}
    ${L.rekod.length ? `<h4>Rekod pertemuan</h4>${L.rekod.slice(0, 8).map((r) => `<div class="baris-s"><span class="kecil">${tarikh(r.w).teks}: ${esc(r.syarikat)} tentang ${esc(r.kep)}${r.konflik ? " (konflik diisytihar)" : ""}${r.didedah ? " · 🚨 didedahkan" : ""}</span><span class="kecil" style="white-space:nowrap">${label[r.pil] || r.pil}</span></div>`).join("")}` : ""}</section>`;
}

// ---------- D. Pusat keputusan tunggal ----------
function bukaPusatKeputusan() {
  const L = senaraiMasalah();
  const kum = {}; L.forEach((x) => (kum[x.jenis] ??= []).push(x));
  const nama = NAMA_JENIS_MASALAH;
  modal("🧭 Pusat keputusan", L.length ? `<p class="kecil">Semua perkara yang menunggu keputusan anda, disusun ikut tarikh tamat. Tekan satu perkara untuk terus ke tempat keputusan dibuat.</p>
    ${Object.entries(kum).map(([k, A]) => `<h4>${nama[k] || k} (${A.length})</h4>${A.map((x) => `<button class="pilihan" onclick="document.querySelectorAll('.modal').forEach(m=>m.remove());${x.go}render();window.scrollTo(0,0)">${x.ik} ${esc(x.t)} <span class="kecil ${x.baki <= 4 ? "merah" : ""}">(${x.baki} minggu lagi)</span></button>`).join("")}`).join("")}` : `<p>Tiada perkara yang menunggu keputusan anda. Teruskan ke bulan seterusnya.</p>`);
}
function kadPusatKeputusan() {
  const L = senaraiMasalah(); if (!L.length) return "";
  const segera = L.filter((x) => x.baki <= 4).length, kira = {};
  L.forEach((x) => (kira[x.jenis] = (kira[x.jenis] || 0) + 1));
  return `<section class="kad pusat-keputusan"><div class="baris-s"><h3 style="margin:0">🧭 Pusat keputusan</h3><button class="kecil" onclick="bukaPusatKeputusan()">Buka</button></div>
    <p class="kecil"><b>${L.length}</b> perkara menunggu${segera ? `, <b class="merah">${segera} tamat dalam 4 minggu</b>` : ""}. ${Object.entries(kira).map(([k, n]) => `${n} ${NAMA_JENIS_MASALAH[k] || k}`).join(" · ")}</p></section>`;
}
const NAMA_JENIS_MASALAH = { isu: "isu semasa", aduan: "aduan dan permohonan", berita: "berita perlu respons", komponen: "respons komponen gabungan", peristiwa: "peristiwa", serangan: "serangan lawan boleh ditangkis", lobi: "permohonan lobi", palsu: "berita palsu", puak: "konflik puak", laluan: "pilihan laluan kerjaya" };

{
  const _sm = senaraiMasalah;
  senaraiMasalah = function senaraiMasalah__sistemtambahan() {
    const L = _sm.apply(this, arguments);
    try {
      if (typeof gabLawanAI === "function") gabLawanAI().forEach((g) => (S.ailawan?.[g]?.tindakan || []).forEach((r) => {
        if (r.serang && !r.tangkis && S.minggu - r.w <= 4 && r.kesanSok < 0) L.push({ jenis: "serangan", ik: "🎯", t: `${g}: ${r.nama}`, w: r.w, baki: Math.max(0, r.w + 4 - S.minggu), go: "TAB='prn';" });
      }));
      (S.lobi?.minta || []).forEach((m) => L.push({ jenis: "lobi", ik: "📒", t: `${m.syarikat} tentang ${m.kep}`, w: m.w, baki: Math.max(0, m.tamat - S.minggu), go: "TAB='parti';" }));
      (S.media2?.palsu || []).filter((x) => !x.st).forEach((x) => L.push({ jenis: "palsu", ik: "📵", t: x.tajuk, w: x.w, baki: Math.max(0, x.tamat - S.minggu), go: "TAB='isu';" }));
      if (S.puak && S.parti !== "BEBAS" && S.puak.konflik > 70 && (S.puak.damai == null || S.minggu - S.puak.damai >= 13)) L.push({ jenis: "puak", ik: "🏴", t: `Konflik puak dalam ${S.parti} memuncak (${S.puak.konflik}/100)`, w: S.minggu, baki: 13, go: "TAB='parti';" });
      if (!S.laluan && S.minggu >= 8) L.push({ jenis: "laluan", ik: "🧭", t: "Pilih laluan kerjaya anda", w: S.minggu, baki: 52, go: "TAB='saya';SUBTAB.saya='kerjaya';" });
    } catch (e) { console.error(e); }
    return L.sort((a, b) => a.baki - b.baki);
  };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__sistemtambahan() {
    const t0 = S ? tarikh() : null, w0 = S?.minggu, r = _ms.apply(this, arguments);
    try {
      if (S && S.minggu !== w0) {
        const bulanBaru = tarikh().bulan !== t0.bulan;
        mediaMingguan(bulanBaru); lobiMingguan();
        if (bulanBaru) { puakBulanan(); lobiBulanan(); }
      }
    } catch (e) { console.error(e); }
    return r;
  };
  const _ji = jawabIsu;
  jawabIsu = function jawabIsu__sistemtambahan(n, idx = 0) {
    const L = typeof isuL === "function" ? isuL() : [], it = L[idx] || S.isu, p = it?.p?.[n], r = _ji.apply(this, arguments);
    try { const masih = (typeof isuL === "function" ? isuL() : []).includes(it) || S.isu === it; if (p && !masih) { const M = media2(); M.kred = clamp(M.kred + (p.kos > 0 ? 0.8 : -0.2), 0, 100); } } catch (e) { console.error(e); }
    return r;
  };
  const _vp = vParti;
  vParti = function vParti__sistemtambahan() { return _vp.apply(this, arguments) + kadPuak() + kadLobi(); };
  const _vi = vIsu;
  vIsu = function vIsu__sistemtambahan() { return _vi.apply(this, arguments) + kadMedia(); };
  const _vu = vUtama;
  vUtama = function vUtama__sistemtambahan() { return kadPusatKeputusan() + _vu.apply(this, arguments); };
}
