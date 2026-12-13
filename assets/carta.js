// ============================================================
// CARTA ORGANISASI & SENARAI TUGASAN — dijana daripada C.staf
// ============================================================
(function () {
  "use strict";
  var C = window.PEJABAT, STAF = C.staf || [];
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function muat(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }

  var KETUA = STAF.filter(function (s) { return /ketua setiausaha sulit/i.test(s.jawatan); })[0] || STAF[0];
  var units = [];
  STAF.forEach(function (s) { if (units.indexOf(s.unit) < 0) units.push(s.unit); });
  function ahli(u) { return STAF.filter(function (s) { return s.unit === u; }); }
  function ketuaUnit(u) { return ahli(u).filter(function (s) { return s.ketua; })[0] || ahli(u)[0]; }
  function inisial(n) { return n.slice(0, 2).toUpperCase(); }
  function bilTugas(nama) {
    return muat("n28_tugas").filter(function (x) { return !x.siap && x.oleh === nama; }).length;
  }
  function kotak(s, kelas) {
    var n = bilTugas(s.nama);
    return '<div class="org-kotak ' + (kelas || "") + '"><span class="av">' + inisial(s.nama) + "</span><div><b>" + esc(s.nama) +
      "</b><small>" + esc(s.jawatan) + "</small></div>" + (n ? '<span class="org-n" title="Tugasan aktif">' + n + "</span>" : "") + "</div>";
  }

  function lukis() {
    if (!KETUA) return;
    var unitKetua = KETUA.unit;
    var lain = units.filter(function (u) { return u !== unitKetua; });

    // ---- Carta ----
    var h = '<div class="org">';
    h += '<div class="org-aras"><div class="org-kotak puncak"><span class="av">YB</span><div><b>Penyelaras DUN N28</b><small>' + esc(C.penyelaras) + "</small></div></div></div>";
    h += '<div class="org-garis"></div>';
    h += '<div class="org-aras org-ksu">' + kotak(KETUA, "ketua utama") +
      '<div class="org-sisi">' + ahli(unitKetua).filter(function (s) { return s !== KETUA; }).map(function (s) { return kotak(s, "sub"); }).join("") + "</div></div>";
    h += '<p class="org-nota">Semua arahan melalui <b>' + esc(KETUA.nama) + "</b> → diagihkan kepada ketua unit / pegawai berkenaan</p>";
    h += '<div class="org-garis"></div><div class="org-cabang" style="--n:' + lain.length + '"></div>';
    h += '<div class="org-unit-grid">' + lain.map(function (u) {
      var k = ketuaUnit(u);
      return '<div class="org-unit"><div class="org-unit-nama">' + esc(u) + "</div>" + kotak(k, "ketua") +
        ahli(u).filter(function (s) { return s !== k; }).map(function (s) { return kotak(s, "sub"); }).join("") + "</div>";
    }).join("") + "</div></div>";
    $("#carta-org").innerHTML = h;

    // ---- Senarai tugasan ----
    var no = 0;
    $("#jadual-tugasan").innerHTML = "<tr><th>#</th><th>Nama</th><th>Jawatan</th><th>Tugasan</th><th>Aktif</th></tr>" +
      [unitKetua].concat(lain).map(function (u) {
        return '<tr class="unit-baris"><td colspan="5">' + esc(u) + " (" + ahli(u).length + " orang)</td></tr>" +
          ahli(u).map(function (s) {
            no++;
            var n = bilTugas(s.nama);
            return "<tr" + (s.ketua ? ' class="ketua"' : "") + "><td>" + no + "</td><td>" + esc(s.nama) + "</td><td>" + esc(s.jawatan) +
              "</td><td>" + esc(s.tugas) + "</td><td>" + (n ? '<a href="#pembantu">' + n + "</a>" : "–") + "</td></tr>";
          }).join("");
      }).join("");
    $("#carta-ringkas").textContent = STAF.length + " orang · " + units.length + " unit";
  }

  function semakAkses() {
    var ok = !!sessionStorage.getItem("n28_staf");
    $("#carta-kunci").hidden = ok; $("#carta-ui").hidden = !ok;
    if (ok && location.hash === "#carta") lukis();
  }
  $("#cetak-carta").addEventListener("click", function () { window.print(); });
  window.addEventListener("hashchange", semakAkses);
  document.addEventListener("n28-staf", semakAkses);
  semakAkses();
})();
