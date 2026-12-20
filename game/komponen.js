// ============================================================
// FASA 2 (a): nama ikut kaum & hubungan setiap parti komponen gabungan
// (1) namaRawak(): nama watak tidak bercampur kaum (Melayu bin/binti, Cina, India a/l a/p,
//     Bumiputera Sabah/Sarawak) dan ikut demografi kawasan pemain. Nama lama dibetulkan.
// (2) Hubungan dengan SETIAP komponen gabungan (S.hubKomp {parti: 0–100}); hubGab() = purata.
// (3) Komponen mengkritik parti kita (nama parti + sebab ikut keadaan sebenar) → respons.
// (4) Komponen berbaik dengan parti lawan (komponen, parti, gabungan); berulang 3 kali dalam
//     6 bulan → amaran keluar + notis usul singkir. Agenda gabungan menyebut nama parti.
// State: S.hubKomp, S.respKomp [{id, jenis, c, p, pg, sebab, w, tamat}], S.baikMusuh [{c, p, pg, w}]
// ============================================================

// ---------- (1) Nama ikut kaum ----------
const NEGERI_BORNEO = ["sabah", "sarawak", "labuan"];
function kaumRawak() {
  const K = S?.kerusi?.kaum || { melayu: 60, cina: 25, india: 8, lain: 7 }, borneo = NEGERI_BORNEO.includes(S?.kerusi?.nid);
  const w = { melayu: K.melayu || 0, cina: K.cina || 0, india: K.india || 0, lain: borneo ? K.lain || 0 : 0 };
  if (!borneo) w.melayu += K.lain || 0;
  let r = Math.random() * (Object.values(w).reduce((a, b) => a + b, 0) || 1);
  for (const [k, v] of Object.entries(w)) { if ((r -= v) <= 0) return k; }
  return "melayu";
}
function namaRawak(kaum, jantina) {
  kaum ??= kaumRawak();
  const N = NAMA_DEPAN[kaum] || NAMA_DEPAN.melayu, L = jantina || (Math.random() < 0.35 ? "P" : "L");
  let nama = pick(N[L] || N.L);
  if (kaum === "melayu" && N.ayah) nama += (L === "P" ? " binti " : " bin ") + pick(N.ayah);
  return nama;
}
// Nama lama (gabungan rawak NAMA_DEPAN_PEG + NAMA_BLKG_PEG) dibetulkan sekali
function namaLamaCampur(n) {
  if (typeof n !== "string" || typeof NAMA_DEPAN_PEG === "undefined") return false;
  return NAMA_DEPAN_PEG.some((d) => n.startsWith(d + " ") && NAMA_BLKG_PEG.includes(n.slice(d.length + 1)));
}
function migrasiNama() {
  if (!S || S._namaV >= 2) return;
  const baiki = (o) => { if (o && namaLamaCampur(o.nama)) o.nama = namaRawak(); };
  Object.values(S.pegawai || {}).forEach(baiki);
  Object.values(S.calonPeg || {}).forEach((a) => (a || []).forEach(baiki));
  Object.values(S.unitPeg || S.unit || {}).forEach((a) => Array.isArray(a) && a.forEach(baiki));
  if (S.glc?.cadangNPC && namaLamaCampur(S.glc.cadangNPC.oleh)) S.glc.cadangNPC.oleh = namaRawak();
  S._namaV = 2;
}

// ---------- (2) Hubungan setiap komponen ----------
function komponenLain() { const g = gab(); return g && g !== "BEBAS" ? ahliBlok(g).filter((c) => c !== S.parti) : []; }
function hubKomp() {
  S.hubKomp ??= {};
  const L = komponenLain(), asas = S.hubGab ?? 60;
  if (S._hubSync != null && S.hubGab != null && Math.abs(S._hubSync - S.hubGab) > 0.001) L.forEach((c) => (S.hubKomp[c] = S.hubGab)); // ditetap semula oleh modul lain
  L.forEach((c) => (S.hubKomp[c] ??= asas));
  return L;
}
hubGab = function hubGab__komponen() {
  if (!S) return 60;
  const L = hubKomp();
  if (!L.length) return (S.hubGab ??= 60);
  const v = L.reduce((a, c) => a + S.hubKomp[c], 0) / L.length;
  S.hubGab = S._hubSync = v;
  return v;
};
ubahHub = function ubahHub__komponen(v, c) {
  const L = hubKomp();
  if (!L.length) { S.hubGab = clamp((S.hubGab ?? 60) + v, 0, 100); return; }
  (c && L.includes(c) ? [c] : L).forEach((x) => (S.hubKomp[x] = clamp(S.hubKomp[x] + v, 0, 100)));
  hubGab();
};
const hubSatu = (c) => (hubKomp(), S.hubKomp[c] ?? 60);

