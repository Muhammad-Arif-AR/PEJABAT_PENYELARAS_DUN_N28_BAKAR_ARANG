// ============================================================
// GABUNGAN, MESYUARAT AGUNG (USUL), MESYUARAT BULANAN
// Bergantung pada fungsi dalam game.js (dimuat sebelum fail ini).
// ============================================================

// ---------- Kesan umum ----------
function terapKesan(k, ganda = 1) {
  if (!k) return;
  if (k.pengaruh) S.pengaruh = clamp(S.pengaruh + k.pengaruh * ganda, 0, 100);
  if (k.integ) S.integ = clamp(S.integ + k.integ, 0, 100);
  if (k.jentera) S.jentera = clamp(S.jentera + k.jentera, 0, 10);
  if (k.ahli) S.ahli = Math.max(0, Math.round(Math.abs(k.ahli) < 1 ? S.ahli * (1 + k.ahli) : S.ahli + k.ahli * ganda));
  if (k.tabung && adaTabungParti()) { const u = unitTabung(); S.tabung[u] = Math.max(0, (S.tabung[u] || 0) + k.tabung); }
  if (k.viral) S.viral = clamp(S.viral + k.viral, -50, 50);
  if (k.kaum) { const m = {}; Object.entries(k.kaum).forEach(([x, v]) => (m[x] = v * ganda)); kesanKaum(null, m); }
}
function teksKesan(k) {
  if (!k) return "";
  const b = [];
  // Nilai mata (pengaruh, viral, integriti, jentera) dipapar sebagai nombor; "ahli" < 1 ialah peratus keahlian;
  // sokongan kaum ialah mata peratus sokongan.
  const nom = (v) => +(+v).toFixed(2), tanda = (v) => (v > 0 ? "+" : "") + nom(v);
  if (k.pengaruh) b.push("pengaruh " + tanda(k.pengaruh));
  if (k.jentera) b.push("jentera " + tanda(k.jentera));
  if (k.ahli) b.push("ahli " + (Math.abs(k.ahli) < 1 ? (k.ahli > 0 ? "+" : "") + Math.round(k.ahli * 100) + "%" : tanda(k.ahli)));
  if (k.tabung) b.push("tabung " + (k.tabung > 0 ? "+" : "−") + RM(Math.abs(k.tabung)));
  if (k.integ) b.push("integriti " + tanda(k.integ));
  if (k.viral) b.push("viral " + tanda(k.viral));
  if (k.kaum) { const v = Object.values(k.kaum); b.push(v.length === 4 && v.every((x) => x === v[0]) ? `sokongan semua kaum ${tanda(v[0])}%` : "sokongan " + Object.entries(k.kaum).map(([x, v]) => `${x} ${tanda(v)}%`).join(", ")); }
  return b.join(" · ");
}

