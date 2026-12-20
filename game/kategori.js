// ============================================================
// LAPAN KATEGORI INDUK NAVIGASI (seksyen U panduan induk)
// Utama · Watak · Politik · Pilihan Raya · Kawasan · Kerajaan · Ekonomi · Dunia
// Lapisan di atas tab sedia ada: TAB/SUBTAB lama kekal, jadi semua pautan
// dalaman (TAB='parti' dan sebagainya) masih berfungsi. Setiap kategori
// mengumpul beberapa halaman daripada satu atau lebih tab ke dalam satu
// baris subnav.
// ============================================================

// Destinasi: [tab, subtab | "*" (semua subtab tab itu) | null (tab tanpa subtab), label pautan]
const KATEGORI = [
  { id: "utama", ik: "🏠", n: "Utama", d: [["utama", null, "🏠 Ringkasan hari ini"], ["berita", "log", "📜 Log aktiviti"]] },
  { id: "watak", ik: "👤", n: "Watak", d: [["saya", "kemahiran", "📚 Kemahiran"], ["saya", "hidup", "🧑 Kehidupan"], ["saya", "kerjaya", "🧭 Kerjaya & Legasi"]] },
  { id: "politik", ik: "🏛️", n: "Politik", d: [["parti", "*", "🏛️ Parti"]] },
  { id: "pilihanraya", ik: "🗳️", n: "Pilihan Raya", d: [["prn", null, () => "🗳️ " + (typeof namaPR === "function" ? namaPR() : "Pilihan Raya")], ["kawasan", "peta", "🗺️ Peta Malaysia"], ["kawasan", "jelajah", "🔎 Jelajah Malaysia"]] },
  { id: "kawasan", ik: "🗺️", n: "Kawasan", d: [["kawasan", "saya", "🏠 Kawasan Saya"], ["isu", "isu", () => `📰 Isu Semasa (${(S?.isuL?.length || 0) + (S?.isu ? 1 : 0)})`], ["isu", "aduan", () => `📢 Aduan & Permohonan (${S?.aduan?.length || 0})`], ["kawasan", "projek", "🏗️ Projek"], ["kawasan", "masyarakat", "🏘️ Masyarakat"], ["kawasan", "peta", "🗺️ Peta Malaysia"], ["kawasan", "*", ""]] },
  { id: "kerajaan", ik: "🏢", n: "Kerajaan", d: [["kerajaan", "*", "🏢 Kerajaan"]] },
  { id: "ekonomi", ik: "💵", n: "Ekonomi", d: [["saya", "kewangan", "💵 Kewangan & Harta"]] },
  { id: "dunia", ik: "🌏", n: "Dunia", d: [["berita", "berita", "🗞️ Berita"], ["berita", "medsos", "📱 Media Sosial"], ["kerajaan", "antarabangsa", "🌏 Antarabangsa"]] },
];
// Kategori asal setiap tab: subtab yang tidak disenaraikan di mana-mana kategori jatuh ke sini
const KAT_ASAL = { utama: "utama", log: "utama", saya: "watak", parti: "politik", prn: "pilihanraya", kawasan: "kawasan", dm: "kawasan", isu: "kawasan", aduan: "kawasan", kerajaan: "kerajaan", berita: "dunia" };
let KAT = "utama";
const KAT_LEPAS = {};   // destinasi terakhir dibuka dalam setiap kategori
const _subBetul = {};   // pilihan subtab sebenar terakhir setiap tab (bukan pautan)

