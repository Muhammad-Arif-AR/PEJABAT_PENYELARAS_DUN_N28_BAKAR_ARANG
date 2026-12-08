# Brand: Klip Melayu

**Angle:** recommended in `fixes.md`. For people who publish in Bahasa Melayu: captions that get names, places and Malay spelling right the first time.

## 1. Name

The working name is "Klip Melayu".
- It is descriptive and clear, and it tells the buyer exactly what it is.
- It is weak as a trademark: a descriptive name is hard to register and hard to defend.
- "Klip" is simply the Malay word for clip, so it is not a pun on the original's name. Still, "clip" is the category word the original uses, so a more distinctive name is safer.

**The choice is yours.** The code is not renamed until you choose.

### 20 candidates

- **Descriptive:** Klip Melayu, KapsyenKita, Sari Klip, Potong Pintar
- **Compound:** Kliptepat, Ejaklip, Katasorot, Tepatcap
- **Invented:** Kapsia, Lafaz, Sebuta, Rentas
- **Metaphor:** Kunyit, Bayu, Serlah, Gema
- **Verb:** Petik, Cantas, Sorot, Serlahkan

### Shortlist of 5

| Name | Why |
| --- | --- |
| **Lafaz** | Malay/Arabic for "an utterance, a pronouncement". It speaks to accurate speech. Short and easy to spell. |
| **Serlah** | "To stand out, to highlight". It ties to the highlighted word in the captions. |
| **Kunyit** | Turmeric yellow, the colour of the highlighted word. Memorable, but the food link is strong. |
| **Petik** | "To quote, to pick out". The clip is the quoted line. |
| **Klip Melayu** | The working name. The clearest, the weakest as a mark. |

**Recommendation:** **Lafaz**, or **Serlah** as the backup.
- Both are Malay words with positive meanings and nothing to do with the original's name.
- Neither has an obvious bad meaning in English or Indonesian. Confirm this with Indonesian and Arabic speakers, because "lafaz" also has a religious use (lafaz niat). Ask whether that bothers your audience.

### Checks: none have been run

Domain lookups, store searches, social handles and trademark databases cannot be reached from this session. None of these results is known.

| Check | Lafaz | Serlah | Kunyit | Petik | Klip Melayu |
| --- | --- | --- | --- | --- | --- |
| Malaysian trademark, MyIPO (myipo.gov.my, classes 9 and 42) | to run | to run | to run | to run | to run |
| WIPO Global Brand Database | to run | to run | to run | to run | to run |
| Domain .my / .com.my / .com | to run | to run | to run | to run | to run |
| App Store and Play (exact name) | to run | to run | to run | to run | to run |
| TikTok, Instagram, X, Facebook handles | to run | to run | to run | to run | to run |
| Web search: "name + video/kapsyen" | to run | to run | to run | to run | to run |

These are screening checks only. Ask a trademark agent registered with MyIPO before you spend money on the name.

## 2. Palette (changed and checked)

The accent is **kunyit yellow, `#ffd60a`**. It is the same colour as the spoken-word highlight burned into the captions, so the product's signature becomes the brand.

| Role | Old | New |
| --- | --- | --- |
| accent | #7c8cff (neutral blue-violet placeholder) | #ffd60a |
| accent-hover | #97a3ff | #ffe14d |
| focus | #b4bcff | #ffe680 |
| warning / score-mid / word-unsure | #f5b947 | #ff9f43 (orange, so a warning never looks like the accent) |
| score-low | #ff8a7a | #ff7a6b |

`python3 replica/design/contrast.py replica/design/tokens.json` reports 26 pairs and 0 AA failures.

The original's brand colours were never measured, because there were no screenshots. Add them to `brand.json` if you capture them. We did not choose this yellow by comparing it against the original's colours.

## 3. Logo brief

- **Idea:** a speech bubble cut into a short vertical strip (a 9:16 frame), with one word inside lit up in kunyit yellow. It says: speech becomes a clip, and the right word is highlighted.
- **Type:** symbol plus wordmark. The symbol alone works as the app icon.
- **Typeface for the wordmark:** a heavy rounded sans (Montserrat ExtraBold or similar OFL font), lower case. No letterform tricks.
- **Colours:** yellow #ffd60a on near-black #0e1014, and a reversed version.
- **Small sizes:**
  - At 16 px it must still read as a yellow block inside a dark rounded square. The speech-bubble tail can be dropped at that size.
  - At 1024 px the app icon has no transparency (required for iOS).
- **Deliverables:**
  - SVG (symbol, wordmark, lockup)
  - app icon 1024×1024
  - favicon set (16, 32, 180, 512)
  - social image 1200×630
- **Must not look like the original's mark:**
  - no shared shape, colour pair or letter trick
  - no play symbol or scissors
  - put the drafts next to the original's logo and check by eye

## 4. Voice

Three words:
- **Mesra, bukan manja:** friendly, not cute. We use "anda", and no pile-up of emoji.
- **Terus, bukan kasar:** direct, not blunt. Say what happened and what to do next.
- **Tepat, bukan teknikal:** precise, not technical. Minutes and credits, not "jobs" or "tokens".

| Do | Don't |
| --- | --- |
| "Projek ini guna 12 kredit daripada baki 60." | "Kos pemprosesan: 12 unit." |
| "Kredit tidak cukup: perlu 440 lagi. Tambah kredit" | "Ralat 402: baki tidak mencukupi" |
| "Pemprosesan gagal di pihak kami. Kredit telah dipulangkan." | "Sesuatu telah berlaku. Cuba lagi." |
| "Semak perkataan ini" (on an unsure word) | "Keyakinan rendah (0.62)" |
| Malay first, with English names kept as spoken | Mixing languages inside one sentence for no reason |

### The 10 most-seen strings, checked against the voice

These are already in the app, written fresh in Bahasa Melayu.

| Where | String |
| --- | --- |
| Main button | "Jana klip" |
| Cost line | "Projek ini guna {n} kredit daripada baki {b}." |
| Short of credits | "Kredit tidak cukup: perlu {n} lagi. Tambah kredit" |
| YouTube refused | "YouTube tidak disokong…" (says why, and to upload the file) |
| Processing | stage names with a progress bar, and "Batal dan pulangkan {n} kredit" |
| Done email and page | "{n} klip daripada video" |
| Failure | "Pemprosesan gagal di pihak kami. Kredit telah dipulangkan. Sila cuba lagi." |
| Saved | "Disimpan." / "Tetapan disimpan." |
| Unsure word | "Semak perkataan ini" |
| Score disclaimer | "Anggaran AI, bukan jaminan tontonan" |

None echoes the original's phrasing: the original is in English, and these were written for this app.

## 5. Sweep

`python3 sweep.py . --config replica/brand.json` reports: **Clean**. The one hit was a schema comment, and it has been fixed.

**Still to check by eye once a logo exists:** the favicon and app icon (none yet), the OG image (none yet), and the email template header (text only for now).

### Renaming, if you pick a new name

The name appears in these files:
- `app/layout.tsx` (title)
- `app/page.tsx`
- `components/sidebar.tsx`
- `lib/email.ts`
- `README.md`
- `worker/klip_worker/pipeline.py` (`WATERMARK`) and two worker tests

Update `brand.json` too.
