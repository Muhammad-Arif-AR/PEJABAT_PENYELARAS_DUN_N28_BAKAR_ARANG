import glob
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import pytest

WORKER = Path(__file__).resolve().parent.parent
REPO = WORKER.parent
sys.path.insert(0, str(WORKER))


# --- a Malay talk, about 3 minutes, with word timings

TALK = """Assalamualaikum dan selamat datang semua. Hari ini saya nak kongsi tiga perkara tentang \
perniagaan kecil di Bakar Arung. Pertama sekali, kenapa ramai peniaga gagal dalam tahun pertama? \
Jawapannya mudah. Mereka tak tahu siapa pelanggan sebenar mereka. Saya pernah buka kedai makan dan \
rugi dua puluh ribu ringgit dalam enam bulan. Itu pengajaran paling mahal dalam hidup saya. \
Perkara kedua ialah aliran tunai. Ramai orang ingat untung itu sama dengan duit dalam akaun, \
padahal tak sama langsung. Kalau duit tak masuk tepat pada masanya, kedai boleh tutup walaupun \
jualan tinggi. Jadi simpan sekurang-kurangnya tiga bulan perbelanjaan sebagai simpanan kecemasan. \
Perkara ketiga, dan ini yang paling penting, jangan malu minta tolong. Di Bakar Arung ada program \
bimbingan percuma untuk usahawan muda setiap bulan. Saya sendiri belajar banyak daripada mentor \
di situ. Dia ajar saya cara kira kos sebenar setiap pinggan nasi. Lepas tu barulah saya faham \
kenapa harga lama saya terlalu murah. Akhir sekali, ingat satu perkara. Perniagaan bukan pasal \
siapa paling laju, tapi siapa paling lama bertahan. Kalau anda rasa video ini berguna, kongsikan \
dengan kawan yang baru nak mula berniaga. Terima kasih kerana menonton dan jumpa lagi minggu depan."""


def make_words(text: str = TALK, *, repeat: int = 2) -> list[dict]:
    words, t = [], 500
    for _ in range(repeat):
        for tok in text.split():
            dur = 180 + 40 * len(tok.strip(".,?!"))
            words.append({"i": len(words), "w": tok, "s": t, "e": t + dur, "conf": 0.9, "lang": "ms"})
            t += dur + (450 if tok[-1] in ".?!" else 80)
    return words


@pytest.fixture
def words():
    return make_words()


class FakeLlm:
    """Plays the model's part. Correction: fixes 'perniagan' if present. Picking: proposes
    clips from the sentence list it was shown, the first sentence of each window and on."""

    def __init__(self, corrections=None, picks=None, translate=None):
        self.corrections = corrections
        self.picks = picks
        self.translate = translate
        self.calls = []

    def json(self, system, user, schema, *, effort="medium"):
        self.calls.append((system, user, effort))
        if "lines" in schema["properties"]:
            import re

            got = [(int(n), t) for n, t in re.findall(r"^\[(\d+)\] (.*)$", user, flags=re.M)]
            if self.translate is not None:
                return {"lines": self.translate(got)}
            return {"lines": [{"n": n, "t": f"Hello friends, sentence {n}."} for n, _ in got]}
        if "replacements" in schema["properties"]:
            if self.corrections is not None:
                return {"replacements": self.corrections(user)}
            return {"replacements": []}
        if self.picks is not None:
            return {"clips": self.picks(user)}
        import re

        ns = [int(m) for m in re.findall(r"^\[(\d+)\]", user, flags=re.M)]
        clips = []
        for k in range(0, len(ns) - 4, 5):
            clips.append({"first": ns[k], "last": ns[k + 3], "title": f"Klip {k}", "description": "Penerangan.",
                          "hashtags": ["#Bisnes", "usahawan", "usahawan"], "hook": 80 - k, "flow": 70,
                          "value": 75, "trend": 60})
        return {"clips": clips}


@pytest.fixture
def fake_llm():
    return FakeLlm()


# --- media

def make_video(path: Path, seconds: float, *, audio: bool = True, size: str = "1280x720") -> Path:
    cmd = ["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi", "-i", f"testsrc2=size={size}:rate=25:duration={seconds}"]
    if audio:
        cmd += ["-f", "lavfi", "-i", f"sine=frequency=220:duration={seconds}"]
    cmd += ["-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p"]
    if audio:
        cmd += ["-c:a", "aac", "-shortest"]
    cmd.append(str(path))
    subprocess.run(cmd, check=True)
    return path


# --- a throwaway Postgres with the app's migrations (same approach as scripts/test-db.sh)

def _pgbin():
    dirs = sorted(glob.glob("/usr/lib/postgresql/*/bin"))
    return dirs[-1] if dirs else None


@pytest.fixture(scope="session")
def pg():
    pgbin = _pgbin()
    if not pgbin:
        pytest.skip("Postgres binaries not installed")
    tmp = tempfile.mkdtemp(prefix="klip-pg-")
    as_root = os.getuid() == 0
    if as_root:
        shutil.chown(tmp, "postgres")

    def run(cmd: str):
        full = ["su", "postgres", "-c", cmd] if as_root else ["bash", "-c", cmd]
        subprocess.run(full, check=True, capture_output=True)

    port = 5497
    run(f"{pgbin}/initdb -D {tmp}/data -A trust")
    run(f"{pgbin}/pg_ctl -D {tmp}/data -o '-p {port} -k {tmp}' -l {tmp}/log start -w")
    run(f"{pgbin}/createdb -h {tmp} -p {port} t")
    files = [REPO / "supabase/tests/auth_stub.sql", *sorted((REPO / "supabase/migrations").glob("*.sql")),
             REPO / "supabase/seed.sql"]
    for f in files:
        dst = Path(tmp) / f.name
        shutil.copyfile(f, dst)
        if as_root:
            shutil.chown(dst, "postgres")
        run(f"{pgbin}/psql -h {tmp} -p {port} -U postgres -d t -q -X -v ON_ERROR_STOP=1 -f {dst}")
    yield f"host={tmp} port={port} user=postgres dbname=t"
    run(f"{pgbin}/pg_ctl -D {tmp}/data stop -m fast")
    shutil.rmtree(tmp, ignore_errors=True)


@pytest.fixture
def words_file(tmp_path, words):
    p = tmp_path / "words.json"
    p.write_text(json.dumps(words, ensure_ascii=False))
    return p