// ============================================================
// GABUNGAN: Pengerusi dipilih ikut kekuatan parti komponen
// ============================================================
const PERINGKAT_GAB = ["kawasan", "negeri", "pusat"];
function komponenGab() {
  const g = gab(); if (g === "BEBAS") return [];
  return ahliBlok(g);
}
let _kaumNegeri = {};
function kaumNegeri() {
  const nid = S.kerusi.nid;
  if (_kaumNegeri[nid]) return _kaumNegeri[nid];
  const n = MALAYSIA.find((x) => x.id === nid), jum = { melayu: 0, cina: 0, india: 0, lain: 0 }; let p = 0;
  n.parlimen.forEach((x) => { if (!x.kaum) return; Object.keys(jum).forEach((k) => (jum[k] += (x.kaum[k] || 0) * x.pemilih)); p += x.pemilih; });
  Object.keys(jum).forEach((k) => (jum[k] = p ? jum[k] / p : 25));
  return (_kaumNegeri[nid] = jum);
}
function padanKaum(kp, kaum) { if (!kaum) return 1; if (kp === "campur") return 0.55; return (kaum[kp] || 0) / 100 + 0.08; }
function kekuatanGab(lv) {
  const kaum = lv === "kawasan" ? S.kerusi.kaum : lv === "negeri" ? kaumNegeri() : null;
  const raw = komponenGab().map((id) => {
    const k = KEKUATAN_PARTI[id] || { kerusi: 0, kaum: "campur" };
    let v = (k.kerusi + 1) * padanKaum(k.kaum, kaum);
    // Di kawasan sendiri, usaha pemain membina keahlian menambah kekuatan partinya
    if (lv === "kawasan" && id === S.parti) v *= clamp(S.ahli / Math.max(1, S.ahliAwal || S.ahli || 1), 0.6, 1.8);
    return { id, v };
  });
  const tot = raw.reduce((a, b) => a + b.v, 0) || 1;
  return raw.map((r) => ({ id: r.id, pct: (r.v / tot) * 100 })).sort((a, b) => b.pct - a.pct);
}
function ketuaPeringkat(lv) {
  if (lv === "pusat") return !!S.presiden;
  if (lv === "negeri") return ketuaNegeri();
  return !!(S.pj && S.pj.sayap === "induk" && S.pj.jaw === "ketua");
}
// Calon parti untuk jawatan Pengerusi gabungan tidak semestinya Ketua: ia dicalonkan oleh
// pimpinan Negeri (untuk peringkat Kawasan) atau pimpinan Pusat (untuk Negeri dan Pusat).
function pencalonGab(lv) { return lv === "kawasan" ? `pimpinan ${parti().id} Negeri ${S.kerusi.nnama}` : `pimpinan Pusat ${parti().id}`; }
function peluangCalonGab(lv) {
  const r = lvl("rangkaian") * 3, ada = (x) => (x ? 1 : 0);
  let p;
  if (lv === "kawasan") p = -15 + S.pengaruh * 0.6 + r + ada(ketuaPeringkat("kawasan")) * 45 + ada(S.pj || S.lantik.kawasan) * 10 + ada(S.pjNegeri || S.lantik.negeri) * 10 + ada(S.adun) * 10;
  else if (lv === "negeri") p = -30 + S.pengaruh * 0.5 + r + ada(ketuaNegeri()) * 50 + ada(S.pjNegeri || S.lantik.negeri) * 12 + ada(S.pjPusat || S.lantik.pusat) * 10 + ada(S.adun) * 8;
  else p = -45 + S.pengaruh * 0.45 + r + ada(S.presiden) * 70 + ada(S.pjPusat) * 15 + ada(S.lantik.pusat) * 8;
  return clamp(p, 2, 95);
}
function namaGab(lv) {
  const g = gab();
  return lv === "pusat" ? `Pengerusi ${g}` : lv === "negeri" ? `Pengerusi ${g} Negeri ${S.kerusi.nnama}` : `Pengerusi ${g} Kawasan ${S.kerusi.pnama}`;
}
function semakGabungan() {
  if (komponenGab().length < 2) { S.gabKerusi = {}; return; }
  S.gabKerusi ??= {};
  PERINGKAT_GAB.forEach((lv) => {
    const r = S.gabKerusi[lv], ketua = ketuaPeringkat(lv);
    if (r && r.penggal === S.pemilihan && r.gab === gab() && (r.ketua === ketua || r.pemain)) {
      // Komposisi sentiasa dikemas kini: parti yang ditendang/keluar hilang, parti yang masuk muncul
      r.kekuatan = kekuatanGab(lv);
      if (!r.pemain && !r.kekuatan.some((x) => x.id === r.parti)) r.parti = r.kekuatan[0].id;
      if (r.rundingan) { r.rundingan = false; r.parti = r.kekuatan[0].id; }
      return;
    }
    const k = kekuatanGab(lv), a = k[0];
    const dicalon = Math.random() * 100 < peluangCalonGab(lv);
    // Asalnya jawatan jatuh kepada calon parti terkuat; parti lain boleh merampasnya dengan sokongan majoriti
    const rec = { penggal: S.pemilihan, ketua, gab: gab(), kekuatan: k, parti: a.id, pemain: false, dicalon, cubaLobi: false };
    if (a.id === S.parti && dicalon) rec.pemain = true;
    if (rec.pemain) log(`🤝 ${pencalonGab(lv)} mencalonkan anda dan anda menjadi ${namaGab(lv)} (${parti().id} parti terkuat dalam ${gab()} di peringkat ini).`, "baik");
    else if (dicalon) log(`🤝 Anda calon ${parti().id} untuk ${namaGab(lv)}. Kumpul sokongan majoriti parti komponen untuk merebut jawatan itu (menu Politik → Gabungan).`, "penting");
    S.gabKerusi[lv] = rec;
  });
}
function lobiCalonGab(lv) {
  const r = S.gabKerusi[lv]; if (!r || r.dicalon || r.cubaLobi) return;
  if (!bayar(2000, "sendiri")) return render();
  r.cubaLobi = true; xp("rangkaian", 8);
  if (Math.random() * 100 < clamp(peluangCalonGab(lv) + 25, 5, 95)) {
    r.dicalon = true;
    if (r.parti === S.parti) {
      r.pemain = true; S.pengaruh = clamp(S.pengaruh + 3, 0, 100);
      log(`🤝 Hasil lobi, ${pencalonGab(lv)} menamakan anda sebagai ${namaGab(lv)}!`, "baik penting");
      modal("🤝 Pencalonan Gabungan", `<p>${esc(pencalonGab(lv))} bersetuju menamakan <b>anda</b> sebagai <b>${esc(namaGab(lv))}</b>.</p><p>Elaun tambahan ${RM(ELAUN_GABUNGAN[lv])} sebulan.</p>`);
    } else {
      log(`Anda kini calon ${parti().id} untuk ${namaGab(lv)}. Jawatan itu milik ${r.parti}; kumpul sokongan majoriti untuk merebutnya.`);
      toast(`Dicalonkan! Kumpul sokongan majoriti untuk merebut jawatan.`);
    }
  } else {
    S.pengaruh = clamp(S.pengaruh - 1, 0, 100);
    log(`❌ ${pencalonGab(lv)} memilih pemimpin lain sebagai calon ${namaGab(lv)}.`, "buruk");
    toast("Lobi tidak berjaya. Cuba lagi penggal depan.");
  }
  simpan(); render();
}
function pengerusiGab() { return PERINGKAT_GAB.filter((lv) => S.gabKerusi?.[lv]?.pemain); }
function elaunGabungan() { return pengerusiGab().reduce((a, lv) => a + ELAUN_GABUNGAN[lv], 0); }
function kadGabungan() {
  if (komponenGab().length < 2) return "";
  semakGabungan();
  const tajuk = { kawasan: `Kawasan ${S.kerusi.pnama}`, negeri: `Negeri ${S.kerusi.nnama}`, pusat: "Pusat" };
  let h = `<section class="kad"><h3>🤝 Gabungan ${esc(gab())}</h3><p class="kecil">Secara asal, Pengerusi gabungan ialah calon <b>parti terkuat</b>. Tetapi calon parti lain <b>boleh</b> menjadi Pengerusi dengan syarat mendapat <b>sokongan majoriti</b> (lebih 50% kekuatan) parti komponen dalam mesyuarat gabungan. Calon setiap parti <b>tidak semestinya Ketua</b>: untuk Kawasan ia dicalonkan pimpinan Negeri, untuk Negeri dan Pusat oleh pimpinan Pusat. Ketua, pemegang jawatan dan pengaruh tinggi lebih berpeluang.</p>`;
  PERINGKAT_GAB.forEach((lv) => {
    const r = S.gabKerusi[lv];
    h += `<div class="info-kerusi"><b>${tajuk[lv]}</b>`;
    h += r.kekuatan.map((x) => `<div class="dm-b"><span style="width:80px" class="kecil">${esc(x.id)}${x.id === S.parti ? " (anda)" : ""}</span>${bar(x.pct, x.id === S.parti ? "#12355b" : "#b9b2a5")}<span class="kecil">${x.pct.toFixed(0)}%</span></div>`).join("");
    h += `<p class="kecil">Pengerusi: <b>${r.pemain ? "ANDA" : "wakil " + esc(r.parti)}</b>${r.pemain ? ` · elaun ${RM(ELAUN_GABUNGAN[lv])}/bln` : ""}</p>`;
    if (!r.pemain) {
      h += `<p class="kecil">Calon ${esc(parti().id)}: <b>${r.dicalon ? "anda" : "pemimpin lain"}</b> (dicalonkan ${esc(pencalonGab(lv))}).</p>`;
      if (!r.dicalon && !r.cubaLobi) h += `<button onclick="lobiCalonGab('${lv}')">🙋 Lobi untuk dicalonkan (RM2,000) · peluang ~${Math.round(clamp(peluangCalonGab(lv) + 25, 5, 95))}%</button>`;
      else if (r.cubaLobi && !r.dicalon) h += `<p class="kecil">Lobi penggal ini sudah dibuat. Cuba lagi penggal depan.</p>`;
      if (r.dicalon) h += kadSokongan("gab_" + lv);
    }
    h += `</div>`;
  });
  h += `<p class="kecil">* Kekuatan ialah anggaran berdasarkan kerusi parlimen dan padanan kaum pengundi. Di kawasan sendiri, bilangan ahli parti anda turut dikira.</p></section>`;
  return h;
}

