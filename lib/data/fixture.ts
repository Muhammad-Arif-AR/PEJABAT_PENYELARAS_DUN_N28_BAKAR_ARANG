// Demo transcript used by the fake data layer: an invented community talk in Malay
// with some English, written for this project. Times are generated, not real audio.
import type { Word, Clip, ScoreBreakdown } from "./types.ts";

const SENTENCES: Array<[string, "ms" | "en"]> = [
  ["Assalamualaikum dan salam sejahtera kepada semua yang hadir malam ini.", "ms"],
  ["Terima kasih sebab sudi datang walaupun hujan dari petang tadi.", "ms"],
  ["Malam ini saya nak kongsi tiga perkara yang kita dah rancang untuk tahun depan.", "ms"],
  ["Perkara pertama, kita akan buka pusat tuisyen percuma untuk anak-anak sekolah rendah.", "ms"],
  ["Kelas akan bermula bulan Februari, setiap hujung minggu, di dewan orang ramai.", "ms"],
  ["Ibu bapa tak perlu bayar apa-apa, cuma daftar nama di pejabat sebelum akhir Januari.", "ms"],
  ["Perkara kedua ialah persiapan banjir.", "ms"],
  ["Tahun lepas air naik dalam masa dua jam sahaja, dan ramai yang tak sempat alihkan barang.", "ms"],
  ["Jadi kita akan sediakan sistem amaran melalui WhatsApp untuk setiap kampung.", "ms"],
  ["Bila paras air sungai capai tahap bahaya, semua orang dapat mesej dalam masa lima minit.", "ms"],
  ["Ketua kampung masing-masing akan jadi penyelaras dan pastikan warga emas dipindahkan dulu.", "ms"],
  ["Perkara ketiga, untuk anak muda.", "ms"],
  ["So the youth kena main peranan, bukan tunggu orang lain buat.", "en"],
  ["Kita nak buka program latihan kemahiran digital, video editing, social media, semua percuma.", "en"],
  ["Yang dah ada kemahiran, jom jadi mentor kepada adik-adik.", "ms"],
  ["Saya percaya kalau kita bergerak sama-sama, kawasan kita boleh jadi contoh kepada tempat lain.", "ms"],
  ["Akhir kata, pintu pejabat sentiasa terbuka.", "ms"],
  ["Datang, cerita masalah anda, dan kita cari jalan penyelesaian bersama.", "ms"],
  ["Terima kasih semua, jumpa lagi.", "ms"],
];

// a few words the ASR is "unsure" about, to exercise the editor state
const UNSURE = new Set(["penyelaras", "WhatsApp", "mentor", "tuisyen"]);

export function demoWords(): Word[] {
  const words: Word[] = [];
  let t = 1200;
  let i = 0;
  for (const [sentence, lang] of SENTENCES) {
    for (const w of sentence.split(" ")) {
      const len = 180 + Math.min(w.length, 12) * 32;
      const bare = w.replace(/[.,!?]/g, "");
      words.push({ i: i++, w, s: t, e: t + len, conf: UNSURE.has(bare) ? 0.52 : 0.96, lang });
      t += len + 70;
    }
    t += 450;
  }
  return words;
}

function sentenceSpan(words: Word[], from: number, to: number) {
  // word index range covering sentences [from, to]
  let idx = 0;
  const starts: number[] = [];
  for (const [s] of SENTENCES) { starts.push(idx); idx += s.split(" ").length; }
  const first = starts[from];
  const last = (to + 1 < starts.length ? starts[to + 1] : idx) - 1;
  return { startMs: words[first].s - 150, endMs: words[last].e + 250 };
}

const b = (hook: number, flow: number, value: number, trend: number): ScoreBreakdown => ({ hook, flow, value, trend });
const avg = (x: ScoreBreakdown) => Math.round((x.hook * 0.35 + x.flow * 0.2 + x.value * 0.3 + x.trend * 0.15));

const PICKS: Array<{ from: number; to: number; title: string; description: string; hashtags: string[]; breakdown: ScoreBreakdown }> = [
  { from: 3, to: 5, title: "Tuisyen percuma untuk anak sekolah rendah", description: "Kelas hujung minggu bermula Februari. Daftar sebelum akhir Januari.", hashtags: ["#tuisyenpercuma", "#pendidikan", "#komuniti"], breakdown: b(94, 88, 95, 80) },
  { from: 7, to: 10, title: "Air naik dalam dua jam: sistem amaran banjir baharu", description: "Amaran melalui WhatsApp kepada setiap kampung dalam masa lima minit.", hashtags: ["#banjir", "#amaranbanjir", "#keselamatan"], breakdown: b(92, 85, 90, 86) },
  { from: 11, to: 14, title: "Anak muda kena main peranan", description: "Latihan kemahiran digital percuma dan peluang jadi mentor.", hashtags: ["#belia", "#kemahirandigital", "#anakmuda"], breakdown: b(86, 80, 84, 88) },
  { from: 15, to: 18, title: "Pintu pejabat sentiasa terbuka", description: "Penutup: bergerak bersama dan cari penyelesaian bersama.", hashtags: ["#komuniti", "#bersama"], breakdown: b(64, 78, 66, 55) },
  { from: 0, to: 2, title: "Tiga perkara untuk tahun depan", description: "Pembukaan majlis dan apa yang akan dikongsi.", hashtags: ["#pengumuman"], breakdown: b(58, 70, 55, 50) },
];

export function demoClips(projectId: string, aspectRatio: Clip["aspectRatio"]): Clip[] {
  const words = demoWords();
  return PICKS.map((p, n) => {
    const span = sentenceSpan(words, p.from, p.to);
    return {
      id: `${projectId}-c${n + 1}`,
      projectId,
      rank: 0,
      ...span,
      title: p.title,
      description: p.description,
      hashtags: p.hashtags,
      score: Math.min(99, avg(p.breakdown)),
      scoreBreakdown: p.breakdown,
      aspectRatio,
    };
  })
    .sort((a, b) => b.score - a.score)
    .map((c, r) => ({ ...c, rank: r + 1 }));
}

export const DEMO_DURATION_MS = (() => { const w = demoWords(); return w[w.length - 1].e + 1500; })();
