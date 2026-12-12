(function () {
  "use strict";
  var C = window.PEJABAT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
  var BULAN = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
  var STATUS = ["Diterima", "Dalam Tindakan", "Dirujuk Agensi", "Selesai", "Ditolak"];

  // ---------- Storan (localStorage) ----------
  // PROTOTAIP: data hanya disimpan dalam pelayar ini. Untuk kegunaan sebenar,
  // gantikan fungsi muat/simpan ini dengan panggilan ke pelayan (API).
  function muat(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function simpan(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rujukan(prefix) {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    var r = new Uint32Array(6); crypto.getRandomValues(r);
    for (var i = 0; i < 6; i++) s += a[r[i] % a.length];
    return "N28-" + prefix + "-" + s;
  }
  function fmtMasa(iso) {
    var d = new Date(iso);
    return d.getDate() + " " + BULAN[d.getMonth()] + " " + d.getFullYear() + ", " +
      String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function kelasStatus(s) { return "status s-" + s.replace(/ /g, "-"); }
  function tarikhTempatan(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // ---------- Isi maklumat config ----------
  $$("[data-cfg]").forEach(function (el) { el.textContent = C[el.dataset.cfg] || ""; });
  $("#tahun").textContent = new Date().getFullYear();
  var waUrl = "https://wa.me/" + C.whatsapp;
  $("#btn-wa").href = waUrl; $("#wa-float").href = waUrl;
  $("#pilih-kawasan").innerHTML = C.kawasan.map(function (k) { return "<option>" + esc(k) + "</option>"; }).join("");

  // ---------- Status buka / tutup ----------
  function statusBuka() {
    var n = new Date(), w = C.waktu[n.getDay()], el = $("#status-buka");
    var hm = String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
    var buka = w && hm >= w[0] && hm < w[1];
    el.className = "pill " + (buka ? "buka" : "tutup");
    el.textContent = buka ? "● Kaunter fizikal dibuka" : "● Kaunter fizikal ditutup — borang online 24 jam";
  }
  statusBuka(); setInterval(statusBuka, 60000);
  var hariIni = new Date().getDay();
  $("#jadual-waktu").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
    var w = C.waktu[d];
    return "<tr" + (d === hariIni ? ' class="hari-ini"' : "") + "><td>" + HARI[d] + "</td><td>" +
      (w ? w[0] + " – " + w[1] : "Tutup") + "</td></tr>";
  }).join("");

  // ---------- Navigasi ----------
  function tukar() {
    var id = (location.hash || "#lobi").slice(1);
    if (!document.getElementById(id)) id = "lobi";
    $$(".page").forEach(function (p) { p.classList.toggle("aktif", p.id === id); });
    $$(".tabs a").forEach(function (a) { a.classList.toggle("aktif", a.getAttribute("href") === "#" + id); });
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", tukar); tukar();
  $$("[data-jenis]").forEach(function (a) {
    a.addEventListener("click", function () { $("#form-aduan [name=jenis]").value = a.dataset.jenis; });
  });

  // ---------- Aduan ----------
  $("#form-aduan").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(e.target), now = new Date().toISOString();
    var rec = {
      ruj: rujukan("A"), jenis: f.get("jenis"), kawasan: f.get("kawasan"), nama: f.get("nama").trim(),
      telefon: f.get("telefon").trim(), lokasi: f.get("lokasi").trim(), butiran: f.get("butiran").trim(),
      status: "Diterima", dibuat: now, sejarah: [{ masa: now, status: "Diterima", nota: "Aduan diterima secara online" }]
    };
    var all = muat("n28_aduan"); all.push(rec); simpan("n28_aduan", all);
    e.target.reset();
    $("#hasil-aduan").innerHTML = '<div class="card resit"><p>Terima kasih, <b>' + esc(rec.nama) +
      '</b>. Urusan anda telah diterima.</p><p>Nombor rujukan:</p><p class="ruj">' + rec.ruj +
      '</p><p class="muted">Simpan nombor ini untuk semakan status. Pegawai kami akan menghubungi anda.</p></div>';
    $("#hasil-aduan").scrollIntoView({ behavior: "smooth" });
  });

  // ---------- Semak status ----------
  $("#form-semak").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = new FormData(e.target).get("ruj").trim().toUpperCase();
    var a = muat("n28_aduan").filter(function (x) { return x.ruj === q; })[0];
    var t = muat("n28_tj").filter(function (x) { return x.ruj === q; })[0];
    var out = $("#hasil-semak");
    if (a) {
      out.innerHTML = '<div class="card"><p><span class="' + kelasStatus(a.status) + '">' + esc(a.status) + "</span></p>" +
        "<p><b>" + esc(a.jenis) + "</b> — " + esc(a.lokasi) + "</p><p class='muted'>" + esc(a.butiran) + "</p>" +
        '<ul class="timeline">' + a.sejarah.slice().reverse().map(function (h) {
          return "<li><b>" + esc(h.status) + "</b> · " + fmtMasa(h.masa) + (h.nota ? "<br><span class='muted'>" + esc(h.nota) + "</span>" : "") + "</li>";
        }).join("") + "</ul></div>";
    } else if (t) {
      out.innerHTML = '<div class="card"><p><span class="' + kelasStatus(t.status) + '">' + esc(t.status) + "</span></p>" +
        "<p><b>Temujanji</b> — " + esc(t.tarikh) + ", " + esc(t.masa) + "</p><p class='muted'>" + esc(t.tujuan) + "</p></div>";
    } else {
      out.innerHTML = '<div class="card amaran">Nombor rujukan tidak dijumpai. Sila semak semula atau hubungi pejabat.</div>';
    }
  });

  // ---------- Temujanji ----------
  var tjTarikh = $("#tj-tarikh"), tjMasa = $("#tj-masa");
  var esok = new Date(); esok.setDate(esok.getDate() + 1);
  tjTarikh.min = tarikhTempatan(esok);
  function isiSlot() {
    var v = tjTarikh.value;
    if (!v) { tjMasa.innerHTML = "<option value=''>Pilih tarikh dahulu</option>"; return; }
    var d = new Date(v + "T00:00"), w = C.waktu[d.getDay()];
    if (!w) { tjMasa.innerHTML = "<option value=''>Pejabat tutup pada hari ini</option>"; return; }
    var ambil = muat("n28_tj").filter(function (x) { return x.tarikh === v && x.status !== "Ditolak"; }).map(function (x) { return x.masa; });
    var slot = C.slotTemujanji.filter(function (s) { return s >= w[0] && s < w[1]; });
    var kosong = slot.filter(function (s) { return ambil.indexOf(s) < 0; });
    tjMasa.innerHTML = kosong.length
      ? kosong.map(function (s) { return "<option>" + s + "</option>"; }).join("")
      : "<option value=''>Slot penuh — pilih tarikh lain</option>";
  }
  tjTarikh.addEventListener("change", isiSlot); isiSlot();
  $("#form-temujanji").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(e.target);
    var rec = {
      ruj: rujukan("T"), nama: f.get("nama").trim(), telefon: f.get("telefon").trim(),
      tarikh: f.get("tarikh"), masa: f.get("masa"), tujuan: f.get("tujuan").trim(),
      status: "Diterima", dibuat: new Date().toISOString()
    };
    var all = muat("n28_tj"); all.push(rec); simpan("n28_tj", all);
    e.target.reset(); isiSlot();
    $("#hasil-temujanji").innerHTML = '<div class="card resit"><p>Temujanji ditempah untuk <b>' + esc(rec.tarikh) + ", " + esc(rec.masa) +
      '</b>.</p><p>Nombor rujukan:</p><p class="ruj">' + rec.ruj + '</p><p class="muted">Sila hadir 10 minit awal dan bawa kad pengenalan.</p></div>';
  });

  // ---------- Program & agensi ----------
  var hariIniStr = tarikhTempatan(new Date());
  var prog = C.program.slice().sort(function (a, b) { return a.tarikh < b.tarikh ? -1 : 1; });
  $("#senarai-program").innerHTML = prog.map(function (p) {
    var d = new Date(p.tarikh + "T00:00"), lepas = p.tarikh < hariIniStr;
    return '<div class="item"' + (lepas ? ' style="opacity:.55"' : "") + '><div class="tarikh">' + d.getDate() +
      "<small>" + BULAN[d.getMonth()] + " " + d.getFullYear() + "</small></div><div><b>" + esc(p.tajuk) +
      "</b><p>" + esc(p.tempat) + (lepas ? " · telah berlangsung" : "") + "</p></div></div>";
  }).join("") || '<p class="muted">Tiada program buat masa ini.</p>';
  $("#senarai-agensi").innerHTML = C.agensi.map(function (a) {
    return '<div class="item"><div><b>' + esc(a.nama) + "</b><p>" + esc(a.untuk) + "</p></div></div>";
  }).join("");

  // ---------- Panel staf ----------
  var tapis = $("#tapis-status");
  tapis.innerHTML += STATUS.map(function (s) { return "<option>" + s + "</option>"; }).join("");
  function masukStaf(ok) {
    $("#form-login").hidden = ok; $("#panel").hidden = !ok;
    if (ok) { sessionStorage.setItem("n28_staf", "1"); lukisPanel(); } else sessionStorage.removeItem("n28_staf");
    document.dispatchEvent(new Event("n28-staf"));
  }
  $("#form-login").addEventListener("submit", function (e) {
    e.preventDefault();
    if (new FormData(e.target).get("kl") === C.kataLaluanStaf) { e.target.reset(); masukStaf(true); }
    else alert("Kata laluan salah.");
  });
  $("#keluar").addEventListener("click", function () { masukStaf(false); });
  tapis.addEventListener("change", lukisPanel);

  function pilihStatus(jenis, ruj, semasa) {
    return '<select data-jenis="' + jenis + '" data-ruj="' + ruj + '">' + STATUS.map(function (s) {
      return "<option" + (s === semasa ? " selected" : "") + ">" + s + "</option>";
    }).join("") + "</select>";
  }
  function lukisPanel() {
    var aduan = muat("n28_aduan"), tj = muat("n28_tj"), f = tapis.value;
    var kira = function (s) { return aduan.filter(function (x) { return x.status === s; }).length; };
    $("#stats").innerHTML = [["Jumlah aduan", aduan.length], ["Baru", kira("Diterima")], ["Dalam tindakan", kira("Dalam Tindakan") + kira("Dirujuk Agensi")],
      ["Selesai", kira("Selesai")], ["Temujanji", tj.length]].map(function (s) {
      return '<div class="stat"><b>' + s[1] + "</b><span>" + s[0] + "</span></div>";
    }).join("");
    var a = aduan.filter(function (x) { return !f || x.status === f; }).reverse();
    $("#jadual-aduan").innerHTML = a.length ? "<tr><th>Rujukan</th><th>Tarikh</th><th>Jenis</th><th>Pengadu</th><th>Kawasan / Lokasi</th><th>Butiran</th><th>Status</th></tr>" +
      a.map(function (x) {
        return "<tr><td><b>" + x.ruj + "</b></td><td>" + fmtMasa(x.dibuat) + "</td><td>" + esc(x.jenis) + "</td><td>" + esc(x.nama) +
          "<br><a href='tel:" + esc(x.telefon) + "'>" + esc(x.telefon) + "</a></td><td>" + esc(x.kawasan) + "<br>" + esc(x.lokasi) +
          "</td><td>" + esc(x.butiran) + "</td><td>" + pilihStatus("aduan", x.ruj, x.status) + "</td></tr>";
      }).join("") : '<tr><td class="kosong">Tiada rekod.</td></tr>';
    var t = tj.filter(function (x) { return !f || x.status === f; }).sort(function (p, q) { return (p.tarikh + p.masa) < (q.tarikh + q.masa) ? -1 : 1; });
    $("#jadual-tj").innerHTML = t.length ? "<tr><th>Rujukan</th><th>Tarikh &amp; masa</th><th>Nama</th><th>Tujuan</th><th>Status</th></tr>" +
      t.map(function (x) {
        return "<tr><td><b>" + x.ruj + "</b></td><td>" + esc(x.tarikh) + " " + esc(x.masa) + "</td><td>" + esc(x.nama) +
          "<br><a href='tel:" + esc(x.telefon) + "'>" + esc(x.telefon) + "</a></td><td>" + esc(x.tujuan) + "</td><td>" + pilihStatus("tj", x.ruj, x.status) + "</td></tr>";
      }).join("") : '<tr><td class="kosong">Tiada rekod.</td></tr>';
  }
  $("#panel").addEventListener("change", function (e) {
    var s = e.target; if (!s.dataset || !s.dataset.ruj) return;
    var key = s.dataset.jenis === "aduan" ? "n28_aduan" : "n28_tj", all = muat(key);
    all.forEach(function (x) {
      if (x.ruj !== s.dataset.ruj) return;
      x.status = s.value;
      if (x.sejarah) {
        var nota = prompt("Nota untuk pengadu (pilihan):", "") || "";
        x.sejarah.push({ masa: new Date().toISOString(), status: s.value, nota: nota });
      }
    });
    simpan(key, all); lukisPanel();
  });
  $("#eksport").addEventListener("click", function () {
    var rows = [["Rujukan", "Tarikh", "Jenis", "Nama", "Telefon", "Kawasan", "Lokasi", "Butiran", "Status"]];
    muat("n28_aduan").forEach(function (x) { rows.push([x.ruj, fmtMasa(x.dibuat), x.jenis, x.nama, x.telefon, x.kawasan, x.lokasi, x.butiran, x.status]); });
    var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = "aduan-n28-" + hariIniStr + ".csv"; a.click();
  });
  if (sessionStorage.getItem("n28_staf")) masukStaf(true);
})();