// ============================================================
// MESYUARAT AGUNG: setiap tahun, ahli boleh mengemukakan usul
// ============================================================
function namaAGM() {
  const u = templat()?.unit || "Kawasan";
  return `Mesyuarat Agung ${sayap("induk")?.nama || parti().id + " " + u}`;
}
function hantarUsul() {
  const pilih = [...document.querySelectorAll('input[name="usul"]:checked')].map((x) => +x.value);
  if (pilih.length < 1 || pilih.length > 2) return toast("Pilih 1 atau 2 usul.");
  S.usul = pilih; S.lobiUsul = 0;
  log(`📜 Usul dihantar ke ${namaAGM()}: ${pilih.map((i) => isi(USUL[i].t)).join("; ")}.`);
  simpan(); render();
}
function lobiUsul() {
  if (!bayar(1500, "sendiri")) return render();
  S.lobiUsul = (S.lobiUsul || 0) + 1; xp("pidato", 5); xp("rangkaian", 5);
  log(`🤝 Melobi perwakilan menyokong usul anda (lobi ${S.lobiUsul}).`);
  simpan(); render();
}
function peluangUsul(u) {
  return clamp(55 + S.pengaruh * 0.4 + lvl("pidato") * 3 + (S.lobiUsul || 0) * 6 - u.susah + (isKetua() ? 10 : 0), 5, 95);
}
function jalankanAGM() {
  let html = `<p>🏛️ <b>${esc(namaAGM())}</b> bersidang. Kehadiran anda menambah pengaruh.</p>`;
  S.pengaruh = clamp(S.pengaruh + 1, 0, 100);
  if (S.usul?.length) {
    S.usul.forEach((i) => {
      const u = USUL[i], pel = peluangUsul(u), t = isi(u.t);
      if (Math.random() * 100 < pel) {
        terapKesan(u.kesan);
        S.usulLulus = [{ t, w: S.minggu }, ...(S.usulLulus || [])].slice(0, 12);
        html += `<p>✅ Usul <b>"${esc(t)}"</b> <b>DILULUSKAN</b>. (peluang ${Math.round(pel)}%)<br><span class="kecil">Kesan: ${esc(teksKesan(u.kesan))}</span></p>`;
        if (S.pengaruh >= 50) { S.pengaruh = clamp(S.pengaruh + 1.5, 0, 100); html += `<p class="kecil">📤 Usul ini dibawa ke Muktamar / Perhimpunan Agung peringkat Pusat.</p>`; }
        log(`✅ Usul diluluskan: ${t}.`, "baik");
      } else {
        S.pengaruh = clamp(S.pengaruh - 1.5, 0, 100);
        html += `<p>❌ Usul <b>"${esc(t)}"</b> <b>ditolak</b> perwakilan. (peluang ${Math.round(pel)}%)</p>`;
        log(`❌ Usul ditolak: ${t}.`, "buruk");
      }
    });
  } else html += `<p>Anda tidak mengemukakan sebarang usul tahun ini.</p>`;
  S.usul = []; S.lobiUsul = 0; S.agm += 52;
  modal("🏛️ " + namaAGM(), html);
}
function kadAGM() {
  if (!adaParti() || !templat()) return "";
  const buka = S.minggu >= S.agm - 4;
  let h = `<section class="kad"><h3>🏛️ ${esc(namaAGM())} (setiap tahun)</h3><p class="kecil">Tarikh: <b>${tarikh(S.agm).teks}</b> (${S.agm - S.minggu} minggu). Usul boleh dihantar 4 minggu sebelum.${S.agm === S.pemilihan ? " Pemilihan parti diadakan serentak." : ""}</p>`;
  if (buka && !S.usul?.length) {
    h += `<p><b>Kemukakan usul</b> (pilih 1 atau 2):</p>`;
    h += USUL.map((u, i) => `<label class="janji"><input type="checkbox" name="usul" value="${i}"> ${esc(isi(u.t))} <span class="kecil">· peluang ~${Math.round(peluangUsul(u))}%<br>Jika lulus: ${esc(teksKesan(u.kesan))}</span></label>`).join("");
    h += `<button onclick="hantarUsul()">📜 Hantar usul</button> ${S.usulTiada === S.agm ? `<span class="kecil">✅ Anda memilih tiada usul tahun ini.</span>` : `<button class="kedua" onclick="S.usulTiada=S.agm;simpan();render()">Tiada usul tahun ini</button>`}`;
  } else if (buka) {
    h += `<p>📜 Usul anda:</p><ul class="kecil">${S.usul.map((i) => `<li>${esc(isi(USUL[i].t))} (peluang ~${Math.round(peluangUsul(USUL[i]))}%)</li>`).join("")}</ul>
      <button onclick="lobiUsul()">🤝 Lobi perwakilan sokong usul (RM1,500)</button>`;
  }
  if (S.usulLulus?.length) h += `<details><summary>Usul anda yang pernah diluluskan (${S.usulLulus.length})</summary><ul class="kecil">${S.usulLulus.map((u) => `<li>${esc(u.t)} (${tarikh(u.w).teks})</li>`).join("")}</ul></details>`;
  return h + `</section>`;
}

