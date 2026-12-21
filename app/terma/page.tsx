import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terma perkhidmatan" };

// DRAF: semak dengan peguam sebelum pelancaran.
export default function Terma() {
  return (
    <LegalPage title="Terma perkhidmatan" updated="8 Disember 2026">
      <section><h2>Perkhidmatan</h2><p>Klip Melayu, dikendalikan oleh [NAMA SYARIKAT], menukar video anda menjadi klip pendek berkapsyen.</p></section>
      <section>
        <h2>Kandungan anda</h2>
        <p>Anda mesti memiliki atau mempunyai izin untuk setiap video yang anda muat naik atau pautkan. Kandungan kekal milik anda; anda memberi kami izin untuk memprosesnya hanya untuk menyediakan perkhidmatan.</p>
      </section>
      <section>
        <h2>Kredit dan bayaran</h2>
        <ul>
          <li>1 kredit = 1 minit video sumber, minimum 1 bagi setiap projek.</li>
          <li>Kredit dipegang semasa diproses dan dipulangkan jika pemprosesan gagal atau anda membatalkannya.</li>
          <li>Kredit pelan bulanan tamat selepas 60 hari, jadi minit yang tidak habis dibawa ke bulan berikutnya. Kredit percuma tamat selepas sebulan.</li>
          <li>Bayaran melalui Touch &apos;n Go atau DuitNow QR disahkan secara manual. Kredit dan pelan bermula apabila bayaran disahkan. Pelan ini tidak diperbaharui sendiri: ia tamat pada tarikh yang ditunjukkan dan anda boleh bayar semula untuk menyambung.</li>
          <li>Langganan berkad (jika ditawarkan) diperbaharui secara automatik sehingga dibatalkan. Batal bila-bila masa di halaman Pelan &amp; kredit; pelan kekal hingga akhir tempoh yang telah dibayar.</li>
        </ul>
      </section>
      <section>
        <h2>Skor dan kapsyen AI</h2>
        <p>Skor klip ialah anggaran AI, bukan jaminan tontonan. Kapsyen dijana secara automatik dan mungkin mengandungi kesilapan; semak sebelum menerbitkan.</p>
      </section>
      <section><h2>Larangan</h2><p>Jangan gunakan perkhidmatan untuk kandungan yang menyalahi undang-undang Malaysia, melanggar hak cipta orang lain, atau untuk mengganggu sistem kami.</p></section>
      <section><h2>Hubungi</h2><p>[E-MEL SOKONGAN]</p></section>
    </LegalPage>
  );
}