const katObj = (id) => KATEGORI.find((k) => k.id === id) || KATEGORI[0];
const labelDest = (x) => (typeof x[2] === "function" ? x[2]() : x[2]);
// Subtab yang disenaraikan secara khusus (bukan "*") untuk sesuatu tab, dalam mana-mana kategori
function subDisenarai(tab) { const s = new Set(); KATEGORI.forEach((k) => k.d.forEach((x) => { if (x[0] === tab && x[1] && x[1] !== "*") s.add(x[1]); })); return s; }
// Kategori yang memuatkan (tab, sub)
function katUntuk(tab, sub) {
  const tepat = KATEGORI.filter((k) => k.d.some((x) => x[0] === tab && (x[1] === null || x[1] === sub)));
  if (sub && tepat.length) return tepat.map((k) => k.id);
  const bintang = KATEGORI.filter((k) => k.d.some((x) => x[0] === tab && x[1] === "*"));
  if (!sub) { const ada = KATEGORI.filter((k) => k.d.some((x) => x[0] === tab)); return ada.length ? ada.map((k) => k.id) : [KAT_ASAL[tab] || "utama"]; }
  if (bintang.length && !subDisenarai(tab).has(sub)) return bintang.map((k) => k.id);
  return [KAT_ASAL[tab] || "utama"];
}
function tentukanKat() {
  const calon = katUntuk(TAB, SUBTAB[TAB]);
  if (calon.includes(KAT)) return KAT;
  return calon.includes(KAT_ASAL[TAB]) ? KAT_ASAL[TAB] : calon[0] || "utama";
}
function bukaKat(id) {
  const k = katObj(id);
  KAT = k.id;
  // Utama sentiasa membuka Ringkasan hari ini; kategori lain kembali ke halaman terakhir yang memang milik kategori itu
  const lepas = k.id !== "utama" && KAT_LEPAS[k.id] && katUntuk(KAT_LEPAS[k.id][0], KAT_LEPAS[k.id][1] || undefined).includes(k.id) ? KAT_LEPAS[k.id] : null;
  const [t, s] = lepas || [k.d[0][0], k.d[0][1]];
  TAB = t;
  if (s && s !== "*") SUBTAB[t] = s;
  render(); window.scrollTo(0, 0);
}
// Ke destinasi pautan "@tab:sub" (dipanggil daripada baris subnav)
function keDest(tab, sub) {
  TAB = tab;
  if (sub && sub !== "*") SUBTAB[tab] = sub;
}

// Baris subnav kategori bagi tab yang tiada subTab sendiri (Utama, Pilihan Raya)
function stripKat() {
  const k = katObj(KAT);
  if (k.d.length < 2) return "";
  const btn = k.d.filter((x) => x[1] !== "*" || x[0] !== TAB).map((x) => {
    const aktif = x[0] === TAB && (x[1] === null || x[1] === SUBTAB[TAB]);
    return `<button class="${aktif ? "aktif" : ""}" onclick="KAT='${k.id}';keDest('${x[0]}',${x[1] ? `'${x[1]}'` : "null"});render()">${esc(labelDest(x))}</button>`;
  });
  return `<nav class="subnav kat-strip" data-k="kat-${k.id}">${btn.join("")}</nav>`;
}