// ============================================================
// MESYUARAT BULANAN: bincang isu parti setiap bulan
// ============================================================
// Rekod Keputusan Mesyuarat: simpan 3 bulan (13 minggu) terakhir
function rekodMesy(nama, agenda, kep, hadir = true) {
  const t = tarikh();
  (S.rekodMesy ??= []).unshift({ w: S.minggu, b: `${BULAN[t.bulan - 1]} ${t.tahun}`, nama, agenda, kep: kep || "", hadir });
  S.rekodMesy = S.rekodMesy.filter((r) => r.w > S.minggu - 13).slice(0, 60);
}
function kadRekodMesy() {
  const R = (S.rekodMesy || []).filter((r) => r.w > S.minggu - 13);
  if (!R.length) return "";
  const kump = {}; R.forEach((r) => (kump[r.b] ??= []).push(r));
  return `<section class="kad"><h3>📜 Rekod Keputusan Mesyuarat</h3><p class="kecil">Keputusan 3 bulan terakhir. Mesyuarat yang tidak dihadiri ditanda ❌.</p>${Object.entries(kump).map(([b, L]) => `<details ${b === R[0].b ? "open" : ""}><summary><b>${esc(b)}</b> <span class="kecil">(${L.length} mesyuarat)</span></summary>${L.map((r) => `<div class="log-i ${r.hadir ? "" : "buruk"}">${r.hadir ? "✅" : "❌"} <b>${esc(r.nama)}</b><br><span class="kecil">${esc(r.agenda)} → ${r.hadir ? esc(r.kep) : "<i>tidak hadir</i>"}</span></div>`).join("")}</details>`).join("")}</section>`;
}
function kadMesyuaratSemua() {
  const cg = typeof kadCadGab === "function" && S.cadGab && !S.cadGab.hasil ? `<section class="kad"><h3>🤝 Cadangan Rundingan Gabungan</h3>${kadCadGab()}</section>` : "";
  const tunggu = (S.mesyuarat && adaParti() && !S.mesyuarat.siap ? 1 : 0) + (typeof mesy2Tertunggak === "function" ? mesy2Tertunggak().length : 0) + (cg ? 1 : 0);
  const kad = cg + kadMesyuarat() + (typeof kadMesyuaratLain === "function" ? kadMesyuaratLain() : "");
  const t = tarikh(), dpn = new Date(t.tahun, t.bulan, 1);
  const siap = !tunggu && adaParti() ? `<section class="kad"><p class="hijau">✅ Semua mesyuarat bulan ini telah selesai.</p><p class="kecil">Mesyuarat seterusnya: awal ${BULAN[dpn.getMonth()]} ${dpn.getFullYear()}.</p></section>` : "";
  return siap + kad + kadAGM() + kadRekodMesy();
}
function namaMesyuarat() {
  const ada = senaraiJawatan().length;
  return ada ? `Mesyuarat Bulanan ${sayap(S.pj?.sayap || "induk")?.nama || parti().id}` : `Mesyuarat Cawangan ${parti().id}`;
}
function mesyuaratBaru() {
  const t = tarikh();
  const lepas = S.mesyuarat?.a;
  let a; do { a = rint(0, AGENDA_PARTI.length - 1); } while (AGENDA_PARTI.length > 1 && a === lepas);
  S.mesyuarat = { kunci: `${t.tahun}-${t.bulan}`, a, siap: false };
}
function bulananParti() {
  if (!adaParti()) { S.mesyuarat = null; return; }
  if (S.mesyuarat && !S.mesyuarat.siap) {
    rekodMesy(namaMesyuarat(), agM(S.mesyuarat)?.t || "", "", false);
    S.pengaruh = clamp(S.pengaruh - 1, 0, 100);
    log(`📋 Anda tidak menghadiri ${namaMesyuarat()} bulan lepas (pengaruh −1).`, "buruk");
  }
  mesyuaratBaru();
  log(`📋 ${namaMesyuarat()} bulan ini: "${agM(S.mesyuarat).t}". Lihat menu Politik → Mesyuarat.`);
}
function pengerusiMesyuarat() { return isKetua(); }
function pilihAgenda(n) {
  const m = S.mesyuarat; if (!m || m.siap) return;
  const p = agM(m).p[n], k = p.kesan || {};
  if (k.tabung < 0 && adaTabungParti() && (S.tabung[unitTabung()] || 0) < -k.tabung) return toast(`${namaUnit(unitTabung())} tidak cukup.`);
  if (p.kos && !bayar(p.kos, "sendiri")) return render();
  const ganda = pengerusiMesyuarat() ? 1.5 : 1;
  terapKesan(k, ganda);
  S.pengaruh = clamp(S.pengaruh + 0.5, 0, 100); xp("rangkaian", 4);
  m.siap = true; m.keputusan = p.t; rekodMesy(namaMesyuarat(), agM(m).t, p.t);
  log(`📋 ${namaMesyuarat()}: "${agM(m).t}" → ${p.t}.`, "baik");
  simpan(); render();
}
function kadMesyuarat() {
  if (!adaParti()) return "";
  if (!S.mesyuarat) mesyuaratBaru();
  const m = S.mesyuarat, ag = agM(m);
  if (m.siap) return "";
  let h = `<section class="kad"><h3>📋 ${esc(namaMesyuarat())}</h3><p class="kecil">${pengerusiMesyuarat() ? "Anda <b>pengerusi mesyuarat</b>: keputusan anda memberi kesan 1.5 kali ganda." : "Anda hadir sebagai ahli mesyuarat dan boleh mencadangkan keputusan."} Tidak hadir: pengaruh −1.</p>
    <p><b>Agenda:</b> ${esc(ag.t)}</p>`;
  if (m.siap) h += `<p class="hijau">✅ Keputusan mesyuarat: ${esc(m.keputusan)}</p><p class="kecil">Mesyuarat seterusnya bulan depan.</p>`;
  else h += ag.p.map((p, n) => `<button class="pilihan" onclick="pilihAgenda(${n})">${esc(p.t)}${p.kos ? ` <span class="kecil">(${RM(p.kos)})</span>` : ""}<br><span class="kecil">${esc(teksKesan(p.kesan)) || "tiada kesan besar"}</span></button>`).join("");
  return h + `</section>`;
}

