---
name: rb1-studio
description: Robert Burns / RB1 content studio — brand, goals, products (GAMR, the weekly class), the "I mapped out every…" data-map Short format, the daily five-script routine, data and accuracy rules, and the edit pipeline. Use whenever the user asks for RB1 scripts, topics, data maps, edits, a daily five, GAMR promos, or growth strategy.
---

# RB1 Studio

## Who and what
- **Robert Burns (RB1 / Robert Burns Show)**: football creator. He posts daily content and runs a weekly football class where they talk ball (the "RB1 school").
- **Funnel:** free GAMR Daily on the website (playgamr.com/daily) → GAMR app → **paid subscription**. A "subscriber" = a **paying app user**. Free web players are the top of the funnel and the leading indicator; at typical freemium conversion (~2–5%), 1M paid needs roughly 20–50M free players.
- Content CTAs point to the **free daily** (no friction); the game itself does the upgrade pitch.
- **Goal: 1,000,000 paid GAMR subscribers in 6 months** (set Dec 2026, so by about June 2027). **Baseline: 54 subscribers on Dec 18, 2026.** That means growing about 5× every month (doubling roughly every 13 days). Monthly checkpoints: ~280 (Jan 18), ~1,400 (Feb 18), ~7,400 (Mar 18), ~38K (Apr 18), ~195K (May 18), 1M (Jun 18). Compare against the checkpoint whenever growth comes up. Content is the funnel: judge every video by whether it sends people to playgamr.com/daily, not just by views.
- **GAMR (Play GAMR / GAMR Daily)**: Robert's football IQ game, on the web at **playgamr.com/daily** and as an app.
  - **Daily:** 5 snaps per day, one QB rating. Max rating is **158.3**, the same as the NFL passer rating.
  - **Gameplay:** 3D field. Read the defense (front + coverage), pick your receiver (numbered 1–4, C = RB), choose bullet or lob, beat the pocket clock. Results are graded ("Perfect dime +22 yds", "Picked off", IQ check, release time), and there's a rewind ("Read it again").
  - **Practice mode:** opponents (e.g. GAMR vs Pacific), real play calls (e.g. "Snag / Spacing · Gun Bunch Right"), receiver assignments with route art.
  - **GAMR showcase clips are saved in the skill:** `assets/gamr_clips/` (Who's Open ×3 music beds, On the Clock 9:16 + 16:9, Read It Again 9:16 + 16:9). Read `assets/gamr_clips/catalog.md` for beat timings and which clip goes where.
  - Tagline style: "Can you read the defense? Five snaps. One QB rating. Play free."
- Business priority: GAMR subscribers are the goal; Shorts/Reels reach is the funnel. Most videos should teach or test a football read and end on a GAMR action ("Comment your rating", "Play today's 5 snaps").
- **Muse** is Meta's AI assistant app, connected to Instagram. Robert uses it for in-Instagram jobs (captions, replies). Data pulls, verified scripts, edits and this playbook stay here.

## Signature format: "I mapped out every…"
- Hook formula: "I mapped out every [players/passes/recruits] [born in X / from Y] to see [which part / who / what] produces the most."
- 9:16, ~60–80s, about 150–210 spoken words.
- Beats: hook → the big number → the leader → **the twist** (small town, per-capita, team that's missing them) → star names with places → closing question ("Comment your state, I'll map it next").
- Every script needs a twist a viewer would repeat. Predictable answers (e.g. "short passes complete most") must be flipped with a second stat.
- Delivered as a read-off script: **bold** = punch, … = beat, (pause) = breath, plus a pronunciation table and a fact sheet.

## Daily five
- Five new scripts every day, saved to `RB1/Scripts_To_Record/Daily/YYYY-MM-DD_Daily_Five.md`.
- Mix: 2–3 birthplace or region maps (states, cities, area codes, schools), 1 analytics map (nflverse play-by-play), 1 culture or crossover topic, and 1 GAMR tie-in (teach a read → "play GAMR Daily").
- Don't repeat a topic already in `RB1/Published/` or `RB1/Scripts_To_Record/`.

## Accuracy rules (non-negotiable)
- Every number comes from data pulled that day, never from memory. Show the counting rule (born vs hometown, roster date, what's excluded).
- Birthplace: prefer the Wikipedia/Wikidata birthplace; ESPN `birthPlace` is often a hometown. Match by **name + team** (watch duplicate names like DeVonta Smith). Exclude conflicts instead of guessing.
- Sources:
  - ESPN roster API: `site.api.espn.com/apis/site/v2/sports/football/nfl/teams/{id}/roster`, team ids 1–30, 33, 34. Has headshots.
  - nflverse play-by-play: `github.com/nflverse/nflverse-data/releases/download/pbp/play_by_play_{season}.parquet`
  - Wikipedia roster templates and Wikidata.
- Respect site blocks and rate limits: no 247Sports, PFR, MaxPreps, On3 or Pexels scraping; Wikimedia only with UA "rb1-research/1.0 (data video)" and slow pacing.
- Faces only from captioned or official sources (ESPN headshots, Wikidata P18, user-supplied). Never identify people by face.
- No copyrighted music or game film in edits. User clips are muted under the VO and must not change pacing. Credit CC images in `Data/credits.md`.

## Look and edit pipeline
- Colors: gold #FDCB29, white #FDFDFD, black #070707. Fonts: Archivo Italic 900 + JetBrains Mono.
- "The video can't be static, forever moving." Faces as pins from the first frame. Flash cuts, camera flights, motion blur, shakes, yellow-keyword captions.
- Pipeline:
  1. Script.
  2. Robert records (WAV + transcript).
  3. Cut retakes, fade breaths, then apply the studio vocal chain (see "Voice edit" below).
  4. Playwright + d3 animation keyed to word timestamps.
  5. SFX: max 4 RB1 pack hits.
  6. Mux at −14 LUFS.
- Library: `RB1/Published/NN_Name/{FINAL,Script,Captions,Data}`.

## OFFICIAL AUDIO RECIPE (locked Dec 21 2026: Robert: "this audio IS PERFECT")
The reference is the Utah Starters video (`RB1/Published/32_Utah_Starters_Hometowns`). Every VO goes through these steps in this order, with no extras:
1. Cut retakes and assemble (`cut_takes_example.py` style; refine edges to -42 dB, 15 ms fades, 0.26–0.34 s gaps).
2. **Match-EQ to Robert's reference voice:** first `ffmpeg -i assets/voice_ref/rb1_voice_ref_miami_raw.flac -ac 1 -ar 48000 ref.wav`, then `python3 scripts/matcheq.py ref.wav assembled.wav asm_m.wav 6`. This matches the recording's long-term tone to the reference voice (1/3-octave, clipped to ±6 dB), so any mic or room comes out sounding like the same studio voice.
3. **Studio chain** (the exact ffmpeg string in step 3 below; never change it).
4. **Fade breaths:** `scripts/debreath.py`.
5. **Tighten pauses:** `scripts/tighten.py vo_db.wav vo.wav`. Silences quieter than -27 dB and longer than 0.25 s are cut down to 0.30 s.
6. Re-transcribe `vo.wav` and use it for the animation cues. Mux with two-pass linear loudnorm at -14 LUFS / -1.5 dBTP, AAC 256k **stereo**. Check that both channels read the same in volumedetect.
- **Check the raw recording first.** Measure noise in the gaps vs. speech. Utah measured 55 dB apart (fine). Louisiana take 02 was only 26 dB apart, with a 100–250 Hz hum. Only when the gap is under ~35 dB, run `scripts/denoise.py vo.wav vo_dn.wav 0.85` on the finished VO, then matcheq it to `rb1_voice_ref_miami_chain.flac` (max 4) and loudnorm it. That keeps the length identical, so the picture doesn't change. Tell Robert his recording setup was the cause.
- **NEVER** use dereverb (WPE or spectral), a gate or an expander. Robert called the result "horrible, far."
- Recording tip for Robert: record like the Utah take, about a fist from the mic with AC and fans off.

## Voice edit (default on every VO, approved Dec 18 2026)
1. **Transcribe** with `scripts/transcribe.py` (faster-whisper medium, word timestamps; `pip install faster-whisper`, models are cached).
   Usage: `python3 transcribe.py in16k.wav words.json`
2. **Cut every retake and stumble.** Read the whole transcript and keep the cleanest full read of each line.
   - Check suspicious spots by re-transcribing that window with the `small` model. Hidden doubles happen (e.g. "built by football players to help you" said twice).
   - Assemble the kept pieces with trimmed silences, using `scripts/cut_takes_example.py`: onset/offset at -44 dB, 15 ms fades, 0.15–0.6 s gaps.
   - Then re-transcribe the assembled VO. The animation cues use those indices.
3. **Studio chain** (ffmpeg, run on the assembled WAV):
```
adeclip,highpass=f=75,lowpass=f=16500,afftdn=nf=-50:nr=12:tn=1,bass=g=1.5:f=120:w=0.6,equalizer=f=300:t=q:w=1.1:g=-2.5,equalizer=f=4200:t=q:w=1:g=2.5,treble=g=2:f=12000:w=0.6,deesser=i=0.5:m=0.5:f=0.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=100:makeup=3,acompressor=threshold=-14dB:ratio=2:attack=2:release=50,alimiter=limit=0.89:level=false,loudnorm=I=-14:TP=-1.5:LRA=6
```
   - Stage order: clip repair → HPF 75 / LPF 16.5k → denoise → +1.5 dB warmth at 120 Hz → −2.5 dB boxiness at 300 Hz → +2.5 dB presence at 4.2 kHz → +2 dB air at 12 kHz → de-ess → 2-stage compression → limiter → −14 LUFS.
   - Don't use a gate or expander: it chops word tails.
4. **Fade breaths** with `scripts/debreath.py`: `python3 debreath.py vo_chain.wav vo.wav`.
   - Run it *after* the chain, so compression can't bring breaths back.
   - It finds non-speech regions ≥120 ms (low voiced energy, not a fricative next to speech) and ducks them −16 dB with 25 ms fades.
   - Target: breaths 30–40 dB under speech. Leave a trace of the very first inhale so the opening sounds natural.
5. **Final mux:** use two-pass loudnorm (linear) to −14 LUFS / −1.5 dBTP, AAC 256k **stereo** (`-ac 2`, voice centered so both speakers play it; never ship mono). Verify with `ebur128` (aim for −14 ±0.5 LUFS).
   - SFX bed: whooshes on camera moves, pops on cards, max 4 RB1 pack hits. Keep pack hits off the VO words; put them in gaps, e.g. the fahhh after the punchline.
   - GAMR clip audio is always muted.

## Captions
- **RULE (Robert, Dec 2026): every caption starts with "Follow @rb1school"** as its first line. Then the hook with the number, a question that starts an argument, and the GAMR comment CTA.

- **Birthplace check:** ESPN often lists a hometown. Before any birthplace count, apply `rb1/edits/globe_sweep/data/birth_fix.json` (players born abroad that ESPN/Wikidata place in a U.S. state).
- Recruiting CTA (Robert, Jan 2027), second line after the follow line: "Comment LINK to get your FREE recruiting GAMR link. It helps you connect with coaches, share your highlights and more to help you get recruited."

## Satellite videos ("How many players are at X's latitudes?") and their covers
- 40 s 9:16 globe videos with no voiceover. **Sound: effects only, NO music (Robert, Dec 2026).** The code, data and instructions are in `rb1/edits/globe_sweep/` (start with its README).
- **RULE (Robert, Dec 2026): every satellite video ships with a cover photo.** Make it without being asked and deliver the video and cover together. The video isn't finished until its cover is.
- Look: signature black background (never white), bold white line, gold serif italic line, one gold 3D object built from that video's real data, and a "from → to" pill. Same layout every time, so the grid reads as a series.
- **Faces (Robert, Dec 2026):** show 5-6 player faces per area, never just one, unless the area really has fewer. Use the `crews` rows in `episodes.py`: ESPN headshots, each with a gold curved line that draws itself down to the birthplace (never straight white lines; no crossing lines) and an "AREA + count" label.
- 1080x1920 JPG, with everything inside the centre 3:4 crop that the Instagram grid shows. Build steps are under "Covers" in the README.

## GAMR in every video
- Every map Short ends with a 2–3s app cameo after the payoff: the end card from `assets/gamr_clips/08_original_whos_open_12s_9x16.mp4` (8.7–11.5s) or the "Your turn" card from 09 (7.5–10s). Muted under the VO, with the CTA "Play today's 5 snaps free — playgamr.com/daily".
- On 1–2 football-IQ videos a day (coverages, the pass map, reads), weave the clip in mid-video instead. Use 10 "Read It Again", 1.4–10.8s.
- **Comment-keyword CTA (approved Dec 19 2026):** "If you want football IQ like theirs… comment **GAMR**… and I'll send you the link to train it free. And follow so you can tell me which team to map next."
  - Bridge into it from a football-IQ fact in the data (e.g. transfers learning a new playbook).
  - It needs an Instagram auto-DM (Meta automation or ManyChat, keyword GAMR → playgamr.com/daily). On YouTube and TikTok, pin the link in a comment instead.
- Never put a full app segment mid-video in a birthplace or map Short, because it hurts retention.

## Open questions to keep current
- Whether GAMR has a trackable link or promo code per video, to see which videos convert.