// ---------- (3) & (4) Kritik dan berbaik dengan lawan ----------
function sebabKritik(c) {
  const S2 = [];
  if (sokPurata() < 40) S2.push(`sokongan ${parti().id} di ${(S.kerusi.dnama || S.kerusi.pnama)} merosot dan menjejaskan peluang gabungan`);
  if (S.integ < 45) S2.push(`isu integriti pemimpin ${parti().id} memalukan gabungan`);
  if (kuasaPct(S.parti) > kuasaPct(c) + 15) S2.push(`${parti().id} dikatakan terlalu dominan dan meminggirkan komponen kecil`);
  if (hubSatu(c) < 40) S2.push(`pembahagian kerusi dan jawatan dianggap tidak adil kepada ${c}`);
  if ((S.baikMusuh || []).some((b) => b.c === S.parti && S.minggu - b.w < 26)) S2.push(`${parti().id} sendiri dilihat berbaik dengan parti lawan`);
  if (S.viral < -5) S2.push(`kenyataan pemimpin ${parti().id} yang tular menimbulkan kemarahan rakyat`);
  if (!S2.length) S2.push(pick([`${parti().id} tidak konsisten dengan dasar bersama gabungan`, `${parti().id} lambat turun padang membantu jentera ${c}`, `kenyataan ${parti().id} tentang isu kaum dan agama mengelirukan penyokong ${c}`]));
  return pick(S2);
}
function partiLawanRawak() {
  const g = gab(), L = PARTI.filter((p) => !["BEBAS", "LAIN"].includes(gabParti(p.id)) && gabParti(p.id) !== g);
  return L.length ? pick(L).id : null;
}
function respBaru(o) {
  S.respKomp ??= [];
  if (S.respKomp.some((r) => r.jenis === o.jenis && r.c === o.c)) return null;
  const r = { id: (S.nextId = (S.nextId || 1) + 1), w: S.minggu, tamat: S.minggu + TEMPOH_MASALAH, ...o };
  S.respKomp.push(r); return r;
}
function komponenMingguan() {
  if (!adaParti()) { S.respKomp = []; return; }
  const L = hubKomp();
  // Tamat tempoh: diam dikira "abaikan"
  (S.respKomp || []).filter((r) => S.minggu > r.tamat).forEach((r) => { jawabKomp(r.id, "abai", true); penaltiMasalah(1); });
  S.respKomp = (S.respKomp || []).filter((r) => L.includes(r.c) && S.minggu <= r.tamat);
  S.baikMusuh = (S.baikMusuh || []).filter((b) => S.minggu - b.w < 26);
  L.forEach((c) => {
    const h = hubSatu(c);
    // hubungan pulih perlahan ke arah 55
    S.hubKomp[c] = clamp(h + (55 - h) * 0.01, 0, 100);
    if (Math.random() < 0.035 + Math.max(0, 55 - h) / 400) {
      const r = respBaru({ jenis: "kritik", c, sebab: sebabKritik(c) });
      if (r) { ubahHub(-1, c); log(`🗯️ Pemimpin ${c} mengkritik ${parti().id}: ${r.sebab}. Respons dalam menu Politik → Gabungan.`, "penting"); }
    }
    if (Math.random() < 0.025 + (h < 40 ? 0.03 : 0)) {
      const p = partiLawanRawak(); if (!p) return;
      const b = { c, p, pg: gabParti(p), w: S.minggu };
      S.baikMusuh.push(b);
      const bil = S.baikMusuh.filter((x) => x.c === c).length;
      const r = respBaru({ jenis: "baik", c, p, pg: b.pg, sebab: `${c} mengadakan pertemuan dan kenyataan bersama dengan ${p} (${namaBlok(b.pg)})` });
      log(`🤝 ${c} (${gab()}) dilihat berbaik dengan ${p} dari ${namaBlok(b.pg)}${bil > 1 ? ` (kali ke-${bil} dalam 6 bulan)` : ""}.`, "penting");
      if (bil >= 3 && !S.amaranKeluar?.[c]) {
        (S.amaranKeluar ??= {})[c] = S.minggu; ubahHub(-5, c);
        log(`⚠️ AMARAN: ${c} sudah ${bil} kali berbaik dengan lawan dalam 6 bulan. Ada tanda ${c} mahu keluar daripada ${gab()}.${pemimpinGab() ? " Anda boleh mengemukakan usul menyingkirkan " + c + "." : ""}`, "buruk penting");
      }
      if (r) r.amaran = bil >= 3;
    }
  });
  Object.keys(S.amaranKeluar || {}).forEach((c) => { if (!L.includes(c) || S.minggu - S.amaranKeluar[c] > 26) delete S.amaranKeluar[c]; });
}
const PILIHAN_KOMP = {
  kritik: [
    ["balas", "🗣️ Balas secara terbuka", "pengaruh +1 · tular · hubungan dengan parti itu −5"],
    ["jumpa", "🤝 Jumpa tertutup (RM5,000)", "hubungan dengan parti itu +5"],
    ["abai", "🙊 Abaikan", "hubungan −1 · pengaruh −0.5"],
  ],
  baik: [
    ["amaran", "📢 Amaran terbuka", "pengaruh +1 · hubungan dengan parti itu −4 · komponen lain +1"],
    ["jumpa", "🤝 Jumpa tertutup (RM5,000)", "hubungan dengan parti itu +3"],
    ["abai", "🙊 Abaikan", "komponen lain −1"],
  ],
};
function jawabKomp(id, pil, auto) {
  const r = (S.respKomp || []).find((x) => x.id === id); if (!r) return;
  if (pil === "jumpa" && !bayar(5000, "sendiri")) return render();
  const lain = komponenLain().filter((x) => x !== r.c);
  if (r.jenis === "kritik") {
    if (pil === "balas") { tambahPengaruh(1); S.viral = clamp(S.viral + 2, -50, 50); ubahHub(-5, r.c); xp("pidato", 4); }
    else if (pil === "jumpa") { ubahHub(5, r.c); xp("rundingan", 6); }
    else { ubahHub(-1, r.c); tambahPengaruh(-0.5); }
  } else {
    if (pil === "amaran") { tambahPengaruh(1); ubahHub(-4, r.c); lain.forEach((x) => ubahHub(1, x)); xp("krisis", 4); }
    else if (pil === "jumpa") { ubahHub(3, r.c); xp("rundingan", 6); }
    else lain.forEach((x) => ubahHub(-1, x));
  }
  const teks = PILIHAN_KOMP[r.jenis].find((x) => x[0] === pil)?.[1] || pil;
  log(`${r.jenis === "kritik" ? "🗯️" : "🤝"} Respons terhadap ${r.c}: ${auto ? "tiada respons (dianggap abaikan)" : teks}.`);
  S.respKomp = S.respKomp.filter((x) => x !== r);
  if (!auto) { simpan(); render(); }
}
function kadHubKomp() {
  if (!adaParti()) return "";
  const L = hubKomp(); if (!L.length) return "";
  const R = (S.respKomp || []);
  let h = `<section class="kad"><h3>🧩 Hubungan dengan Komponen ${esc(gab())}</h3><p class="kecil">Hubungan dikira bagi setiap parti komponen; purata = hubungan gabungan (<b>${hubGab().toFixed(0)}/100</b>).</p>`;
  L.sort((a, b) => hubSatu(a) - hubSatu(b)).forEach((c) => {
    const v = hubSatu(c), bil = (S.baikMusuh || []).filter((b) => b.c === c).length;
    h += `<div class="baris-s"><span><b>${esc(c)}</b> <span class="kecil">(${kuasaPct(c).toFixed(0)}%)${bil ? ` · berbaik dengan lawan ${bil}× dalam 6 bln` : ""}${S.amaranKeluar?.[c] ? ` · <b class="merah">⚠️ tanda mahu keluar</b>` : ""}</span></span><b class="${v >= 55 ? "hijau" : v < 35 ? "merah" : ""}">${v.toFixed(0)}</b></div>${bar(v, v >= 55 ? "#1e8449" : v < 35 ? "#c0392b" : "#e67e22")}`;
  });
  R.forEach((r) => {
    h += `<div class="info-kerusi"><b>${r.jenis === "kritik" ? `🗯️ ${esc(r.c)} mengkritik ${esc(parti().id)}` : `🤝 ${esc(r.c)} berbaik dengan ${esc(r.p)} (${esc(namaBlok(r.pg))})`}</b>${r.amaran ? ` <span class="lencana">⚠️ kali ke-3: amaran keluar</span>` : ""}<p class="kecil">${esc(r.sebab)}. Respons sebelum ${tarikh(r.tamat).teks}; jika diam, dianggap abaikan.</p>
      ${PILIHAN_KOMP[r.jenis].map(([k, t, ks]) => `<button class="pilihan" onclick="jawabKomp(${r.id},'${k}')">${t}<br><span class="kecil">${ks}</span></button>`).join("")}</div>`;
  });
  return h + `</section>`;
}
{
  const _kg = kadGabDinamik;
  kadGabDinamik = function kadGabDinamik__komponen() {
    let h = _kg.apply(this, arguments);
    // Agenda gabungan menyebut nama parti yang terlibat
    const b = (S.baikMusuh || []).slice(-1)[0];
    if (b) h = h.replace("Isu parti lain dalam gabungan berbaik dengan lawan", `Isu ${esc(b.c)} berbaik dengan ${esc(b.p)} (${esc(namaBlok(b.pg))})`);
    return kadHubKomp() + h;
  };
  const _pp = perkaraPenting;
  perkaraPenting = function perkaraPenting__komponen() {
    const L = _pp.apply(this, arguments);
    if (S && adaParti()) {
      (S.respKomp || []).forEach((r) => L.push({ masalah: true, t: r.jenis === "kritik" ? `🗯️ ${r.c} mengkritik ${parti().id}: beri respons` : `🤝 ${r.c} berbaik dengan ${r.p}: beri respons`, go: "TAB='parti';SUBTAB['parti']='gabungan';" }));
      // Amaran keluar komponen ditunjuk dalam kad (tidak menyekat minggu)
    }
    return L;
  };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__komponen() {
    try { migrasiNama(); komponenMingguan(); } catch (e) { console.error(e); }
    return _ms.apply(this, arguments);
  };
}

