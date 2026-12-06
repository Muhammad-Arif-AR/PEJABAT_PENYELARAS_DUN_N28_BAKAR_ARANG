#!/usr/bin/env bash
# Bina versi artifak: semua skrip game (kecuali boot.js) digabung menjadi satu fail
# game.bundle.js supaya halaman hanya memuat 4 fail (lebih pantas di telefon).
# Guna: ./bina-artifak.sh <folder-output>
set -euo pipefail
cd "$(dirname "$0")"
OUT="${1:?beri folder output}"
rm -rf "$OUT" && mkdir -p "$OUT"
SKRIP=$(grep -o 'src="[^"]*\.js"' index.html | sed 's/src="//;s/"$//' | grep -v '^boot\.js$')
: > "$OUT/game.bundle.js"
for f in $SKRIP; do printf '// ===== %s =====\n' "$f" >> "$OUT/game.bundle.js"; cat "$f" >> "$OUT/game.bundle.js"; printf '\n;\n' >> "$OUT/game.bundle.js"; done
# Pilihan: mampatkan bundle (buang ruang kosong & ringkaskan sintaks; nama fungsi global dikekalkan
# kerana butang memanggilnya melalui onclick). Tetapkan ESBUILD=/laluan/esbuild untuk mengaktifkan.
if [ -n "${ESBUILD:-}" ] && [ -x "$ESBUILD" ]; then
  "$ESBUILD" "$OUT/game.bundle.js" --minify-whitespace --minify-syntax --charset=utf8 --log-level=warning --outfile="$OUT/game.min.js"
  mv "$OUT/game.min.js" "$OUT/game.bundle.js"
fi
cp boot.js style.css "$OUT/"
cp -r data "$OUT/" && rm -f "$OUT/data/index.js"  # data/dm/*.js dimuat ikut negeri; index.js sudah dalam bundle
# index.html: buang semua <script> kecuali boot.js, tambah bundle
grep -v '<script src=' index.html | sed 's#</body>#<script src="boot.js"></script>\n<script src="game.bundle.js"></script>\n</body>#' > "$OUT/index.html"
echo "Siap: $OUT ($(du -h "$OUT/game.bundle.js" | cut -f1) bundle)"
