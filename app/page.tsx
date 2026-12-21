import Link from "next/link";
import { ButtonLink } from "@/components/ui";
import { PricingTable } from "@/components/pricing-table";

const STEPS = [
  { n: "1", title: "Muat naik video", body: "Ceramah, taklimat, podcast atau siaran langsung. Fail sendiri atau pautan terus ke fail video." },
  { n: "2", title: "Kami pilih detik terbaik", body: "Transkrip bertanda masa, nama khas dibetulkan, dan setiap klip diberi skor serta tajuk." },
  { n: "3", title: "Semak, betulkan, eksport", body: "Klik perkataan untuk membetulkannya. Muat turun MP4 menegak berkapsyen atau fail SRT." },
];

const FEATURES = [
  { title: "Kamus nama khas", body: "Masukkan nama orang, tempat dan jenama sekali. Setiap video selepas itu mengejanya dengan betul, termasuk bunyi yang selalu tersalah dengar." },
  { title: "Ejaan baku atau ikut sebutan", body: "Pilih sendiri: \"tidak\" atau \"tak\". Tetapan yang sama dipakai pada kapsyen video dan fail SRT." },
  { title: "Perkataan yang perlu disemak ditanda", body: "Perkataan yang kurang pasti digariskan dalam penyunting, jadi anda semak beberapa perkataan, bukan seluruh transkrip." },
  { title: "Kos jelas sebelum mula", body: "Anda nampak berapa kredit akan diguna sebelum menekan butang. Batal semasa diproses dan kredit dipulangkan serta-merta." },
  { title: "Bayar dalam ringgit", body: "Harga dalam RM, bayar dengan Touch 'n Go atau DuitNow QR." },
];

const FAQ = [
  { q: "Boleh guna pautan YouTube?", a: "Tidak. Terma YouTube tidak membenarkan video dimuat turun. Muat naik fail video anda sendiri, atau beri pautan terus ke fail video." },
  { q: "Setepat mana kapsyen Bahasa Melayu?", a: "Kami sedang mengukurnya pada set ujian rakaman Malaysia dan akan menerbitkan angkanya. Sementara itu, setiap perkataan boleh dibetulkan dengan satu klik dan kamus anda dipakai pada setiap video." },
  { q: "Bagaimana kredit dikira?", a: "1 kredit untuk setiap minit video sumber, minimum 1. Kredit dipegang semasa diproses dan dipulangkan jika gagal atau dibatalkan." },
  { q: "Video saya selamat?", a: "Video disimpan secara peribadi dalam ruang kerja anda. Pautan muat turun tamat tempoh secara automatik." },
  { q: "Bahasa Inggeris dan campur kod?", a: "Video Bahasa Inggeris disokong. Ucapan yang bercampur BM dan Inggeris ditranskrip, dan perkataan Inggeris dikekalkan seperti disebut." },
];

export default function Landing() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-4 lg:px-8">
        <span className="text-lg">Klip Melayu</span>
        <nav className="flex items-center gap-2">
          <Link href="#harga" className="px-3 text-text-muted hover:text-text">Harga</Link>
          <ButtonLink href="/masuk" variant="secondary" size="sm">Log masuk</ButtonLink>
        </nav>
      </header>
      <main className="mx-auto max-w-[1280px] px-4 lg:px-8">
        <section className="py-24 text-center">
          <h1 className="mx-auto max-w-3xl text-display">Klip pendek daripada video panjang, dengan kapsyen Melayu yang mengeja nama anda dengan betul.</h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-text-muted">
            Untuk pencipta dan pejabat yang bercakap dalam Bahasa Melayu. Kami cari detik terbaik, potong menegak untuk TikTok dan Reels,
            dan tulis kapsyen yang ikut kamus dan ejaan pilihan anda.
          </p>
          <div className="mt-10 flex justify-center gap-3">
            <ButtonLink href="/projek/baharu" size="lg">Cuba percuma</ButtonLink>
            <ButtonLink href="/projek" size="lg" variant="secondary">Lihat demo</ButtonLink>
          </div>
          <p className="mt-4 text-xs text-text-muted">300 minit percuma setiap bulan. Tiada kad diperlukan.</p>
        </section>

        <section aria-labelledby="masalah" className="mx-auto max-w-3xl py-12">
          <h2 id="masalah" className="text-xl">Kapsyen automatik selalu tersilap pada perkara yang paling penting</h2>
          <p className="mt-4 text-text-muted">
            Nama orang, nama kampung, gelaran dan istilah tempatan. Alat kapsyen biasa dibina untuk Bahasa Inggeris, jadi anda menghabiskan masa
            membetulkan perkataan yang sama dalam setiap klip. Dan kos kredit sering hanya jelas selepas video diproses.
          </p>
        </section>

        <section aria-labelledby="cara" className="py-12">
          <h2 id="cara" className="text-xl">Cara ia berfungsi</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-lg border border-border bg-surface p-6">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-accent font-semibold text-on-accent">{s.n}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="ciri" className="py-12">
          <h2 id="ciri" className="text-xl">Dibina untuk Bahasa Melayu</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-lg border border-border bg-surface p-6">
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-text-muted">{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="harga" aria-labelledby="harga-h" className="py-12">
          <h2 id="harga-h" className="text-xl">Harga</h2>
          <div className="mt-6"><PricingTable /></div>
        </section>

        <section aria-labelledby="soalan" className="mx-auto max-w-3xl py-12">
          <h2 id="soalan" className="text-xl">Soalan lazim</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="rounded-lg border border-border bg-surface p-4">
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-2 text-text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="py-24 text-center">
          <h2 className="text-xl">Cuba dengan satu video anda sendiri</h2>
          <p className="mt-2 text-text-muted">300 minit percuma. Tiada kad diperlukan.</p>
          <div className="mt-6"><ButtonLink href="/projek/baharu" size="lg">Cuba percuma</ButtonLink></div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-[1280px] flex-wrap gap-4 border-t border-border px-4 py-8 text-sm text-text-muted lg:px-8">
        <span>© Klip Melayu</span>
        <Link href="/privasi" className="hover:text-text">Privasi</Link>
        <Link href="/terma" className="hover:text-text">Terma</Link>
      </footer>
    </div>
  );
}