{
  // subTab peringkat tab: tapis ikut kategori aktif dan tambah pautan ke halaman tab lain dalam kategori yang sama
  const _st = subTab;
  subTab = function subTab__kategori(kunci, senarai) {
    if (kunci !== TAB || !S) return _st.call(this, kunci, senarai);
    const k = katObj(KAT), dest = k.d;
    if (!dest.some((x) => x[0] === kunci)) return _st.call(this, kunci, senarai);
    const disenarai = subDisenarai(kunci), L = [], dipakai = new Set();
    for (const x of dest) {
      if (x[0] === kunci) {
        if (x[1] === "*") senarai.forEach((e) => { if (!dipakai.has(e[0]) && !(disenarai.has(e[0]) && !katUntuk(kunci, e[0]).includes(k.id))) { L.push(e); dipakai.add(e[0]); } });
        else { const e = senarai.find((e) => e[0] === x[1]); if (e && !dipakai.has(e[0])) { L.push(e); dipakai.add(e[0]); } }
      } else L.push([`@${x[0]}:${x[1] || ""}`, labelDest(x), () => "", true]);
    }
    // Subtab baharu yang belum dipetakan: masuk ke kategori asal tab itu
    if (KAT_ASAL[kunci] === k.id) senarai.forEach((e) => { if (!dipakai.has(e[0]) && !disenarai.has(e[0]) && !dest.some((x) => x[0] === kunci && x[1] === "*")) { L.push(e); dipakai.add(e[0]); } });
    const sebenar = L.filter((e) => !String(e[0]).startsWith("@"));
    if (!sebenar.length) return _st.call(this, kunci, senarai);
    // Pastikan subtab terpilih berada dalam kategori ini (bukan pautan)
    const adaKandungan = (e) => e[3] || e[2]();
    if (!sebenar.some((e) => e[0] === SUBTAB[kunci])) SUBTAB[kunci] = (sebenar.find(adaKandungan) || sebenar[0])[0];
    let h = _st.call(this, kunci, L);
    if (L.length === 1) h = h.replace(/^<nav class="subnav"[\s\S]*?<\/nav>/, "");
    _subBetul[kunci] = SUBTAB[kunci];
    return h;
  };

  const _r = render;
  render = function render__kategori() {
    if (!S) return _r.apply(this, arguments);
    if (typeof ALIAS_TAB !== "undefined" && ALIAS_TAB[TAB]) { const [t, s] = ALIAS_TAB[TAB]; TAB = t; SUBTAB[t] = s; }
    // Pautan "@tab:sub" yang ditekan dalam subnav
    for (const t of Object.keys(SUBTAB)) {
      const v = SUBTAB[t];
      if (typeof v === "string" && v.startsWith("@")) {
        SUBTAB[t] = _subBetul[t];
        const [tab, sub] = v.slice(1).split(":");
        keDest(tab, sub || null);
      }
    }
    KAT = tentukanKat();
    const r = _r.apply(this, arguments);
    const main = document.querySelector("#app main");
    if (main && !main.querySelector(`nav.subnav[data-k="${TAB}"]`) && katObj(KAT).d.some((x) => x[0] === TAB && x[1] === null)) {
      const s = stripKat();
      if (s) { main.insertAdjacentHTML("afterbegin", s); const balik = main.querySelector(".btn-balik"); if (balik) main.prepend(balik); }
    }
    if (katObj(KAT).d.some((x) => x[0] === TAB)) KAT_LEPAS[KAT] = [TAB, SUBTAB[TAB] && katUntuk(TAB, SUBTAB[TAB]).includes(KAT) ? SUBTAB[TAB] : null];
    return r;
  };

  // Bar navigasi bawah: lapan kategori induk
  navBawah = function navBawah__kategori() {
    const pp = typeof perkaraPenting === "function" ? perkaraPenting() : [];
    const runding = typeof adaRundingSaya === "function" && S.nas && adaRundingSaya().length;
    const lencana = {
      utama: pp.length,
      politik: pp.filter((x) => x.go.includes("'parti'")).length,
      pilihanraya: S.calon && !S.manifesto && fasaPRN() === "kempen" ? "●" : 0,
      kawasan: (S.isuL?.length || 0) + (S.isu ? 1 : 0) + S.aduan.length,
      kerajaan: runding ? "●" : 0,
      dunia: (S.berita || []).filter((b) => b.pemain && !b.resp && S.minggu <= b.tamat).length,
    };
    return `<nav class="navb nav8" aria-label="Menu induk">${KATEGORI.map((k) => {
      const b = lencana[k.id];
      return `<button class="${KAT === k.id ? "aktif" : ""}" onclick="bukaKat('${k.id}')" aria-label="${k.n}"${KAT === k.id ? ' aria-current="page"' : ""}><span class="ik">${k.ik}</span><span class="lb">${k.n}</span>${b ? `<i class="lencana-n">${b}</i>` : ""}</button>`;
    }).join("")}</nav>`;
  };
}
