// ============================================================
// RNG BERBENIH (P1.2)
// Semua Math.random dalam permainan diganti dengan penjana nombor rawak berbenih (mulberry32).
// Keadaan penjana disimpan dalam S._rng, jadi permainan yang dimuat semula meneruskan urutan
// yang sama. Permainan baharu dengan benih yang sama dan tindakan yang sama memberi hasil yang sama.
//  - S.benih: benih permainan (null bagi simpanan lama yang dibuat sebelum ciri ini).
//  - window.BENIH_UJIAN atau ?benih=123 pada alamat: tetapkan benih permainan baharu (untuk ujian).
// Skrin menu (tiada permainan) menggunakan Math.random asal.
// ============================================================
const _rawakAsal = Math.random.bind(Math);
let _rngSementara = null;
function _langkahRng(st) {
  let t = (st + 0x6d2b79f5) | 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return [t, ((r ^ (r >>> 14)) >>> 0) / 4294967296];
}
Math.random = function () {
  if (S && typeof S._rng === "number") { const [st, v] = _langkahRng(S._rng); S._rng = st; return v; }
  if (_rngSementara != null) { const [st, v] = _langkahRng(_rngSementara); _rngSementara = st; return v; }
  return _rawakAsal();
};
function benihBaru() {
  const q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("benih") : null;
  const b = window.BENIH_UJIAN ?? (q && /^\d+$/.test(q) ? +q : null);
  return b != null ? b >>> 0 : Math.floor(_rawakAsal() * 4294967296) >>> 0;
}
{
  const _gb = gameBaru;
  gameBaru = async function gameBaru__rng() {
    const benih = benihBaru();
    _rngSementara = benih;
    try {
      const r = await _gb.apply(this, arguments);
      if (S && S._rng == null) { S._rng = _rngSementara; S.benih = benih; simpan(); }
      return r;
    } finally { _rngSementara = null; }
  };
  // Simpanan lama: mula penjana daripada nombor rawak biasa
  const _r = render;
  render = function render__rng() {
    if (S && typeof S._rng !== "number" && _rngSementara == null) { S._rng = Math.floor(_rawakAsal() * 4294967296) | 0; S.benih ??= null; }
    return _r.apply(this, arguments);
  };
  const _mt = menuTetapan;
  menuTetapan = function menuTetapan__rng() {
    return _mt.apply(this, arguments) + (S ? `<section class="kad"><h3>🎲 Benih permainan</h3><p class="kecil">${S.benih != null ? `Benih permainan ini: <b>${S.benih}</b>. Permainan baharu dengan benih yang sama dan pilihan yang sama akan melalui peristiwa rawak yang sama.` : "Permainan ini dimulakan sebelum benih direkod. Urutan rawak tetap disimpan bersama simpanan mulai sekarang."}</p></section>` : "");
  };
}
