import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Dasar privasi" };

// DRAF: semak dengan peguam sebelum pelancaran (Akta Perlindungan Data Peribadi 2010).
// Isi nama syarikat, alamat dan e-mel hubungan: lihat replica/launch/launch-plan.md.
export default function Privasi() {
  return (
    <LegalPage title="Dasar privasi" updated="8 Disember 2026">
      <section><h2>Siapa kami</h2><p>Klip Melayu dikendalikan oleh [NAMA SYARIKAT, NO. PENDAFTARAN, ALAMAT]. Hubungi kami di [E-MEL PRIVASI].</p></section>
      <section>
        <h2>Data yang kami simpan</h2>
        <ul>
          <li>Akaun: e-mel dan nama (atau maklumat daripada Google jika anda log masuk dengan Google).</li>
          <li>Kandungan: video yang anda muat naik, transkrip, klip, kamus nama khas dan pembetulan kapsyen anda.</li>
          <li>Bil: pelan dan sejarah pembayaran, termasuk nombor transaksi TNG yang anda isi untuk pengesahan. Butiran kad dan FPX (jika digunakan) diproses oleh Stripe; kami tidak menyimpannya.</li>
          <li>Teknikal: log ralat dan penggunaan untuk menjalankan dan membaiki perkhidmatan.</li>
        </ul>
      </section>
      <section>
        <h2>Untuk apa</h2>
        <p>Untuk memproses video anda menjadi klip, menyimpan kerja anda, mengenakan bayaran dan menghubungi anda tentang akaun. Pembetulan kapsyen anda hanya digunakan untuk menambah baik ketepatan jika anda memilih &quot;belajar daripada pembetulan&quot; dalam Tetapan.</p>
      </section>
      <section>
        <h2>Pihak yang memproses data bagi pihak kami</h2>
        <ul>
          <li>Supabase (pangkalan data dan log masuk)</li>
          <li>Cloudflare R2 (simpanan video dan klip)</li>
          <li>Modal (pemprosesan video)</li>
          <li>Anthropic (pembetulan transkrip dan pemilihan klip; teks transkrip sahaja, bukan video)</li>
          <li>Stripe (pembayaran) dan Resend (e-mel)</li>
        </ul>
        <p>Sesetengah pemproses ini menyimpan data di luar Malaysia.</p>
      </section>
      <section>
        <h2>Berapa lama</h2>
        <p>Fail muat turun disimpan 7 hari (Percuma), 30 hari (Asas), 60 hari (Plus) atau 90 hari (Pro dan Agensi); selepas itu anda boleh render semula tanpa kos kredit. Video dan projek disimpan selagi akaun anda aktif, dan dipadam dalam [TEMPOH] selepas anda memadam projek atau akaun.</p>
      </section>
      <section>
        <h2>Hak anda</h2>
        <p>Anda boleh meminta salinan, pembetulan atau pemadaman data peribadi anda dengan menghubungi [E-MEL PRIVASI].</p>
      </section>
    </LegalPage>
  );
}
