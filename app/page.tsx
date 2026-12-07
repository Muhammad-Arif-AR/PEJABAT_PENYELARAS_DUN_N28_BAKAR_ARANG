import Link from "next/link";
import { ButtonLink } from "@/components/ui";

export default function Landing() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-4 lg:px-8">
        <span className="text-lg">Klip Melayu</span>
        <nav className="flex items-center gap-2">
          <Link href="/bil" className="px-3 text-text-muted hover:text-text">Harga</Link>
          <ButtonLink href="/masuk" variant="secondary" size="sm">Log masuk</ButtonLink>
        </nav>
      </header>
      <main className="mx-auto max-w-[1280px] px-4 py-24 text-center lg:px-8">
        <h1 className="mx-auto max-w-3xl text-display">Satu video panjang. Sepuluh klip pendek. Kapsyen Melayu yang betul.</h1>
        <p className="mx-auto mt-6 max-w-xl text-base text-text-muted">
          Muat naik ceramah, podcast atau siaran langsung. Kami cari detik terbaik, potong menegak untuk TikTok dan Reels,
          dan tulis kapsyen yang faham loghat dan Manglish.
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <ButtonLink href="/projek/baharu" size="lg">Cuba percuma</ButtonLink>
          <ButtonLink href="/projek" size="lg" variant="secondary">Lihat demo</ButtonLink>
        </div>
        <p className="mt-4 text-xs text-text-subtle">60 minit percuma setiap bulan. Tiada kad diperlukan.</p>
      </main>
    </div>
  );
}
