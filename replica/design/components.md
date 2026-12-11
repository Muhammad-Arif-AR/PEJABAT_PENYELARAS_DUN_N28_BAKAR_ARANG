# Components

The specs come from the components table in `recon.md`. Tokens are in `tokens.json`. Base layer: **Radix UI primitives via shadcn/ui**, restyled with the tokens. Icons: **Lucide** (ISC). Caption fonts: **Montserrat / Poppins** (OFL). Nothing here is taken from the original. All UI copy is in Bahasa Melayu first, with English as the second locale.

No screenshots of the original were available, so sizes follow common product conventions rather than measurements. If `replica/screens/` is filled in later, check the gallery and editor against them.

Every interactive part shares these rules:

- **Focus ring:** a 2px `focus` ring with a 2px offset, shown only on `:focus-visible`.
- **Motion:** `motion-base` (200ms), switched off under `prefers-reduced-motion`.
- **Minimum hit area:** 32px.

---

```
Button
  variants  primary (bg accent, text on-accent), secondary (bg surface-raised, border),
            ghost (transparent, text-muted → text on hover), danger (bg danger, text on-danger)
  sizes     sm 32px, md 40px, lg 48px; padding-x 12 / 16 / 24
  states    default, hover (accent-hover / surface-raised lighter), active (translateY 1px),
            focus-visible, disabled (opacity .5, no pointer), loading (spinner replaces icon, label kept)
  tokens    radius md, font sm/600 (lg uses base/600)
  a11y      a real <button>; while loading, aria-busy="true" and the label stays for screen readers;
            icon-only buttons need aria-label
  used on   all
```

```
ImportBar (paste a link or upload)
  variants  hero (S01, lg, centred), compact (S03 header)
  parts     link input, "Muat naik fail" button, drop zone overlay, helper text
  states    empty, valid link (check icon), invalid (danger text below), dragging (dashed accent border),
            uploading (progress + % + cancel), resumable (paused, "Sambung semula")
  tokens    bg surface, border-input, radius lg, text base
  a11y      input labelled "Pautan video"; the drop zone is also a button that opens the file picker;
            progress uses role="progressbar" with aria-valuenow
  used on   S01, S03
```

```
CreditsBadge
  variants  inline pill, with tooltip (balance and next expiry)
  states    normal (text-muted), low (< 30: warning), zero (danger + "Tambah kredit" link)
  tokens    radius pill, font xs/500, bg surface-raised
  a11y      the text reads "120 kredit (minit)"; not colour-only
  used on   S03, S04, S11
```

```
ProjectCard
  parts     16:9 thumbnail, title, duration, status line, created date, kebab menu
  states    processing (progress bar + stage label), ready (clip count), failed (danger + "Cuba lagi"),
            hover (shadow pop, thumbnail scrub)
  tokens    bg surface, radius lg, shadow card
  a11y      the whole card is one link; the menu is a separate button outside the link
  used on   S03
```

```
SettingsForm (project settings before processing)
  fields    Bahasa (Auto / Bahasa Melayu / English / Campur BM-EN), panjang klip (range slider, 2 thumbs),
            julat masa (timeline slider over the video), nisbah aspek (9:16 / 1:1 / 16:9 segmented control),
            prompt (textarea, optional), kata kunci (tag input), templat jenama (select)
  states    default, field error (danger text + aria-invalid), insufficient credits (submit disabled + upgrade link)
  footer    credit estimate ("Projek ini guna 23 kredit") + primary "Jana klip"
  a11y      every field has a visible label; sliders have aria-valuetext in minutes:seconds
  used on   S04
```

```
ProgressStages
  parts     determinate bar + stage list: Memuat naik → Transkripsi → Semak ejaan → Pilih klip → Render
  states    running (current stage accent, done stages success check), failed (stage in danger + reason + retry)
  a11y      role="progressbar"; stage changes announced through aria-live="polite"
  used on   S05, S09
```

```
ClipCard
  parts     9:16 preview (plays muted on hover/focus), ScorePill, title (2 lines), duration, checkbox
  states    default, hover-playing, selected (2px accent outline), rendering (spinner over preview), failed
  tokens    bg surface, radius lg; grid min width 220px (layout.clip-grid-min)
  a11y      the checkbox has its own label ("Pilih klip: <title>"); the preview never autoplays with sound
  used on   S06, S13
```