// ---------- Mingguan ----------
function mingguanParti(bulanBaru) {
  if (bulanBaru) bulananParti();
  if (adaParti() && templat()) {
    if (S.minggu === S.agm - 4) log(`🏛️ ${namaAGM()} dalam 4 minggu. Anda boleh mengemukakan usul dalam menu Politik → Mesyuarat.`, "penting");
    if (S.minggu >= S.agm) jalankanAGM();
  } else if (S.minggu >= S.agm) S.agm += 52;
  semakGabungan();
  semakMajlis();
  semakSenator();
  semakKabinet();
  semakBelanjawan();
  semakBelanjawanNegeri();
  semakGLC(tarikh().tahun !== tarikh(S.minggu - 1).tahun);
}

// ============================================================
// AHLI MAJLIS (Pihak Berkuasa Tempatan)
// Dilantik oleh Kerajaan Negeri (Wilayah: Kerajaan Persekutuan) setiap 2 tahun,
// daripada calon parti-parti kerajaan. Wakil rakyat tidak dilantik sebagai Ahli Majlis.
// ============================================================
const ELAUN_MAJLIS = GAJI_KERAJAAN.majlis;
const KATEGORI_PBT = ["Infrastruktur", "Alam Sekitar", "Pembangunan", "Pentadbiran"];
function namaMajlis() { return S.kerusi.nid.startsWith("kuala-lumpur") || S.kerusi.nid === "putrajaya" || S.kerusi.nid === "labuan" ? `Majlis / Dewan Bandaraya (${S.kerusi.pnama})` : `Majlis Daerah / Perbandaran ${S.kerusi.pnama}`; }
function ahliMajlis() { return !!S.majlis?.ahli; }
function layakMajlis() { return adaParti() && kerajaanNegeri() && !S.adun && !S.exco; }
function peluangMajlis() {
  const ada = (x) => (x ? 1 : 0);
  return clamp(-10 + S.pengaruh * 0.6 + lvl("rangkaian") * 3 + ada(S.pj) * 12 + ada(ketuaPeringkat("kawasan")) * 15 + ada(S.lantik?.kawasan) * 10 + ada(S.pjNegeri || S.lantik?.negeri) * 8 + S.jentera, 3, 90);
}
function lantikanMajlis() {
  const m = S.majlis, lama = m.ahli;
  m.ahli = false; m.cuba = false; m.penggal = S.minggu + 104;
  if (lama && m.dana) log(`🏛️ Baki peruntukan Ahli Majlis ${RM(m.dana)} hangus apabila penggal tamat.`);
  m.dana = 0;
  if (!layakMajlis()) { if (lama) log(`🏛️ Penggal anda sebagai Ahli ${namaMajlis()} tamat.`); return; }
  if (Math.random() * 100 < peluangMajlis() + (lama ? 15 : 0)) {
    m.ahli = true; m.dana = Math.round(PERUNTUKAN.majlis * gandaPeruntukan());
    log(`🏛️ Anda dilantik sebagai Ahli ${namaMajlis()} untuk penggal 2 tahun (elaun ${RM(ELAUN_MAJLIS)}/bln).`, "baik penting");
    modal("🏛️ Lantikan Ahli Majlis", `<p>Kerajaan ${esc(kerajaanNegeri() ? S.kerajaan.join(" + ") : "")} melantik anda sebagai <b>Ahli ${esc(namaMajlis())}</b> (2 tahun).</p>
      <ul class="kecil"><li>Elaun ${RM(ELAUN_MAJLIS)} sebulan</li><li>Peruntukan Ahli Majlis ${RM(PERUNTUKAN.majlis)} setahun (baki dibawa ke hadapan, hangus apabila penggal tamat)</li><li>Aduan berkaitan PBT (${KATEGORI_PBT.join(", ")}) lebih cepat dan mudah diselesaikan apabila dirujuk</li><li>Boleh membawa aduan PBT ke Mesyuarat Penuh Majlis tanpa had setiap minggu</li></ul>`);
  } else if (lama) log(`🏛️ Penggal anda sebagai Ahli Majlis tamat dan anda tidak dilantik semula.`, "buruk");
  else log(`🏛️ Senarai Ahli ${namaMajlis()} penggal baharu diumumkan. Anda tidak tersenarai.`);
}
function lobiMajlis() {
  const m = S.majlis; if (m.ahli || m.cuba || !layakMajlis()) return;
  if (!bayar(1500, "sendiri")) return render();
  m.cuba = true; xp("rangkaian", 8);
  if (Math.random() * 100 < clamp(peluangMajlis() + 25, 5, 95)) {
    m.ahli = true; m.dana = Math.round(PERUNTUKAN.majlis * gandaPeruntukan());
    log(`🏛️ Hasil lobi, anda dilantik mengisi kekosongan Ahli ${namaMajlis()}.`, "baik penting");
    modal("🏛️ Lantikan Ahli Majlis", `<p>Anda dilantik mengisi kekosongan <b>Ahli ${esc(namaMajlis())}</b> sehingga ${tarikh(m.penggal).teks}.</p><p class="kecil">Peruntukan Ahli Majlis ${RM(m.dana)} setahun.</p>`);
  } else { log("❌ Lobi untuk dilantik Ahli Majlis tidak berjaya.", "buruk"); toast("Lobi tidak berjaya. Cuba lagi penggal depan."); }
  simpan(); render();
}
function bawaMesyuaratMajlis(id) {
  const a = S.aduan.find((x) => x.id === id); if (!a || !ahliMajlis()) return;
  if (a.majlisW === S.minggu) { toast("Aduan ini sudah dibangkitkan dalam mesyuarat minggu ini. Bawa semula minggu depan."); return render(); }
  a.majlisW = S.minggu;
  xp("pentadbiran", 8);
  if (Math.random() * 100 < 55 + lvl("pentadbiran") * 4 + lvl("pidato") * 2) {
    a.selesai = true; S.aduan = S.aduan.filter((x) => x.id !== id);
    kesanKaum(a.dm, { melayu: 2, cina: 2, india: 2 }); S.pengaruh = clamp(S.pengaruh + 1, 0, 100);
    S.rujukan.unshift({ w: S.minggu, t: a.t, dm: a.dm, agensi: "Mesyuarat Penuh Majlis", hasil: "selesai", nota: "diluluskan dalam Mesyuarat Penuh Majlis atas usul anda" });
    log(`🏛️ Mesyuarat Penuh Majlis meluluskan tindakan untuk aduan "${a.t}" (${DM[a.dm].nama}).`, "baik");
    modal("🏛️ Mesyuarat Penuh Majlis", `<p>✅ Isu <b>"${esc(a.t)}"</b> yang anda bangkitkan <b>diluluskan</b> untuk tindakan Majlis tanpa kos kepada anda.</p>`);
  } else {
    a.had += 1;
    log(`🏛️ Isu "${a.t}" dibangkitkan dalam Mesyuarat Penuh Majlis tetapi ditangguhkan (tempoh tular dilanjutkan 1 minggu).`);
    modal("🏛️ Mesyuarat Penuh Majlis", `<p>🟡 Isu <b>"${esc(a.t)}"</b> dibincangkan tetapi <b>ditangguhkan</b> ke mesyuarat akan datang. Tempoh sebelum tular dilanjutkan 1 minggu.</p>`);
  }
  simpan(); render();
}
function semakMajlis() {
  S.majlis ??= { ahli: false, cuba: false, penggal: S.minggu + 1 };
  if (ahliMajlis() && !layakMajlis()) {
    S.majlis.ahli = false; S.majlis.dana = 0;
    log(S.adun ? "🏛️ Anda meletak jawatan Ahli Majlis kerana kini wakil rakyat." : "🏛️ Lantikan Ahli Majlis anda ditamatkan (parti anda tidak lagi dalam kerajaan).", "buruk");
  }
  if (S.minggu >= S.majlis.penggal) lantikanMajlis();
}
function kadMajlis() {
  S.majlis ??= { ahli: false, cuba: false, penggal: S.minggu + 1 };
  const m = S.majlis;
  let h = `<section class="kad"><h3>🏛️ Ahli Majlis (PBT)</h3><p class="kecil">Ahli ${esc(namaMajlis())} dilantik Kerajaan Negeri setiap 2 tahun daripada calon parti kerajaan. Wakil rakyat tidak dilantik. Penggal seterusnya: ${tarikh(m.penggal).teks}.</p>`;
  if (m.ahli) h += `<p>✅ Anda <b>Ahli ${esc(namaMajlis())}</b> · elaun ${RM(ELAUN_MAJLIS)}/bln</p><p>Peruntukan Ahli Majlis: <b>${RM(m.dana || 0)}</b> <span class="kecil">(${RM(PERUNTUKAN.majlis)} setahun; boleh guna untuk semua perbelanjaan)</span></p><ul class="kecil"><li>Rujukan aduan ${KATEGORI_PBT.join(", ")} lebih cepat (1 minggu) dan lebih berjaya</li><li>Bawa aduan PBT ke Mesyuarat Penuh Majlis tanpa had setiap minggu (butang pada kad aduan; aduan yang ditangguhkan boleh dibawa semula minggu depan)</li></ul>`;
  else if (!layakMajlis()) h += `<p class="kecil">Anda tidak layak buat masa ini: ${!adaParti() ? "tiada parti" : !kerajaanNegeri() ? "parti anda bukan kerajaan negeri" : "anda wakil rakyat / Exco"}.</p>`;
  else {
    h += `<p class="kecil">Peluang dilantik pada penggal depan: ~${Math.round(peluangMajlis())}% (naik dengan pengaruh, jawatan parti, Rangkaian dan jentera).</p>`;
    h += m.cuba ? `<p class="kecil">Lobi penggal ini sudah dibuat.</p>` : `<button onclick="lobiMajlis()">🙋 Lobi untuk dilantik sekarang (RM1,500) · ~${Math.round(clamp(peluangMajlis() + 25, 5, 95))}%</button>`;
  }
  return h + `</section>`;
}

