# Media worker

The worker turns a queued project into clips:

1. Fetch the video (from R2, or from a direct link with SSRF checks).
2. Probe it and settle the credit hold.
3. Transcribe with word timings.
4. Correct with the vocabulary, then the controlled LLM pass.
5. Pick and score clips.
6. Render low-resolution previews with burned-in captions.
7. Capture the credits and notify the web app.

It also renders final MP4 and SRT exports.

It talks to the web app only through the database (the `jobs` table) and one signed callback. See `replica/architecture.md`, "The processing pipeline".

```
klip_worker/
  main.py        drain | loop | local: entry points
  pipeline.py    process_project and render_export, retries, refunds
  db.py          every query the worker makes (service connection, filtered by project/workspace)
  asr/           speech engines behind one interface: faster-whisper, fixture (tests)
  vocab.py       workspace terms and "sounds like" fixes (deterministic)
  correct.py     LLM correction with guard rails (one word per index, similarity check, 8% cap)
  pick.py        LLM clip picking over numbered sentences, scoring, overlap removal
  captions.py    ASS (burned-in, active word highlighted) and SRT
  spelling.py    caption spelling: baku / ikut sebutan
  media.py       ffprobe and FFmpeg
  reframe.py     speaker-following crop for 9:16 and 1:1
  cuts.py        words deleted in the editor: parts kept, captions retimed
  ingest.py      direct-link download with SSRF protection
  storage.py     R2, or a local folder
  notify.py      HMAC-signed callback to /api/webhooks/worker
  llm.py         Claude (structured output, streaming, refusal fallback)
modal_app.py     deployment on Modal (GPU drain, wake endpoint, 5-minute sweep)
fonts/           Montserrat, Poppins, Anton, Nunito (SIL OFL, see fonts/OFL-*.txt) for captions
```

## Run the tests

Run these from the repository root:

```bash
bash scripts/test-worker.sh
```

The script creates `worker/.venv` and runs pytest. The pipeline tests start a throwaway Postgres with the app's own migrations. They use real FFmpeg, with a stand-in speech engine and a stand-in LLM. You need:
- FFmpeg built with libass
- Postgres 15 or later binaries
- Node, for the signature check against `lib/signing.ts`

## Try it on a video without a database

```bash
cd worker && source .venv/bin/activate
pip install faster-whisper==1.2.1          # once; it downloads the model on first use
export ANTHROPIC_API_KEY=...               # optional: without it, correction is off and clips are plain cuts
export KLIP_LLM_MODEL=...                  # the Claude model ID; needed together with the key
python -m klip_worker local ~/ceramah.mp4 --out ./out --min 20 --max 60
```

This writes the following to `./out`:
- `transcript.json`
- `clips.json`: scores, titles and hashtags
- `clipN.mp4`: the previews

Use a video you own.

## Deploy on Modal

1. Create an account at modal.com, then run `pip install modal` and `modal setup`.
2. Create a secret named `klip-melayu` with:

   | name | value |
   | --- | --- |
   | `DATABASE_URL` | Supabase → Connect → **Session pooler** connection string (port 5432), with the database password |
   | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | same as the web app |
   | `ANTHROPIC_API_KEY` | from console.anthropic.com |
   | `KLIP_LLM_MODEL` | the Claude model ID to use (see docs.anthropic.com, Models); required with the key |
   | `WORKER_SHARED_SECRET` | same value as in Vercel |
   | `NEXT_PUBLIC_SITE_URL` | the web app's public URL |
   | `KLIP_WHISPER_MODEL` | optional; default `large-v3`. Change it after the bake-off |

3. Deploy: `cd worker && modal deploy modal_app.py`.
4. Copy the URL of the `wake` endpoint into Vercel as `WORKER_WAKE_URL`.

Cost control:
- The GPU function runs only while there are jobs, and exits when the queue is empty.
- `max_containers=4` caps how many run in parallel.
- Each finished project logs its processing time. Add LLM token usage from `ClaudeLlm.usage` to the cost log when pricing is set.

## Choosing the speech engine

`KLIP_ASR_ENGINE` and `KLIP_WHISPER_MODEL` choose the engine. A new engine is a class with `name` and `transcribe(audio_path, language=, vocabulary=)` in `klip_worker/asr/`, returning words in the shared shape.

Run the bake-off in `replica/malay-accuracy.md` on your own Malay test set before picking one. Until then the default is Whisper large-v3, which is the baseline, not the answer.

## Known limits

- **Reframe:** vertical and square clips follow the speaker's face (`reframe.py`: OpenCV face detection twice a second, then a planner that holds still and cuts to a new position only after about a second). With no face found, the crop is centred. The editor can fix the position for a whole clip (`edits.crop_x`), but not scene by scene yet. Haar face detection is fast but misses faces in profile and in low light. It has not been checked on real Malaysian footage; do that in the bake-off.
- **Caption styles:** four presets (`captions.PRESETS`), chosen per clip in the editor. Previews use the default, Kunyit; exports use the clip's preset. Brand templates (own fonts, colours, logo) come later.
- **Deleted words:** words deleted in the editor (`edits.deleted`) are cut from exports (`cuts.py`), with captions retimed. Previews are not re-rendered after an edit: the gallery falls back to text until the next render.
- **Direct links:** the SSRF check resolves the host before connecting. A DNS answer that changes between the check and the connection (DNS rebinding) is not covered. If links are opened to everyone, run downloads with no route to internal networks (Modal containers have none to ours).
