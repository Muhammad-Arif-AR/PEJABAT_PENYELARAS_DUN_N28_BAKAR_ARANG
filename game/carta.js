// ============================================================
// CARTA ORGANISASI (versi 2): carta parti berperingkat yang lebih
// tersusun (Pusat → Negeri → Bahagian → Cawangan penuh) dan carta
// organisasi GABUNGAN (Pusat → Negeri → Kawasan).
// Semua nama pemimpin selain pemain ialah watak rekaan.
// ============================================================
{
  const warnaP = (id) => PARTI.find((p) => p.id === id)?.warna || (S.partiBaru?.id === id ? S.partiBaru.warna : "#777");
  // Nama rekaan ikut kaum parti (untuk pemimpin parti lain dalam gabungan)
  const namaRekaan = (seed, kaum) => {
    const r = rawakB(benih(seed)), k = kaum === "campur" || !NAMA_DEPAN[kaum] ? pilihR(r, ["melayu", "melayu", "cina", "india", "lain"]) : kaum;
    const L = r() < 0.2 ? "P" : "L", N = NAMA_DEPAN[k];
    let nama = pilihR(r, N[L]);
    if (k === "melayu") nama += (L === "P" ? " binti " : " bin ") + pilihR(r, N.ayah);
    const g = L === "P" ? pilihR(r, ["Datuk", "Dr.", "Puan", "YB", ""]) : pilihR(r, ["Dato' Seri", "Datuk", "Dr.", "YB", "Tan Sri", ""]);
    return `${g ? g + " " : ""}${nama}`;
  };
  const kaumP = (id) => KEKUATAN_PARTI[id]?.kaum || PARTI.find((p) => p.id === id)?.kaum || "campur";
  const o = (k, saya, barisan, pp) => orangJawatan(k, saya, barisan, pp);
  const pp = (sid) => (/(muslimat|wanita|puteri|ameerah)/.test(sid) ? "P" : null);
  const lainSayap = () => (templat()?.sayap || []).filter((s) => s.id !== "induk");
  // jawatan lajnah / jabatan pemain di peringkat lv (jika ada)
  const lajnahSaya = (lv) => (typeof jl === "function" ? Object.values(jl().lajnah || {}).filter((x) => x.lv === lv) : []);
  const barisLajnah = (lv, n) => {
    if (typeof LAJNAH === "undefined") return [];
    const RS = lajnahSaya(lv), pilih = LAJNAH.slice(0, n);
    RS.forEach((r) => { if (!pilih.some((L) => L.id === r.l)) pilih.push(infoL(r.l)); });
    const B = [];
    pilih.forEach((L) => {
      const r = RS.find((x) => x.l === L.id);
      const kepala = L.jabatan ? "Pengarah" : "Pengerusi";
      const sayaKetua = r && r.l === L.id && r.jaw === "pengerusi";
      B.push([`${kepala} ${namaLajnah(L)}`, o(`lj_${lv}_${L.id}`, sayaKetua)]);
      if (r && r.l === L.id && r.jaw !== "pengerusi") B.push([namaJL(lv, r).replace(` ${parti().id} ${namaPeringkat(lv)}`, ""), o("x", true)]);
    });
    return B;
  };
  const ajk = (awalan, n, lv, sayaI) => Array.from({ length: n }, (_, i) => [awalan, o(`ajk_${lv}_${i}`, i === 0 && sayaI)]);

  // ---------- Carta parti ----------
  cartaOrganisasi = function cartaOrganisasi__carta() {
    const p = parti(), tp = templat(), induk = sayap("induk"), unit = tp?.unit || "Bahagian";
    const nP = (id) => PUSAT_INDUK[id].nama;
    const pI = (jaw) => S.pjPusat?.sayap === "induk" && S.pjPusat.jaw === jaw;
    const L = [];
    // PUSAT
    {
      const t = [];
      if (adaPAS()) t.push({ jenis: "penasihat", j: [["Mursyidul Am", o("mursyid", S.jl?.syura?.jaw === "mursyid")]] });
      const pres = o("presiden", S.presiden || pI("ketua"));
      if (!pres.saya && adaPAS()) pres.nama = "Tuan Guru Dr. " + pres.nama.replace(/^(Ustaz|Dr\.|Tuan Guru|Haji) /, "");
      t.push({ jenis: "puncak", j: [[nP("ketua"), pres]] });
      t.push({ jenis: "kanan", j: [[nP("timbalan"), o("tpresiden", pI("timbalan"))]] });
      t.push({ jenis: "kanan", tajuk: nP("naib"), j: [0, 1, 2].map((i) => [`${nP("naib")} ${i + 1}`, o("naib" + i, i === 0 && pI("naib"))]) });
      t.push({ jenis: "urus", tajuk: "Pentadbiran Pusat", j: LANTIKAN.pusat.filter((x) => x.id !== "ajk").map((x) => [isiNama(x.nama), o("lp_" + x.id, S.lantik.pusat === x.id, S.barisan?.pusat?.[x.id])]) });
      if (lainSayap().length) t.push({ jenis: "sayap", tajuk: "Ketua Sayap / Dewan", j: lainSayap().map((s) => [`Ketua ${asasDewan(s)} Pusat`, o("sp_" + s.id, S.pjPusat?.sayap === s.id && S.pjPusat.jaw === "ketua", null, pp(s.id))]) });
      t.push({ jenis: "lajnah", tajuk: `${kataLajnah()} & Jabatan Pusat`, j: barisLajnah("pusat", 6) });
      t.push({ jenis: "ajk", tajuk: adaPAS() ? "Ahli Jawatankuasa Kerja PAS Pusat" : "Ahli Majlis Tertinggi / AJK Pusat", j: ajk(nP("ajk"), 12, "pusat", pI("ajk") || S.lantik.pusat === "ajk") });
      L.push({ id: "pusat", ikon: "🇲🇾", nama: "Pusat", tajuk: `${p.nama} (${p.id}) · Pusat`, t });
    }
    // NEGERI
    {
      const t = [], lan = (id) => LANTIKAN.negeri.find((x) => x.id === id);
      t.push({ jenis: "puncak", j: [[isiNama(lan("ketua").nama), o("ln_ketua", S.lantik.negeri === "ketua", S.barisan?.negeri?.ketua)]] });
      t.push({ jenis: "kanan", j: [[isiNama(lan("timbalan").nama), o("ln_timbalan", S.lantik.negeri === "timbalan", S.barisan?.negeri?.timbalan)]] });
      t.push({ jenis: "urus", tajuk: "Pentadbiran Negeri", j: LANTIKAN.negeri.filter((x) => !["ketua", "timbalan", "ajk"].includes(x.id)).map((x) => [isiNama(x.nama), o("ln_" + x.id, S.lantik.negeri === x.id, S.barisan?.negeri?.[x.id])]) });
      if (lainSayap().length) t.push({ jenis: "sayap", tajuk: "Ketua Sayap / Dewan Negeri", j: lainSayap().map((s) => [`Ketua ${asasDewan(s)} Negeri`, o("sn_" + s.id, S.pjNegeri?.sayap === s.id && S.pjNegeri.jaw === "ketua", null, pp(s.id))]) });
      t.push({ jenis: "lajnah", tajuk: `${kataLajnah()} & Jabatan Negeri`, j: barisLajnah("negeri", 5) });
      t.push({ jenis: "ajk", tajuk: "AJK Lantikan Negeri", j: ajk("AJK Negeri", 12, "negeri", S.lantik.negeri === "ajk") });
      L.push({ id: "negeri", ikon: "🏛️", nama: "Negeri", tajuk: `${p.id} Negeri ${S.kerusi.nnama}`, t });
    }
    // BAHAGIAN / KAWASAN
    {
      const t = [], pk = (jid) => S.pj?.sayap === "induk" && S.pj.jaw === jid, nm = (jid) => JAWATAN_SAYAP.find((j) => j.id === jid).nama(induk || { ketua: "Ketua " + unit, nama: unit });
      t.push({ jenis: "puncak", j: [[nm("ketua"), o("ki_ketua", pk("ketua"))]] });
      t.push({ jenis: "kanan", j: [[nm("timbalan"), o("ki_timbalan", pk("timbalan"))], [nm("naib"), o("ki_naib", pk("naib"))]] });
      t.push({ jenis: "urus", tajuk: `Pentadbiran ${unit}`, j: LANTIKAN.kawasan.filter((x) => x.id !== "ajk").map((x) => [isiNama(x.nama), o("lk_" + x.id, S.lantik.kawasan === x.id, S.barisan?.kawasan?.[x.id])]) });
      const sy = lainSayap().map((s) => [s.ketua, o("sk_" + s.id, S.pj?.sayap === s.id && S.pj.jaw === "ketua", null, pp(s.id))]);
      if (adaPAS()) sy.push([`Ketua Urusan Ulamak ${unit}`, o("kuu", S.jl?.khas?.jaw === "kuUlamak")]);
      if (sy.length) t.push({ jenis: "sayap", tajuk: "Ketua Sayap / Dewan", j: sy });
      t.push({ jenis: "lajnah", tajuk: `${kataLajnah()} ${unit}`, j: barisLajnah("kawasan", 4) });
      t.push({ jenis: "ajk", tajuk: `AJK ${unit}`, j: ajk(`AJK ${unit}`, 12, "kawasan", pk("ajk") || S.lantik.kawasan === "ajk") });
      L.push({ id: "kawasan", ikon: "🏢", nama: unit, tajuk: `${p.id} ${unit} ${S.kerusi.pnama}`, t });
    }
    // CAWANGAN (penuh)
    {
      const caw = S.jl?.caw, cj = (id) => caw?.jaw === id, t = [], nc = namaCawangan();
      t.push({ jenis: "puncak", j: [["Ketua Cawangan", o("caw_ketua", cj("ketua"))]] });
      t.push({ jenis: "kanan", j: [["Timbalan Ketua Cawangan", o("caw_timbalan", false)], ["Naib Ketua Cawangan", o("caw_naib", cj("naib"))]] });
      t.push({ jenis: "urus", tajuk: "Pentadbiran Cawangan", j: [["Setiausaha Cawangan", o("caw_su", cj("su"))], ["Penolong Setiausaha", o("caw_psu", false)], ["Bendahari Cawangan", o("caw_bend", cj("bendahari"))], ["Ketua Penerangan", o("caw_pen", cj("penerangan"))], ["Ketua Kebajikan", o("caw_keb", cj("kebajikan"))], ["Ketua Unit Pengundi (UPU)", o("caw_upu", cj("unitPengundi"))]] });
      const sy = lainSayap().map((s) => [`Ketua ${asasDewan(s)} Cawangan`, o("cs_" + s.id, false, null, pp(s.id))]);
      if (sy.length) t.push({ jenis: "sayap", tajuk: "Ketua Sayap Cawangan", j: sy });
      t.push({ jenis: "lajnah", tajuk: "Penyelaras Cawangan", j: [["Penyelaras Program & Aktiviti", o("caw_prog", false)], ["Penyelaras Belia & Sukan", o("caw_belia", false)], ["Penyelaras Daftar Pemilih", o("caw_dp", false)]] });
      t.push({ jenis: "ajk", tajuk: "AJK Cawangan", j: ajk("AJK Cawangan", 8, "caw", cj("ajk")) });
      L.push({ id: "cawangan", ikon: "🏘️", nama: "Cawangan", tajuk: `${p.id} Cawangan ${nc}`, t });
    }
    return L;
  };

  // ---------- Carta gabungan ----------
  function cartaGabungan() {
    const g = gab(), kom = komponenGab();
    if (g === "BEBAS" || kom.length < 2) return null;
    const jg = typeof jwtGab === "function" ? jwtGab() : {};
    const CP = cartaOrganisasi(), puncakSendiri = (lv) => CP.find((x) => x.id === lv)?.t.find((t) => t.jenis === "puncak")?.j[0]?.[1];
    const unitP = (id) => (id === S.parti ? templat()?.unit : TEMPLAT[PARTI.find((p) => p.id === id)?.templat]?.unit) || "Bahagian";
    const L = [];
    for (const lv of ["pusat", "negeri", "kawasan"]) {
      const k = kekuatanGab(lv), rec = S.gabKerusi?.[lv];
      const tempat = lv === "pusat" ? "" : lv === "negeri" ? ` Negeri ${S.kerusi.nnama}` : ` Kawasan ${S.kerusi.pnama}`;
      const orang = (key, pid, saya) => saya ? { nama: `Anda (${namaPenuh()})`, saya: true, parti: S.parti } : { nama: namaRekaan(`${g}|${lv}|${key}|${S.pemilihan}|${S.kerusi.nid}|${lv === "kawasan" ? S.kerusi.pkod : ""}`, kaumP(pid)), parti: pid };
      const pmg = (id, n = 0) => (typeof pemegangJG === "function" ? pemegangJG(lv, id, n) : k[n % k.length].id);
      const sayaJ = (id) => jg[lv]?.jaw === id;
      const t = [];
      const kp = rec?.parti || k[0].id;
      // Ketua setiap parti komponen di peringkat ini
      const kep = k.map((x) => {
        const sendiri = x.id === S.parti;
        const sayaK = sendiri && (lv === "pusat" ? S.presiden : lv === "negeri" ? ketuaNegeri() : S.pj?.sayap === "induk" && S.pj.jaw === "ketua");
        const jaw = lv === "pusat" ? `Presiden ${x.id}` : lv === "negeri" ? `Ketua ${x.id} Negeri` : `Ketua ${x.id} ${unitP(x.id)}`;
        return [jaw, sendiri && !sayaK ? { ...(puncakSendiri(lv) || o("ketua", false)), parti: x.id } : orang("ketua_" + x.id, x.id, sayaK), `${x.pct.toFixed(0)}% kekuatan`];
      });
      const ketuaKp = kep.find((e) => e[1].parti === kp)?.[1];
      t.push({ jenis: "puncak", j: [[`Pengerusi ${g}${tempat}`, rec?.pemain ? orang("pengerusi", kp, true) : (ketuaKp && !ketuaKp.saya ? { ...ketuaKp, parti: kp } : orang("pengerusi", kp, false))]] });
      // Timbalan & Naib: diagih bergilir antara parti komponen (selain parti Pengerusi dahulu)
      const giliran = [...k.filter((x) => x.id !== kp), ...k.filter((x) => x.id === kp)].map((x) => x.id);
      // Timbalan 5, Naib 5 (semua peringkat); agihan ikut keputusan Pengerusi jika ada (S.agihGab)
      const AG = S.agihGab?.[lv] || {}, nT = 5, nN = 5;
      t.push({ jenis: "kanan", tajuk: "Timbalan Pengerusi", j: Array.from({ length: nT }, (_, i) => { const pid = AG["tp" + i] || giliran[i % giliran.length]; return ["Timbalan Pengerusi", orang("tp" + i, pid, i === 0 && sayaJ("timbalan"))]; }) });
      t.push({ jenis: "kanan", tajuk: "Naib Pengerusi", j: Array.from({ length: nN }, (_, i) => { const pid = AG["np" + i] || giliran[(i + 1) % giliran.length]; return ["Naib Pengerusi", orang("np" + i, pid, i === 0 && sayaJ("naib"))]; }) });
      const urus = ["su", "bendahari", "penerangan", "pengarahPR"].map((id) => { const J = infoJG(id); return [lv === "pusat" ? J.namaPusat || J.nama : J.nama, orang(id, pmg(id), sayaJ(id))]; });
      t.push({ jenis: "urus", tajuk: "Sekretariat", j: urus });
      t.push({ jenis: "sayap", tajuk: lv === "pusat" ? "Majlis Presiden (ketua parti komponen)" : `Ketua parti komponen${tempat}`, j: kep });
      // AJK 12 orang, diagih bergilir ikut parti komponen
      let sayaAjk = sayaJ("ajk");
      t.push({ jenis: "ajk", tajuk: lv === "pusat" ? "Ahli Majlis Tertinggi" : "AJK Gabungan", j: Array.from({ length: 12 }, (_, i) => { const x = k[i % k.length], saya = sayaAjk && x.id === S.parti; if (saya) sayaAjk = false; return [lv === "pusat" ? "Ahli Majlis Tertinggi" : "AJK", orang(`ajk${i % k.length}_${Math.floor(i / k.length)}`, x.id, saya)]; }) });
      L.push({ id: lv, ikon: lv === "pusat" ? "🇲🇾" : lv === "negeri" ? "🏛️" : "🏢", nama: lv === "pusat" ? "Pusat" : lv === "negeri" ? "Negeri" : "Kawasan", tajuk: `${g}${tempat || " · Pusat"} · ${kom.length} parti komponen`, t });
    }
    return L;
  }
  // ---------- Paparan ----------
  const inisial = (n) => n.replace(/^Anda \(|\)$/g, "").replace(/^(Tan Sri|Dato' Seri|Dato'|Datuk|Datin Paduka|Tuan Guru|Dr\.|YB|Tuan|Encik|Puan|Ustaz|Ustazah|Haji|Hajah)\s+/g, "").split(/\s+/).filter((w) => !/^(bin|binti|a\/l|a\/p|anak)$/i.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const kotak = ([jaw, x, nota], jenis) => {
    const w = x.parti ? warnaP(x.parti) : warnaP(S.parti);
    return `<div class="ck ck-${jenis}${x.saya ? " saya" : ""}" style="--w:${w}">
      <div class="ck-av">${x.saya ? "⭐" : esc(inisial(x.nama) || "?")}</div>
      <div class="ck-t"><div class="ck-j">${esc(jaw)}</div><div class="ck-n">${esc(x.nama)}</div>${x.parti ? `<span class="ck-p">${esc(x.parti)}</span>` : ""}${nota ? `<span class="ck-x">${esc(nota)}</span>` : ""}</div></div>`;
  };
  const lukis = (lv) => {
    let h = `<div class="carta2"><div class="c2-kepala">${lv.ikon} ${esc(lv.tajuk)}</div>`;
    lv.t.forEach((t, i) => {
      if (!t.j.length) return;
      if (i) h += `<div class="c2-garis"></div>`;
      h += `<div class="c2-aras c2-${t.jenis}">${t.tajuk ? `<div class="c2-tajuk">${esc(t.tajuk)}</div>` : ""}<div class="c2-baris">${t.j.map((x) => kotak(x, t.jenis)).join("")}</div></div>`;
    });
    return h + `</div>`;
  };
  const posisiSaya = (L) => L.flatMap((lv) => lv.t.flatMap((t) => t.j.filter((x) => x[1].saya).map((x) => `${x[0]} (${lv.nama})`)));

  kadCartaOrganisasi = function kadCartaOrganisasi__carta() {
    if (!adaParti()) return `<section class="kad"><p>Sertai parti untuk melihat carta organisasi.</p></section>`;
    const jenis = (SUBTAB._cJ ??= "parti");
    const CP = cartaOrganisasi(), CG = cartaGabungan();
    const L = jenis === "gab" && CG ? CG : CP;
    let lv = SUBTAB._cLv; if (!L.some((x) => x.id === lv)) lv = L[0].id;
    const pilih = L.find((x) => x.id === lv);
    const saya = posisiSaya(L);
    let h = `<section class="kad"><h3>🗂️ Carta Organisasi</h3>
      <div class="togol"><button class="${L === CP ? "aktif" : ""}" onclick="SUBTAB._cJ='parti';render()">🚩 Parti ${esc(parti().id)}</button><button class="${L === CG ? "aktif" : ""}" onclick="SUBTAB._cJ='gab';render()" ${CG ? "" : "disabled"}>🤝 Gabungan ${esc(gab())}</button></div>
      <div class="c2-peringkat">${L.map((x, i) => `${i ? `<span class="c2-panah">›</span>` : ""}<button class="chip ${x.id === lv ? "aktif" : ""}" onclick="SUBTAB._cLv='${x.id}';render()">${x.ikon} ${esc(x.nama)}</button>`).join("")}</div>
      <p class="kecil">${L === CG ? `Barisan pimpinan gabungan bagi penggal semasa. Jawatan diagih antara parti komponen ikut kekuatan.` : `Barisan pimpinan bagi penggal semasa (dikemas kini selepas setiap pemilihan parti; pemilihan seterusnya ${tarikh(S.pemilihan).teks}).`} Nama pemimpin lain ialah watak rekaan. ⭐ = jawatan anda.</p>
      ${saya.length ? `<p class="kecil">⭐ Jawatan anda dalam carta ini: <b>${saya.map(esc).join(" · ")}</b></p>` : ""}
      ${!CG && jenis === "gab" ? `<p class="kecil">Parti anda tiada dalam gabungan berbilang parti.</p>` : ""}
      ${lukis(pilih)}`;
    const lain = typeof elaunJawatanLain === "function" ? elaunJawatanLain() : [];
    if (lain.length && L === CP) h += `<h4>Jawatan lain anda</h4><ul class="kecil">${lain.map(([n]) => `<li>${esc(n)}</li>`).join("")}</ul>`;
    return h + `</section>`;
  };
  // Pautan dari tab Gabungan
  if (typeof kadGabDinamik === "function") {
    const _kg = kadGabDinamik;
    kadGabDinamik = function kadGabDinamik__carta() {
      const h = _kg.apply(this, arguments);
      if (komponenGab().length < 2) return h;
      return h + `<section class="kad"><div class="baris"><button class="kedua" onclick="SUBTAB._cJ='gab';SUBTAB._cLv='pusat';TAB='parti';SUBTAB.parti='jawatan';render();setTimeout(()=>document.querySelector('.carta2')?.scrollIntoView({behavior:'smooth'}),50)">🗂️ Lihat carta organisasi ${esc(gab())}</button></div></section>`;
    };
  }
}