```
ScorePill / ScoreBreakdown
  variants  pill (number), detailed (4 bars: Hook, Aliran, Nilai, Trend)
  bands     high 80–99 score-high, mid 60–79 score-mid, low 0–59 score-low; text on-score
  a11y      the number is always shown (not colour-only); the breakdown bars have text values
  copy      tooltip: "Anggaran AI, bukan jaminan tontonan"
  used on   S06, S07
```

```
VideoPlayer
  variants  inline (gallery/detail), editor (with caption overlay + crop overlay)
  states    loading (skeleton), playing, paused, buffering, error ("Video tidak dapat dimainkan")
  controls  play/pause (Space), seek (← →), mute (M), captions on/off (C)
  a11y      native <video> with custom controls as real buttons; keyboard shortcuts only while the player has focus
  used on   S07, S08, S13
```

```
TranscriptEditor (the core of S08)
  parts     word chips in sentences, speaker labels, time on hover
  states    normal, active (word being played: accent underline), selected range (accent bg 20%),
            deleted (word-deleted + strikethrough, still visible for undo),
            unsure (low ASR confidence: dotted word-unsure underline + tooltip "Semak perkataan ini"),
            corrected (small dot marker),
            keyword (bold word-key; burned in as captions.py KEYWORD, the same #5ee6d0)
  actions   select + Delete = trim; double-click = edit the word; Ctrl/Cmd+Z = undo
  language  each segment carries a lang tag (BM / EN) in the margin for Manglish
  a11y      words are a listbox-like grid; arrow keys move, Shift+arrow selects; edits announced politely
  used on   S08
```

```
CaptionStylePicker
  parts     preset grid (live mini-preview of a sample Malay sentence), font, colours, position, size,
            emoji/highlight toggles, "Ejaan: Baku / Ikut sebutan" switch
  states    selected (accent outline), hover
  a11y      radio group
  used on   S08, S10
```

```
CropOverlay (reframe)
  parts     draggable crop box over the 16:9 source, per-scene list, "Auto" / "Manual" badge
  states    auto (dashed), manual (solid accent), dragging
  a11y      arrow keys nudge 1% (Shift: 10%); "Set semula ke auto" button
  used on   S08
```

```
VocabularyInput
  parts     term + "bunyi seperti" (sounds like) tags, CSV import, source badge (Pengguna / Dipelajari)
  states    empty ("Tambah nama orang, tempat dan jenama yang selalu disebut"), filled, duplicate error
  a11y      a table with row actions as buttons
  used on   S10 (settings tab), S04 (quick add)
```

```
Modal (Export, Confirm, Upgrade)
  sizes     sm 400, md 560, lg 720
  states    opening/closing (fade + scale .98, motion-base)
  tokens    bg surface-raised, radius lg, shadow pop, overlay at 60%
  a11y      Radix Dialog: focus trap, Esc closes, focus returns to the trigger, title is aria-labelledby
  used on   S06, S04, S09
```

```
Toast
  variants  success, error, info
  states    enter, auto-dismiss after 5s (errors stay until closed), hover pauses
  a11y      aria-live polite (errors: assertive)
  used on   all
```

```
PlanCard
  variants  free, starter, pro, business; "Disyorkan" ribbon
  parts     name, price (RM, /bulan or /tahun), credits, feature list, CTA
  states    current (border accent, CTA disabled "Pelan semasa"), recommended
  a11y      the price is read as "RM 59 sebulan"
  used on   S11
```

```
Nav
  variants  sidebar (logged in, 240px; collapses to icons below lg), top bar (marketing, 56px)
  states    active item (surface-raised + accent left bar), hover
  a11y      <nav> landmark; aria-current="page"
  used on   all
```

```
EmptyState
  parts     simple drawing (our own; none yet), heading, one line, one primary action
  copy      S03: "Belum ada projek. Tampal pautan atau muat naik video pertama anda."
            S06 no clips: "Tiada detik yang sesuai dijumpai. Cuba panjang klip lain atau tambah prompt."
  used on   S03, S06, S10
```
