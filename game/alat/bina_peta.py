#!/usr/bin/env python3
"""Jana fail peta game (data/peta/*.js) daripada geodata terbuka DOSM.

Sumber: https://github.com/dosm-malaysia/data-open/tree/main/datasets/geodata
(Lesen Data Terbuka DOSM: boleh disalin, diterbit dan diubah suai; data milik DOSM).

Guna:
  python3 bina_peta.py <folder geodata DOSM> <laluan mapshaper>

Hasil:
  data/peta/malaysia.js   : semua 222 Parlimen (perincian rendah) + garis negeri, untuk peta seluruh negara
  data/peta/<negeri>.js   : Parlimen dan DUN negeri itu (perincian tinggi), dimuat apabila negeri dibuka
Geometri disimpan BERASINGAN daripada data politik; kunci ialah kod SPR (P.001, N.01).
"""
import json, math, os, subprocess, sys, tempfile

GEO, MS = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "peta")
NEGERI = {"Johor": "johor", "Kedah": "kedah", "Kelantan": "kelantan", "Melaka": "melaka", "Negeri Sembilan": "negeri-sembilan",
          "Pahang": "pahang", "Perak": "perak", "Perlis": "perlis", "Pulau Pinang": "pulau-pinang", "Sabah": "sabah", "Sarawak": "sarawak",
          "Selangor": "selangor", "Terengganu": "terengganu", "W.P. Kuala Lumpur": "kuala-lumpur", "W.P. Labuan": "labuan", "W.P. Putrajaya": "putrajaya"}
BORNEO = {"sabah", "sarawak", "labuan"}
COSL = math.cos(math.radians(4))
GESER_BORNEO = 5.6  # darjah bujur: rapatkan Borneo ke Semenanjung untuk peta seluruh negara


def ringkas(src, peratus, tambahan=""):
    out = tempfile.mktemp(suffix=".json")
    cmd = [MS, src, "-simplify", "visvalingam", f"{peratus}%", "keep-shapes"] + (tambahan.split() if tambahan else []) + ["-o", "format=geojson", "precision=0.0001", out]
    subprocess.run(cmd, check=True, capture_output=True)
    d = json.load(open(out)); os.remove(out); return d["features"]


def cincin(geom):
    g = geom["coordinates"]
    if geom["type"] == "Polygon": g = [g]
    return [r for poly in g for r in poly]


def jana(fitur, kunci, nid_fn, geser, skala_px):
    """Pulangkan {kunci: path}, viewBox. Koordinat diunjur ke piksel integer."""
    pts = []
    for f in fitur:
        dx = GESER_BORNEO if geser and nid_fn(f) in BORNEO else 0
        for r in cincin(f["geometry"]):
            pts += [((x - dx) * COSL, y) for x, y in r]
    x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts)
    y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts)
    k = skala_px / max(x1 - x0, y1 - y0)
    W, H = round((x1 - x0) * k), round((y1 - y0) * k)
    paths, kotak = {}, {}
    for f in fitur:
        dx = GESER_BORNEO if geser and nid_fn(f) in BORNEO else 0
        seg = []
        bx = [1e9, 1e9, -1e9, -1e9]
        for r in cincin(f["geometry"]):
            q = []
            for x, y in r:
                px, py = round(((x - dx) * COSL - x0) * k), round((y1 - y) * k)
                if not q or q[-1] != (px, py): q.append((px, py))
            if len(q) < 3: continue
            for px, py in q: bx = [min(bx[0], px), min(bx[1], py), max(bx[2], px), max(bx[3], py)]
            s = f"M{q[0][0]} {q[0][1]}" + "".join(f"l{b[0]-a[0]} {b[1]-a[1]}" for a, b in zip(q, q[1:])) + "z"
            seg.append(s.replace(" -", "-"))
        kk = kunci(f)
        paths[kk] = paths.get(kk, "") + "".join(seg)
        if bx[0] < 1e9: kotak[kk] = bx
    return paths, f"0 0 {W} {H}", kotak


def tulis(nama, isi):
    os.makedirs(OUT, exist_ok=True)
    teks = "// Dijana oleh alat/bina_peta.py daripada geodata DOSM (data.gov.my / github.com/dosm-malaysia/data-open).\n"
    teks += "// Lesen Data Terbuka DOSM. Sempadan untuk paparan game sahaja; bukan peta rasmi.\n"
    teks += f"(window.PETA_GEO ??= {{}})[{json.dumps(nama)}] = {json.dumps(isi, separators=(',', ':'), ensure_ascii=False)};\n"
    open(os.path.join(OUT, f"{nama}.js"), "w").write(teks)
    print(nama, round(len(teks) / 1024), "KB")


nidP = lambda f: NEGERI[f["properties"]["state"]]
# 1. Peta seluruh negara: Parlimen + garis negeri
P = ringkas(os.path.join(GEO, "electoral_0_parlimen.geojson"), 3)
N = ringkas(os.path.join(GEO, "administrative_1_state.geojson"), 3)
pp, vb, kotakP = jana(P, lambda f: f["properties"]["code_parlimen"], nidP, True, 1000)
pn, vbn, kotakN = jana(N, lambda f: nidP(f), nidP, True, 1000)
tulis("malaysia", {"vb": vb, "p": pp, "n": pn, "kotak": kotakN,
                   "nidP": {f["properties"]["code_parlimen"]: nidP(f) for f in P}})
# 2. Peta setiap negeri: Parlimen + DUN perincian tinggi
Pd = ringkas(os.path.join(GEO, "electoral_0_parlimen.geojson"), 14)
Dd = ringkas(os.path.join(GEO, "electoral_1_dun.geojson"), 14)
# Negeri/wilayah kecil: lebih banyak titik dikekalkan supaya bentuk tidak bersegi
Pk = ringkas(os.path.join(GEO, "electoral_0_parlimen.geojson"), 60)
Dk = ringkas(os.path.join(GEO, "electoral_1_dun.geojson"), 60)
KECIL = {"kuala-lumpur", "putrajaya", "labuan", "pulau-pinang", "melaka", "perlis"}
for st, nid in NEGERI.items():
    Pd_, Dd_ = (Pk, Dk) if nid in KECIL else (Pd, Dd)
    fp = [f for f in Pd_ if f["properties"]["state"] == st]
    fd = [f for f in Dd_ if f["properties"]["state"] == st]
    semua = fp + fd
    # satu unjuran bersama supaya Parlimen dan DUN bertindih tepat
    p2, vb2, _ = jana(semua, lambda f: ("D:" + f["properties"]["code_dun"]) if "code_dun" in f["properties"] else f["properties"]["code_parlimen"], nidP, False, 800)
    isi = {"vb": vb2, "p": {k: v for k, v in p2.items() if not k.startswith("D:")},
           "d": {k[2:]: v for k, v in p2.items() if k.startswith("D:")},
           "dP": {f["properties"]["code_dun"]: f["properties"]["code_parlimen"] for f in fd}}
    tulis(nid, isi)