// ---------- (5) Jawatankuasa gabungan: SU Agung dari parti Pengerusi; jawatan lain diagih Pengerusi ----------
const SLOT_AGIH_GAB = [...[0, 1, 2, 3, 4].map((i) => ["tp" + i, `Timbalan Pengerusi ${i + 1}`]), ...[0, 1, 2, 3, 4].map((i) => ["np" + i, `Naib Pengerusi ${i + 1}`]), ["bendahari", "Bendahari"], ["penerangan", "Ketua Penerangan"], ["pengarahPR", "Pengarah Pilihan Raya"]];
{
  const _pj = pemegangJG;
  pemegangJG = function pemegangJG__komponen(lv, id, n = 0) {
    const k = kekuatanGab(lv); if (!k.length) return "-";
    if (id === "su") return S.gabKerusi?.[lv]?.parti || k[0].id; // SU Agung sentiasa dari parti Pengerusi
    const ag = S.agihGab?.[lv]?.[id];
    if (ag && k.some((x) => x.id === ag)) return ag;
    return _pj.apply(this, arguments);
  };
}
function agihAdilGab(lv) {
  const k = kekuatanGab(lv), A = {}, kira = {};
  const tot = k.reduce((a, x) => a + x.pct, 0) || 1;
  SLOT_AGIH_GAB.forEach(([id]) => {
    // parti dengan "kekurangan" terbesar berbanding bahagian adil mendapat slot seterusnya
    const n = Object.values(kira).reduce((a, b) => a + b, 0) + 1;
    const pilih = k.map((x) => ({ id: x.id, kurang: (x.pct / tot) * n - (kira[x.id] || 0) })).sort((a, b) => b.kurang - a.kurang)[0].id;
    A[id] = pilih; kira[pilih] = (kira[pilih] || 0) + 1;
  });
  return A;
}
function isiAutoGab(lv) { (S.agihDraf ??= {})[lv] = agihAdilGab(lv); render(); }
function sahkanAgihGab(lv) {
  const k = kekuatanGab(lv), D = { ...(S.agihDraf?.[lv] || S.agihGab?.[lv] || {}) };
  SLOT_AGIH_GAB.forEach(([id]) => { const v = $(`#ag-${lv}-${id}`)?.value; if (v) D[id] = v; });
  if (SLOT_AGIH_GAB.some(([id]) => !D[id])) return toast("Isi semua jawatan dahulu.");
  const tot = k.reduce((a, x) => a + x.pct, 0) || 1, n = SLOT_AGIH_GAB.length, kira = {};
  Object.values(D).forEach((p) => (kira[p] = (kira[p] || 0) + 1));
  let sisih = 0;
  k.forEach((x) => {
    const adil = (x.pct / tot) * n, dapat = kira[x.id] || 0, beza = dapat - adil;
    sisih += Math.abs(beza);
    if (x.id !== S.parti) ubahHub(clamp(beza * 2, -8, 3), x.id);
  });
  const adil = sisih <= n * 0.25;
  if (adil) { komponenLain().forEach((c) => ubahHub(2, c)); tambahPengaruh(1); }
  (S.agihGab ??= {})[lv] = D; (S.agihGabSah ??= {})[lv] = S.pemilihan; if (S.agihDraf) delete S.agihDraf[lv];
  log(`🗂️ Agihan jawatankuasa ${gab()} ${lv === "pusat" ? "Pusat" : lv === "negeri" ? "Negeri" : "Kawasan"} disahkan: ${adil ? "dianggap ADIL oleh komponen (hubungan naik)" : "dianggap BERAT SEBELAH (komponen yang kurang mendapat jawatan tidak berpuas hati)"}.`, adil ? "baik" : "buruk");
  simpan(); render();
}
function kadAgihGab() {
  if (!adaParti() || komponenLain().length < 1) return "";
  const lvs = ["pusat", "negeri", "kawasan"].filter((lv) => S.gabKerusi?.[lv]?.pemain);
  if (!lvs.length) return "";
  return lvs.map((lv) => {
    const k = kekuatanGab(lv), sah = S.agihGabSah?.[lv] === S.pemilihan && !S._ubahAgih?.[lv];
    const nm = lv === "pusat" ? "Pusat" : lv === "negeri" ? "Negeri" : "Kawasan";
    if (sah) return `<section class="kad"><p class="hijau">✅ Agihan jawatankuasa ${esc(gab())} ${nm} disahkan untuk penggal ini. <button class="kecil kedua" onclick="(S._ubahAgih??={}).${lv}=1;render()">✏️ Ubah</button></p></section>`;
    const D = S.agihDraf?.[lv] || S.agihGab?.[lv] || {};
    return `<section class="kad"><h3>🗂️ Agih Jawatankuasa ${esc(gab())} ${nm}</h3><p class="kecil">Sebagai Pengerusi, anda menetapkan jawatan penting. <b>Setiausaha Agung</b> sentiasa daripada parti Pengerusi (${esc(S.gabKerusi[lv].parti || S.parti)}). Agihan ikut kekuatan parti = <b>adil</b> (hubungan naik); berat sebelah = komponen yang kurang mendapat jawatan tidak berpuas hati. Timbalan 5 · Naib 5 · AJK 12.</p>
      <div class="baris"><button class="kecil" onclick="isiAutoGab('${lv}')">⚡ Agih auto (adil ikut kekuatan)</button></div>
      ${SLOT_AGIH_GAB.map(([id, nama]) => `<div class="baris-s"><span class="kecil">${nama}</span><select id="ag-${lv}-${id}"><option value="">— pilih —</option>${k.map((x) => `<option value="${x.id}" ${D[id] === x.id ? "selected" : ""}>${x.id} (${x.pct.toFixed(0)}%)</option>`).join("")}</select></div>`).join("")}
      <div class="baris"><button onclick="sahkanAgihGab('${lv}');if(S._ubahAgih)delete S._ubahAgih.${lv}">✅ Sahkan agihan</button></div></section>`;
  }).join("");
}
{
  const _kg2 = kadGabDinamik;
  kadGabDinamik = function kadGabDinamik__komponen() { return _kg2.apply(this, arguments) + kadAgihGab(); };
}
