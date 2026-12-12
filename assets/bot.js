// ============================================================
// PEMBANTU HARIAN — chatbot urusan harian (berjalan dalam pelayar,
// tanpa internet / AI luar). Faham arahan Bahasa Melayu ringkas.
// ============================================================
(function () {
  "use strict";
  var C = window.PEJABAT;
  var $ = function (s) { return document.querySelector(s); };
  var HARI = ["ahad", "isnin", "selasa", "rabu", "khamis", "jumaat", "sabtu"];
  var HARI_P = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
  var BULAN = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
  var STATUS = ["Diterima", "Dalam Tindakan", "Dirujuk Agensi", "Selesai", "Ditolak"];

  function muat(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function simpan(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function tambahHari(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  function labelTarikh(s) {
    if (!s) return "";
    if (s === ymd(tambahHari(0))) return "hari ini";
    if (s === ymd(tambahHari(1))) return "esok";
    var d = new Date(s + "T00:00");
    return HARI_P[d.getDay()] + ", " + d.getDate() + " " + BULAN[d.getMonth()];
  }
  function bil(n, x) { return n + " " + x; }

  // ---------- Staf ----------
  var STAF = C.staf || [];
  function cariStaf(n) {
    n = String(n || "").toLowerCase();
    return STAF.filter(function (s) { return s.nama.toLowerCase() === n; })[0];
  }
  function stafDalam(teks) {
    var l = " " + teks.toLowerCase() + " ";
    return STAF.filter(function (s) { return new RegExp("[\\s@]" + s.nama.toLowerCase() + "\\b").test(l); })[0];
  }
  function cadang(teks) {
    // Kata kunci yang muncul paling awal menang (biasanya kata nama utama tugasan);
    // jika sama kedudukan, kata kunci lebih panjang menang.
    var l = " " + teks.toLowerCase() + " ", terbaik = null, pos = 1e9, pjg = 0;
    STAF.forEach(function (s) {
      (s.kunci || []).forEach(function (k) {
        var i = l.indexOf(k);
        if (i >= 0 && (i < pos || (i === pos && k.length > pjg))) { pos = i; pjg = k.length; terbaik = s; }
      });
    });
    return terbaik;
  }
  // Imran (Ketua Setiausaha Sulit) ialah satu-satunya orang yang menerima arahan
  // dan mengagihkan kerja kepada staf lain.
  var KETUA = STAF.filter(function (s) { return /ketua setiausaha sulit/i.test(s.jawatan); })[0] || STAF[0] ||
    { nama: "Pembantu", jawatan: "Pembantu Harian" };
  function labelStaf(s) { return "<b>" + esc(s.nama) + "</b> <span class='muted'>(" + esc(s.jawatan) + ")</span>"; }

  // ---------- Pengurai tarikh & masa ----------
  function urai(teks) {
    var t = " " + teks + " ", tarikh = null, masa = null, m;
    // masa: "pukul 3 petang", "3.30 ptg", "3pm", "15:00"
    m = t.match(/\s(?:pukul|pkl|jam)?\s*(\d{1,2})(?:[.:](\d{2}))?\s*(pagi|pg|tengahari|tghari|petang|ptg|malam|mlm|am|pm)\b/i) ||
        t.match(/\s(?:pukul|pkl|jam)\s*(\d{1,2})(?:[.:](\d{2}))?()/i) ||
        t.match(/\s(\d{1,2})[:.](\d{2})()(?=\s)/);
    if (m) {
      var h = +m[1], mi = +(m[2] || 0), w = (m[3] || "").toLowerCase();
      if (/^(petang|ptg|pm)$/.test(w) && h < 12) h += 12;
      if (/^(malam|mlm)$/.test(w)) h = h === 12 ? 0 : (h < 12 ? h + 12 : h);
      if (/^(tengahari|tghari)$/.test(w) && h < 11) h += 12;
      if (/^(pagi|pg|am)$/.test(w) && h === 12) h = 0;
      if (h < 24 && mi < 60) { masa = String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0"); t = t.replace(m[0], " "); }
    }
    // tarikh
    if (/\b(hari ini|harini|hr ini)\b/i.test(t)) { tarikh = ymd(tambahHari(0)); t = t.replace(/\b(hari ini|harini|hr ini)\b/i, " "); }
    else if (/\blusa\b/i.test(t)) { tarikh = ymd(tambahHari(2)); t = t.replace(/\blusa\b/i, " "); }
    else if (/\b(esok|esk)\b/i.test(t)) { tarikh = ymd(tambahHari(1)); t = t.replace(/\b(esok|esk)\b/i, " "); }
    else if ((m = t.match(/\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/))) {
      var y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : new Date().getFullYear();
      var d = new Date(y, +m[2] - 1, +m[1]);
      if (!m[3] && d < tambahHari(0)) d.setFullYear(y + 1);
      tarikh = ymd(d); t = t.replace(m[0], " ");
    } else {
      for (var i = 0; i < 7; i++) {
        var re = new RegExp("\\b(hari\\s+)?" + HARI[i] + "(\\s+depan)?\\b", "i");
        if ((m = t.match(re))) {
          var beza = (i - new Date().getDay() + 7) % 7;
          if (m[2]) beza += beza === 0 ? 7 : 7;
          tarikh = ymd(tambahHari(beza)); t = t.replace(m[0], " "); break;
        }
      }
    }
    if (masa && !tarikh) {
      var kini = new Date(), hm = String(kini.getHours()).padStart(2, "0") + ":" + String(kini.getMinutes()).padStart(2, "0");
      tarikh = ymd(tambahHari(masa > hm ? 0 : 1));
    }
    var baki = t.replace(/\b(pada|pd|nanti)\b/gi, " ").replace(/\s+/g, " ").trim();
    return { tarikh: tarikh, masa: masa, baki: baki };
  }

  // ---------- Data ----------
  function tugas() { return muat("n28_tugas"); }
  function simpanTugas(v) { simpan("n28_tugas", v); }
  function tugasAktif() {
    return tugas().filter(function (x) { return !x.siap; }).sort(function (a, b) {
      var ka = (a.tarikh || "9999") + (a.masa || "99"), kb = (b.tarikh || "9999") + (b.masa || "99");
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
  }
  function barisTugas(x) {
    var i = tugasAktif().findIndex(function (y) { return y.id === x.id; });
    var lewat = x.tarikh && (x.tarikh + (x.masa || "23:59")) < (ymd(new Date()) + new Date().toTimeString().slice(0, 5));
    return "<li><b>" + (i + 1) + ".</b> " + esc(x.teks) +
      (x.tarikh ? ' <span class="tag' + (lewat ? " lewat" : "") + '">' + labelTarikh(x.tarikh) + (x.masa ? " " + x.masa : "") + (lewat ? " · lewat" : "") + "</span>" : "") +
      (x.oleh ? ' <span class="tag orang">' + esc(x.oleh) + "</span>" : "") +
      (x.ingat ? " 🔔" : "") + "</li>";
  }

  // ---------- Jawapan ----------
  var R = {};
  R.bantuan = function () {
    return "Beri sahaja arahan kepada saya, nanti saya agihkan kepada pegawai yang berkenaan. Contoh:<ul class='arahan'>" +
      "<li><code>sediakan kenyataan media isu banjir esok pukul 10 pagi</code></li>" +
      "<li><code>buat poster program gotong-royong</code> · <code>semak bajet majlis Jumaat</code></li>" +
      "<li><code>tukar 2 kepada Hana</code>: tukar pegawai yang dipertanggungjawabkan</li>" +
      "<li><code>ingatkan saya call En. Ali pukul 3 petang</code></li>" +
      "<li><code>minta Nurin draf kenyataan esok</code>: jika mahu pilih pegawai sendiri</li>" +
      "<li><code>tugas Hana</code> · <code>pasukan</code> · <code>staf</code> · <code>siapa urus poster?</code></li>" +
      "<li><code>tugas</code> · <code>siap 2</code> · <code>padam 3</code> · <code>tunda 1 esok</code></li>" +
      "<li><code>nota mesyuarat JKKK bincang longkang</code> · <code>senarai nota</code> · <code>cari longkang</code></li>" +
      "<li><code>hari ini</code> · <code>esok</code> · <code>minggu ini</code></li>" +
      "<li><code>aduan baru</code> · <code>aduan tertunggak</code> · <code>temujanji</code></li>" +
      "<li><code>N28-A-XXXXXX</code> — lihat butiran · <code>status N28-A-XXXXXX selesai</code></li>" +
      "<li><code>padam sembang</code></li></ul>";
  };
  R.tambah = function (teks, ingat, oleh) {
    var u = urai(teks);
    if (!u.baki) return "Apa tugasnya? Contoh: <code>tambah tugas hantar surat JKM esok</code>";
    if (ingat && !u.masa) return "Pukul berapa saya perlu ingatkan? Contoh: <code>ingatkan saya " + esc(u.baki) + " pukul 3 petang</code>";
    var all = tugas();
    var id = Date.now();
    all.push({ id: id, teks: u.baki, tarikh: u.tarikh, masa: u.masa, ingat: !!(ingat || u.masa), siap: false, oleh: oleh ? oleh.nama : null, dibuat: new Date().toISOString() });
    simpanTugas(all);
    var n = tugasAktif().findIndex(function (y) { return y.id === id; }) + 1;
    var bila = u.tarikh ? " untuk <b>" + labelTarikh(u.tarikh) + (u.masa ? " pukul " + u.masa : "") + "</b>" : "";
    var nota = (ingat || u.masa) ? (Notification && Notification.permission === "granted" ? " Saya akan ingatkan anda 🔔" :
      " Saya akan ingatkan anda jika halaman ini terbuka. <button class='btn kecil' data-act='notif'>Benarkan notifikasi</button>") : "";
    if (ingat) return "🔔 Baik, saya akan ingatkan anda: <b>" + esc(u.baki) + "</b>" + bila + "." + nota.replace(" Saya akan ingatkan anda 🔔", "").replace(" Saya akan ingatkan anda jika halaman ini terbuka.", " (Peringatan hanya muncul jika halaman ini terbuka.)");
    var tukar = "<div class='chips'><button data-act='pilih' data-id='" + id + "'>Tukar pegawai</button></div>";
    if (oleh === KETUA) return "Baik, yang ini saya uruskan sendiri: <b>" + esc(u.baki) + "</b>" + bila + "." + nota + tukar;
    return "Baik. Saya serahkan kepada " + labelStaf(oleh) + ": <b>" + esc(u.baki) + "</b>" + bila + "." + nota + tukar;
  };
  // Arahan kepada Imran: dia pilih pegawai berdasarkan bidang tugas.
  R.arahan = function (teks) {
    var u = urai(teks);
    return R.tambah(teks, false, cadang(u.baki || teks) || KETUA);
  };
  R.pilihStaf = function (id) {
    var x = tugas().filter(function (y) { return String(y.id) === String(id); })[0];
    if (!x) return "Tugasan itu sudah tiada.";
    return "<b>" + esc(x.teks) + "</b> mahu diserahkan kepada siapa?<div class='chips'>" + STAF.map(function (s) {
      return "<button data-act='serah' data-id='" + x.id + "' data-nama='" + s.nama + "' title='" + esc(s.jawatan) + "'>" + esc(s.nama) + "</button>";
    }).join("") + "</div>";
  };
  R.serahId = function (id, nama) {
    var all = tugas(), x = all.filter(function (y) { return String(y.id) === String(id); })[0], s = cariStaf(nama);
    if (!x || !s) return "Tugasan itu sudah tiada.";
    x.oleh = s.nama; simpanTugas(all);
    return "Baik, <b>" + esc(x.teks) + "</b> kini diserahkan kepada " + labelStaf(s) + ".";
  };
  R.senarai = function () {
    var a = tugasAktif();
    if (!a.length) return "Tiada tugasan tertunggak. 🎉 Taip <code>tambah tugas ...</code> untuk mula.";
    return "Anda ada " + bil(a.length, "tugasan") + ":<ol class='senarai'>" + a.map(function (x) { return barisTugas(x); }).join("") + "</ol>";
  };
  function ikutNombor(teks, fn) {
    var m = teks.match(/\d+/), a = tugasAktif();
    if (!m) return "Nombor tugasan yang mana? Taip <code>tugas</code> untuk lihat senarai.";
    var x = a[+m[0] - 1];
    if (!x) return "Tiada tugasan nombor " + m[0] + ". Taip <code>tugas</code> untuk lihat senarai.";
    var all = tugas(), idx = all.findIndex(function (y) { return y.id === x.id; });
    var r = fn(all[idx], all, idx); simpanTugas(all); return r;
  }
  R.siap = function (teks) { return ikutNombor(teks, function (x) { x.siap = true; x.siapPada = new Date().toISOString(); return "👍 Selesai: <s>" + esc(x.teks) + "</s>"; }); };
  R.padam = function (teks) { return ikutNombor(teks, function (x, all, i) { all.splice(i, 1); return "🗑️ Dipadam: " + esc(x.teks); }); };
  R.tunda = function (teks) {
    var u = urai(teks.replace(/^\S+\s+\d+/, ""));
    if (!u.tarikh) return "Tunda ke bila? Contoh: <code>tunda 1 esok</code> atau <code>tunda 2 isnin pukul 10 pagi</code>";
    return ikutNombor(teks, function (x) {
      x.tarikh = u.tarikh; if (u.masa) x.masa = u.masa; x.diingat = false;
      return "📅 Ditunda: <b>" + esc(x.teks) + "</b> ke " + labelTarikh(x.tarikh) + (x.masa ? " pukul " + x.masa : "") + ".";
    });
  };
  R.nota = function (teks) {
    if (!teks) return "Apa yang hendak dicatat? Contoh: <code>nota mesyuarat JKKK — bincang longkang tersumbat</code>";
    var all = muat("n28_nota"); all.push({ masa: new Date().toISOString(), teks: teks }); simpan("n28_nota", all);
    return "📝 Nota disimpan.";
  };
  R.senaraiNota = function (q) {
    var all = muat("n28_nota").slice().reverse();
    if (q) all = all.filter(function (n) { return n.teks.toLowerCase().indexOf(q.toLowerCase()) >= 0; });
    if (!all.length) return q ? "Tiada nota mengandungi “" + esc(q) + "”." : "Belum ada nota.";
    return (q ? "Nota berkaitan “" + esc(q) + "”:" : "Nota terkini:") + "<ul class='senarai'>" + all.slice(0, 10).map(function (n) {
      var d = new Date(n.masa); return "<li><span class='tag'>" + d.getDate() + " " + BULAN[d.getMonth()] + "</span> " + esc(n.teks) + "</li>";
    }).join("") + "</ul>";
  };
  R.cari = function (q) {
    if (!q) return "Cari apa? Contoh: <code>cari longkang</code>";
    var ql = q.toLowerCase(), has = function (s) { return String(s || "").toLowerCase().indexOf(ql) >= 0; };
    var t = tugas().filter(function (x) { return has(x.teks); });
    var a = muat("n28_aduan").filter(function (x) { return has(x.butiran) || has(x.lokasi) || has(x.nama) || has(x.kawasan); });
    var out = "Carian “" + esc(q) + "”: " + bil(t.length, "tugasan") + ", " + bil(a.length, "aduan") + ".";
    if (a.length) out += "<ul class='senarai'>" + a.slice(-8).reverse().map(barisAduan).join("") + "</ul>";
    return out + R.senaraiNota(q).replace(/^[^<]*/, "");
  };
  function barisAduan(x) {
    return "<li><a href='#' data-say='" + x.ruj + "'>" + x.ruj + "</a> · " + esc(x.jenis) + " · " + esc(x.lokasi) + ' <span class="status s-' + x.status.replace(/ /g, "-") + '">' + x.status + "</span></li>";
  }
  R.hari = function (offset, tajuk) {
    var tgl = ymd(tambahHari(offset));
    var t = tugasAktif().filter(function (x) { return x.tarikh === tgl || (offset === 0 && x.tarikh && x.tarikh < tgl); });
    var tj = muat("n28_tj").filter(function (x) { return x.tarikh === tgl && x.status !== "Ditolak"; }).sort(function (a, b) { return a.masa < b.masa ? -1 : 1; });
    var pr = C.program.filter(function (p) { return p.tarikh === tgl; });
    var baru = muat("n28_aduan").filter(function (x) { return x.status === "Diterima"; }).length;
    var jam = new Date().getHours(), salam = jam < 12 ? "Selamat pagi" : jam < 15 ? "Selamat tengahari" : jam < 19 ? "Selamat petang" : "Selamat malam";
    var s = (offset === 0 ? salam + ". " : "") + "Ringkasan <b>" + tajuk + "</b>" + (tajuk === labelTarikh(tgl) ? "" : " (" + labelTarikh(tgl) + ")") + ":";
    s += "<div class='blok'><b>📋 Tugasan (" + t.length + ")</b>" + (t.length ? "<ol class='senarai'>" + t.map(function (x) { return barisTugas(x); }).join("") + "</ol>" : "<p>Tiada.</p>") + "</div>";
    s += "<div class='blok'><b>🤝 Temujanji (" + tj.length + ")</b>" + (tj.length ? "<ul class='senarai'>" + tj.map(function (x) { return "<li>" + x.masa + " — " + esc(x.nama) + " · " + esc(x.tujuan) + "</li>"; }).join("") + "</ul>" : "<p>Tiada.</p>") + "</div>";
    if (pr.length) s += "<div class='blok'><b>📣 Program</b><ul class='senarai'>" + pr.map(function (p) { return "<li>" + esc(p.tajuk) + " @ " + esc(p.tempat) + "</li>"; }).join("") + "</ul></div>";
    if (offset === 0) s += "<div class='blok'><b>📥 Aduan baru belum disentuh:</b> " + baru + (baru ? " — <a href='#' data-say='aduan baru'>lihat</a>" : "") + "</div>";
    return s;
  };
  R.minggu = function () {
    var out = "Minggu ini:<ul class='senarai'>";
    for (var i = 0; i < 7; i++) {
      var tgl = ymd(tambahHari(i));
      var t = tugasAktif().filter(function (x) { return x.tarikh === tgl; }).length;
      var tj = muat("n28_tj").filter(function (x) { return x.tarikh === tgl && x.status !== "Ditolak"; }).length;
      var pr = C.program.filter(function (p) { return p.tarikh === tgl; }).length;
      out += "<li><b>" + labelTarikh(tgl) + "</b>: " + t + " tugasan, " + tj + " temujanji" + (pr ? ", " + pr + " program" : "") + "</li>";
    }
    var tanpa = tugasAktif().filter(function (x) { return !x.tarikh; }).length;
    return out + "</ul>" + (tanpa ? "<p>+ " + tanpa + " tugasan tanpa tarikh.</p>" : "");
  };
  R.aduan = function (jenis) {
    var all = muat("n28_aduan"), a;
    if (jenis === "baru") a = all.filter(function (x) { return x.status === "Diterima"; });
    else a = all.filter(function (x) { return x.status !== "Selesai" && x.status !== "Ditolak"; });
    if (!a.length) return jenis === "baru" ? "Tiada aduan baru. 👌" : "Tiada aduan tertunggak. 👌";
    a.sort(function (p, q) { return p.dibuat < q.dibuat ? -1 : 1; });
    var tua = Math.floor((Date.now() - new Date(a[0].dibuat)) / 864e5);
    var mira = cadang("aduan");
    return (jenis === "baru" ? "Aduan baru" : "Aduan tertunggak") + " (" + a.length + ")" + (mira ? " · pegawai: " + esc(mira.nama) : "") + (tua >= 3 ? " — yang paling lama sudah <b>" + tua + " hari</b>" : "") +
      ":<ul class='senarai'>" + a.slice(0, 15).map(barisAduan).join("") + "</ul>" + (a.length > 15 ? "<p>…dan " + (a.length - 15) + " lagi di Panel Staf.</p>" : "");
  };
  R.temujanji = function () {
    var kini = ymd(new Date());
    var a = muat("n28_tj").filter(function (x) { return x.tarikh >= kini && x.status !== "Ditolak" && x.status !== "Selesai"; })
      .sort(function (p, q) { return (p.tarikh + p.masa) < (q.tarikh + q.masa) ? -1 : 1; });
    if (!a.length) return "Tiada temujanji akan datang.";
    return "Temujanji akan datang:<ul class='senarai'>" + a.slice(0, 15).map(function (x) {
      return "<li><span class='tag'>" + labelTarikh(x.tarikh) + " " + x.masa + "</span> " + esc(x.nama) + " · " + esc(x.tujuan) + " · <a href='tel:" + esc(x.telefon) + "'>" + esc(x.telefon) + "</a></li>";
    }).join("") + "</ul>";
  };
  R.rujukan = function (ruj, statusBaru) {
    var key = ruj.indexOf("-T-") > 0 ? "n28_tj" : "n28_aduan", all = muat(key);
    var x = all.filter(function (y) { return y.ruj === ruj; })[0];
    if (!x) return "Rujukan " + esc(ruj) + " tidak dijumpai.";
    if (statusBaru) {
      var st = STATUS.filter(function (s) { return s.toLowerCase().indexOf(statusBaru) === 0 || s.toLowerCase().indexOf(statusBaru) >= 0; })[0];
      if (!st) return "Status tidak dikenali. Pilihan: " + STATUS.join(", ") + ".";
      x.status = st;
      if (x.sejarah) x.sejarah.push({ masa: new Date().toISOString(), status: st, nota: "Dikemas kini melalui Pembantu Harian" });
      simpan(key, all);
      return "✅ " + ruj + " kini <b>" + st + "</b>.";
    }
    var s = "<b>" + x.ruj + "</b> <span class='status s-" + x.status.replace(/ /g, "-") + "'>" + x.status + "</span><br>";
    if (key === "n28_tj") return s + labelTarikh(x.tarikh) + " " + x.masa + " · " + esc(x.nama) + " (" + esc(x.telefon) + ")<br>" + esc(x.tujuan);
    return s + esc(x.jenis) + " · " + esc(x.kawasan) + " · " + esc(x.lokasi) + "<br>" + esc(x.nama) + " (<a href='tel:" + esc(x.telefon) + "'>" + esc(x.telefon) + "</a>)<br><i>" + esc(x.butiran) + "</i>" +
      "<div class='chips'>" + ["Dalam Tindakan", "Dirujuk Agensi", "Selesai"].map(function (st) {
        return "<button data-say='status " + x.ruj + " " + st.toLowerCase() + "'>" + st + "</button>";
      }).join("") + "<button data-say='tambah tugas susulan " + x.ruj + " esok'>+ Tugas susulan</button></div>";
  };

  R.agihNombor = function (teks, s) {
    return ikutNombor(teks, function (x) { x.oleh = s.nama; return "Baik, <b>" + esc(x.teks) + "</b> kini diserahkan kepada " + labelStaf(s) + "."; });
  };
  R.tugasStaf = function (s) {
    var a = tugasAktif().filter(function (x) { return x.oleh === s.nama; });
    var siap = tugas().filter(function (x) { return x.siap && x.oleh === s.nama; }).length;
    var out = labelStaf(s) + "<br><span class='muted'>" + esc(s.tugas) + "</span><br>";
    out += a.length ? "Tugasan aktif (" + a.length + "):<ol class='senarai'>" + a.map(function (x) { return barisTugas(x); }).join("") + "</ol>" : "Tiada tugasan aktif.";
    return out + (siap ? "<p class='muted'>" + siap + " tugasan telah diselesaikan.</p>" : "") +
      "<div class='chips'><button data-say='minta " + s.nama + " '>+ Agih tugas kepada " + esc(s.nama) + "</button></div>";
  };
  R.organisasi = function () {
    var units = [];
    STAF.forEach(function (s) { if (units.indexOf(s.unit) < 0) units.push(s.unit); });
    return "<b>Pejabat Politik</b> (" + STAF.length + " orang). Klik nama untuk lihat tugasan:" + units.map(function (u) {
      var ahli = STAF.filter(function (s) { return s.unit === u; });
      return "<div class='blok'>" + ahli.map(function (s) {
        return "<div class='" + (s.ketua ? "ketua" : "sub") + "'><a href='#' data-say='tugas " + s.nama + "'>" + esc(s.nama) + "</a> — " + esc(s.jawatan) + "</div>";
      }).join("") + "</div>";
    }).join("");
  };
  R.pasukan = function () {
    var a = tugasAktif(), hari = ymd(new Date());
    var rows = STAF.map(function (s) {
      var t = a.filter(function (x) { return x.oleh === s.nama; });
      var lewat = t.filter(function (x) { return x.tarikh && x.tarikh < hari; }).length;
      return { s: s, n: t.length, lewat: lewat };
    }).filter(function (r) { return r.n; }).sort(function (p, q) { return q.n - p.n; });
    var tanpa = a.filter(function (x) { return !x.oleh; }).length;
    if (!rows.length && !tanpa) return "Tiada tugasan aktif dalam pasukan.";
    return "Beban tugas pasukan:<ul class='senarai'>" + rows.map(function (r) {
      return "<li><a href='#' data-say='tugas " + r.s.nama + "'>" + esc(r.s.nama) + "</a> — " + r.n + " aktif" + (r.lewat ? ' <span class="tag lewat">' + r.lewat + " lewat</span>" : "") + "</li>";
    }).join("") + "</ul>" + (tanpa ? "<p>+ " + tanpa + " peringatan peribadi anda.</p>" : "");
  };
  R.siapa = function (q) {
    var s = stafDalam(q);
    if (s) return labelStaf(s) + "<br>" + esc(s.unit) + " — " + esc(s.tugas);
    var c = cadang(q);
    if (!c) return "Saya tidak pasti siapa yang sesuai untuk “" + esc(q) + "”. Taip <code>staf</code> untuk lihat semua pegawai.";
    var ketua = STAF.filter(function (x) { return x.unit === c.unit && x.ketua; })[0];
    return "Untuk “" + esc(q) + "”, pegawai yang sesuai: " + labelStaf(c) + " — " + esc(c.tugas) +
      (ketua && ketua !== c ? "<br><span class='muted'>Ketua unit: " + esc(ketua.nama) + "</span>" : "") +
      "<div class='chips'><button data-say='minta " + c.nama + " " + esc(q) + "'>Agih kepada " + esc(c.nama) + "</button></div>";
  };

  // ---------- Penghala niat ----------
  function jawab(input) {
    var t = input.trim(), l = t.toLowerCase().replace(/\s+/g, " "), m;
    if ((m = t.match(/N28-[AT]-[A-Z0-9]{6}/i))) {
      var sm = l.match(/(?:status|tukar|jadikan|tanda)\s+n28-[at]-[a-z0-9]{6}\s+(?:ke\s+|kepada\s+)?(.+)/);
      return R.rujukan(m[0].toUpperCase(), sm ? sm[1].trim() : null);
    }
    if (/^(hai|hi|helo|hello|salam|assalamualaikum|selamat (pagi|petang|malam|tengahari))\b/.test(l)) return R.hari(0, "hari ini");
    if (/^(bantuan|help|tolong|menu|\?|apa (kau|awak|boleh) buat)/.test(l)) return R.bantuan();
    if (/^(padam|kosongkan) (sembang|chat)/.test(l)) { localStorage.removeItem("n28_chat"); $("#chat-log").innerHTML = ""; return "Sembang dikosongkan."; }
    // Agih tugas kepada staf: "minta Nurin draf kenyataan esok", "@Adam poster program"
    if ((m = t.match(/^(?:tugaskan|agihkan|agih|minta|suruh|arahkan|arah|serahkan|beri)\s+(\S+)\s*(?:untuk|utk|supaya|:)?\s*(.*)$/i)) && cariStaf(m[1]))
      return m[2] ? R.tambah(m[2], false, cariStaf(m[1])) : "Apa tugasan untuk " + labelStaf(cariStaf(m[1])) + "? Contoh: <code>minta " + cariStaf(m[1]).nama + " sediakan draf esok</code>";
    if ((m = t.match(/^@(\S+)\s+(.+)$/)) && cariStaf(m[1])) return R.tambah(m[2], false, cariStaf(m[1]));
    if ((m = l.match(/^(?:agih|agihkan|serah|tukar|pindah|alih)\s+(\d+)\s+(?:kepada|kpd|ke|pada)\s+(\S+)/)) && cariStaf(m[2])) return R.agihNombor(m[1], cariStaf(m[2]));
    if ((m = l.match(/^(?:tugas(?:an)?|kerja)\s+(\S+)$/)) && cariStaf(m[1])) return R.tugasStaf(cariStaf(m[1]));
    if (cariStaf(l)) return R.tugasStaf(cariStaf(l));
    if (/^(staf|organisasi|carta( organisasi)?|pejabat politik|senarai staf|ahli pasukan)$/.test(l)) return R.organisasi();
    if (/^(pasukan|beban( tugas)?|status pasukan|prestasi)$/.test(l)) return R.pasukan();
    if ((m = l.match(/^siapa\s+(?:yang\s+)?(?:urus|uruskan|jaga|buat|handle|boleh|bertanggungjawab)?\s*(?:atas|untuk|utk|tentang|pasal)?\s*(.+?)\??$/))) return R.siapa(m[1]);
    if ((m = l.match(/^(?:ingatkan|ingat|remind)(?:\s+(?:saya|aku|sy))?(?:\s+(?:untuk|utk|supaya))?\s+(.*)$/))) return R.tambah(t.slice(t.length - m[1].length), true);
    if ((m = l.match(/^(?:tambah|tmbh|add|buat|baru)\s+(?:tugas(?:an)?|task|kerja)\s*:?\s*(.*)$/)) || (m = l.match(/^(?:tugas|todo)\s*:\s*(.+)$/)))
      return R.arahan(t.slice(t.length - m[1].length));
    if (/^(siap|selesai|done|dah buat)\s*\d+/.test(l)) return R.siap(l);
    if (/^(padam|buang|delete|hapus)\s*(tugas(an)?\s*)?\d+/.test(l)) return R.padam(l);
    if (/^(tunda|anjak|alih|tangguh)\s*\d+/.test(l)) return R.tunda(t);
    if (/^(senarai |lihat )?(tugas(an)?|task|todo|kerja)( saya| aku)?$/.test(l)) return R.senarai();
    if (/^(senarai|lihat) nota$|^nota$/.test(l)) return R.senaraiNota();
    if ((m = l.match(/^(?:nota|catat|note)\s*:?\s*(.+)$/))) return R.nota(t.slice(t.length - m[1].length));
    if ((m = l.match(/^(?:cari|search)\s+(.+)$/))) return R.cari(t.slice(t.length - m[1].length));
    if (/^(apa )?(jadual |ringkasan |agenda )?(hari ini|harini)\??$|^(jadual|ringkasan|agenda)$/.test(l)) return R.hari(0, "hari ini");
    if (/^(apa )?(jadual |ringkasan |agenda )?esok\??$/.test(l)) return R.hari(1, "esok");
    if (/minggu (ini|ni)|seminggu/.test(l)) return R.minggu();
    if (/aduan.*(baru|masuk)|(baru|masuk).*aduan/.test(l)) return R.aduan("baru");
    if (/aduan/.test(l)) return R.aduan("tertunggak");
    if (/temujanji|appointment|jumpa/.test(l)) return R.temujanji();
    if (/^(terima kasih|tq|thanks|ok|okay|baik|noted)\b/.test(l)) return "Sama-sama. 👍";
    // Soalan yang tidak difahami
    if (/\?$/.test(t) || l.split(" ").length < 2)
      return "Maaf, saya kurang faham. Taip <code>bantuan</code> untuk contoh arahan.";
    // Selain itu, anggap sebagai arahan dan agihkan kepada pegawai yang sesuai
    return R.arahan(t);
  }

  // ---------- UI sembang ----------
  var log = $("#chat-log");
  function tulis(siapa, html, simpanLog) {
    var d = document.createElement("div");
    d.className = "msg " + siapa;
    d.innerHTML = (siapa === "bot" ? "<div class='dari'>" + esc(KETUA.nama) + " · " + esc(KETUA.jawatan) + "</div>" : "") + html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    if (simpanLog !== false) {
      var h = muat("n28_chat"); h.push({ s: siapa, h: html }); simpan("n28_chat", h.slice(-150));
    }
  }
  function hantar(teks) {
    if (!teks.trim()) return;
    tulis("saya", esc(teks));
    var r; try { r = jawab(teks); } catch (e) { r = "Ralat: " + esc(e.message); }
    setTimeout(function () { tulis("bot", r); }, 180);
  }
  $("#form-chat").addEventListener("submit", function (e) {
    e.preventDefault(); var i = $("#chat-input"); hantar(i.value); i.value = ""; i.focus();
  });
  document.getElementById("pembantu").addEventListener("click", function (e) {
    var el = e.target.closest("[data-say],[data-act]"); if (!el) return;
    e.preventDefault();
    if (el.dataset.act === "notif" && window.Notification) {
      Notification.requestPermission().then(function (p) { tulis("bot", p === "granted" ? "🔔 Notifikasi dibenarkan." : "Notifikasi tidak dibenarkan. Peringatan hanya muncul dalam sembang."); });
    } else if (el.dataset.act === "pilih") tulis("bot", R.pilihStaf(el.dataset.id));
    else if (el.dataset.act === "serah") { tulis("saya", "Serahkan kepada " + esc(el.dataset.nama)); tulis("bot", R.serahId(el.dataset.id, el.dataset.nama)); }
    else if (el.dataset.say) hantar(el.dataset.say);
  });

  // ---------- Peringatan ----------
  function semakPeringatan() {
    var kini = new Date(), now = ymd(kini) + " " + kini.toTimeString().slice(0, 5), all = tugas(), ubah = false;
    all.forEach(function (x) {
      if (!x.siap && x.ingat && !x.diingat && x.tarikh && x.masa && (x.tarikh + " " + x.masa) <= now) {
        x.diingat = true; ubah = true;
        tulis("bot", "🔔 <b>Peringatan:</b> " + esc(x.teks));
        if (window.Notification && Notification.permission === "granted") new Notification(KETUA.nama + " — peringatan", { body: x.teks });
      }
    });
    if (ubah) simpanTugas(all);
    var n = tugasAktif().length, b = $("#lencana-tugas");
    if (b) { b.textContent = n || ""; b.hidden = !n; }
  }
  setInterval(semakPeringatan, 30000);

  // ---------- Kawalan akses & mula ----------
  var dimulakan = false;
  function semakAkses() {
    var ok = !!sessionStorage.getItem("n28_staf");
    $("#pembantu-kunci").hidden = ok; $("#pembantu-ui").hidden = !ok;
    if (ok && !dimulakan && location.hash === "#pembantu") {
      dimulakan = true;
      var h = muat("n28_chat");
      h.forEach(function (m) { tulis(m.s, m.h, false); });
      tulis("bot", R.hari(0, "hari ini"));
      semakPeringatan();
      $("#chat-input").focus();
    }
  }
  window.addEventListener("hashchange", semakAkses);
  document.addEventListener("n28-staf", semakAkses);
  semakAkses(); semakPeringatan();
})();