// ============================================================
// SENATOR (Dewan Negara)
// Dua laluan: dipilih DUN negeri (2 kerusi setiap negeri) jika parti dalam kerajaan negeri,
// atau dilantik Yang di-Pertuan Agong atas nasihat Perdana Menteri jika parti dalam Kerajaan Persekutuan.
// Penggal 3 tahun, maksimum 2 penggal. Umur minimum 30. Tidak boleh serentak menjadi ADUN atau Ahli Parlimen.
// ============================================================
const ELAUN_SENATOR = GAJI_KERAJAAN.senator; // anggaran
function kerajaanPusatKita() {
  if (!adaParti()) return false;
  return kerajaanPusat().includes(gab());
}
function senator() { return !!S.senator?.aktif; }
function laluanSenator() {
  const l = [];
  if (S.kerusi.nid !== "kuala-lumpur" && S.kerusi.nid !== "putrajaya" && S.kerusi.nid !== "labuan" && adaParti() && kerajaanNegeri()) l.push("negeri");
  if (kerajaanPusatKita()) l.push("pusat");
  return l;
}
function sebabTakLayakSenator() {
  if (S.umur < 30) return "umur bawah 30 tahun";
  if (S.adun) return "anda wakil rakyat (tidak boleh serentak)";
  if ((S.senator?.penggal || 0) >= 2) return "sudah 2 penggal (had maksimum)";
  if (!laluanSenator().length) return "parti anda bukan kerajaan negeri atau Persekutuan";
  return "";
}
function peluangSenator(laluan) {
  const ada = (x) => (x ? 1 : 0);
  let p = -25 + S.pengaruh * 0.55 + lvl("rangkaian") * 3 + lvl("ekonomi") * 1.5;
  if (laluan === "negeri") p += ada(ketuaNegeri()) * 25 + ada(S.pjNegeri || S.lantik?.negeri) * 12 + ada(S.gabKerusi?.negeri?.pemain) * 10;
  else p += ada(S.presiden) * 30 + ada(S.pjPusat || S.lantik?.pusat) * 15 + ada(S.gabKerusi?.pusat?.pemain) * 10;
  p += ada(ahliMajlis()) * 5 + ada(S.rekodPRN?.some((r) => r.calon && !r.menang)) * 5; // calon yang kalah kerap "dihadiahkan" kerusi Senator
  return clamp(p, 2, 85);
}
function lantikSenator(laluan, sebab) {
  if (laluan === "pusat") setTimeout(() => { if (Math.random() < 0.35) tawaranKabinet("Senator lantikan Persekutuan"); }, 300);
  const s = S.senator;
  s.aktif = true; s.laluan = laluan; s.tamat = S.minggu + 156; s.penggal = (s.penggal || 0) + 1;
  S.pengaruh = clamp(S.pengaruh + 5, 0, 100);
  const cara = laluan === "negeri" ? `dipilih oleh DUN ${S.kerusi.nnama}` : "dilantik Yang di-Pertuan Agong atas nasihat Perdana Menteri";
  log(`🎩 Anda ${cara} sebagai SENATOR (penggal ${s.penggal}).`, "baik penting");
  modal("🎩 Senator Dewan Negara", `<p>${sebab ? esc(sebab) + " " : ""}Anda <b>${esc(cara)}</b> sebagai <b>Senator</b> untuk penggal 3 tahun (penggal ke-${s.penggal}, maksimum 2).</p>
    <ul class="kecil"><li>Elaun ${RM(ELAUN_SENATOR)} sebulan (anggaran)</li><li>Boleh berbahas di Dewan Negara sebulan sekali (menu Kerajaan)</li><li>Gelaran "Senator" menaikkan pengaruh dalam parti</li><li>Jika anda bertanding dan menang kerusi ADUN atau Parlimen, anda perlu melepaskan jawatan Senator</li></ul>`);
}
function semakSenator() {
  S.senator ??= { aktif: false, penggal: 0, semak: S.minggu + 13, cuba: false };
  const s = S.senator;
  if (s.aktif && S.adun) { s.aktif = false; log("🎩 Anda melepaskan jawatan Senator kerana kini wakil rakyat.", "penting"); }
  if (s.aktif && S.minggu >= s.tamat) { s.aktif = false; s.cuba = false; s.semak = S.minggu + 13; log(`🎩 Penggal anda sebagai Senator tamat (${s.penggal} penggal).`); }
  // Kekosongan kerusi Senator muncul dari semasa ke semasa
  if (!s.aktif && S.minggu >= s.semak) {
    s.semak = S.minggu + 26; s.cuba = false;
    if (sebabTakLayakSenator()) return;
    for (const l of laluanSenator()) {
      if (Math.random() * 100 < peluangSenator(l) * 0.6) { lantikSenator(l, "Terdapat kekosongan kerusi Dewan Negara."); return; }
    }
    log("🎩 Kekosongan kerusi Senator diisi oleh pemimpin lain.");
  }
}
function lobiSenator(l) {
  const s = S.senator; if (s.aktif || s.cuba || sebabTakLayakSenator()) return;
  if (!bayar(5000, "sendiri")) return render();
  s.cuba = true; xp("rangkaian", 12);
  if (Math.random() * 100 < clamp(peluangSenator(l) + 15, 3, 90)) lantikSenator(l, "Hasil lobi anda kepada pimpinan.");
  else { S.pengaruh = clamp(S.pengaruh - 1, 0, 100); log("❌ Lobi untuk kerusi Senator tidak berjaya.", "buruk"); toast("Lobi tidak berjaya. Cuba lagi pada kekosongan seterusnya."); }
  simpan(); render();
}
function bahasDewanNegara() {
  if (!senator()) return;
  if (sejukLagi("dewanNegara", 4)) return render();
  const bagus = Math.random() * 100 < 45 + lvl("pidato") * 5 + lvl("ekonomi") * 2 + (lvl("debat") - 1) * 3;
  xp("pidato", 12); xp("ekonomi", 6); xp("debat", 12);
  if (bagus) {
    S.pengaruh = clamp(S.pengaruh + 2, 0, 100); S.viral = clamp(S.viral + 5, -50, 50); kesanSemua(0.4);
    log("🎩 Ucapan anda di Dewan Negara mendapat liputan meluas.", "baik");
    toast("Ucapan anda tular secara positif!");
  } else { S.pengaruh = clamp(S.pengaruh + 0.5, 0, 100); log("🎩 Anda berbahas di Dewan Negara. Liputan media sederhana."); toast("Ucapan disampaikan."); }
  simpan(); render();
}
function kadSenator() {
  S.senator ??= { aktif: false, penggal: 0, semak: S.minggu + 13, cuba: false };
  const s = S.senator;
  let h = `<section class="kad"><h3>🎩 Senator (Dewan Negara)</h3><p class="kecil">Dua laluan: <b>dipilih DUN</b> (2 kerusi setiap negeri, perlu parti dalam kerajaan negeri) atau <b>dilantik Agong atas nasihat PM</b> (perlu parti dalam Kerajaan Persekutuan). Penggal 3 tahun, maksimum 2 penggal, umur minimum 30, tidak boleh serentak menjadi wakil rakyat.</p>`;
  if (s.aktif) {
    h += `<p>✅ Anda <b>Senator</b> (${s.laluan === "negeri" ? "dipilih DUN " + esc(S.kerusi.nnama) : "lantikan Persekutuan"}) · penggal ${s.penggal} · tamat ${tarikh(s.tamat).teks} · elaun ${RM(ELAUN_SENATOR)}/bln</p>
      <button onclick="bahasDewanNegara()">🎤 Berbahas di Dewan Negara</button> <span class="kecil">(sebulan sekali)</span>`;
  } else {
    const sebab = sebabTakLayakSenator();
    if (sebab) h += `<p class="kecil">Tidak layak buat masa ini: ${esc(sebab)}.</p>`;
    else {
      h += `<p class="kecil">Kekosongan seterusnya disemak sekitar ${tarikh(s.semak).teks}.</p>`;
      laluanSenator().forEach((l) => {
        const nm = l === "negeri" ? `Dipilih DUN ${S.kerusi.nnama}` : "Lantikan Persekutuan";
        h += `<p class="kecil">${nm}: peluang ~${Math.round(peluangSenator(l))}%</p>`;
        if (!s.cuba) h += `<button onclick="lobiSenator('${l}')">🙋 Lobi kerusi Senator: ${esc(nm)} (RM5,000) · ~${Math.round(clamp(peluangSenator(l) + 15, 3, 90))}%</button>`;
      });
      if (s.cuba) h += `<p class="kecil">Lobi sudah dibuat untuk kekosongan ini.</p>`;
    }
  }
  return h + `</section>`;
}
