import unittest
from wer import normalise, score, number_to_malay


class T(unittest.TestCase):
    def test_numbers(self):
        self.assertEqual(number_to_malay(3), "tiga")
        self.assertEqual(number_to_malay(15), "lima belas")
        self.assertEqual(number_to_malay(120), "seratus dua puluh")
        self.assertEqual(number_to_malay(2026), "dua ribu dua puluh enam")

    def test_reduplication_and_spelling(self):
        self.assertEqual(normalise("Kanak2 yg"), normalise("kanak-kanak yang"))

    def test_dialect_words_are_not_hidden(self):
        self.assertNotEqual(normalise("tak"), normalise("tidak"))

    def test_perfect_match_after_normalising(self):
        s = score("Hari ini 3 orang, kanak-kanak.", "hari ini tiga org kanak2")
        self.assertEqual(s["word_errors"], 0)

    def test_counts_errors(self):
        s = score("saya nak pergi pasar", "saya nak pi pasar")
        self.assertEqual(s["word_errors"], 1)


if __name__ == "__main__":
    unittest.main()
