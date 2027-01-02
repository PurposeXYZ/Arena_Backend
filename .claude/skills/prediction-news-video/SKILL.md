---
name: prediction-news-video
description: Make a cinematic "I simulated [topic] in [year], one million times" news-broadcast video, with dated headlines, odds boxes, a live ticker, particle 3D scenes that burst into dust, and a recap board. Use when the user asks for a prediction video, "the future of X in 2027/2028", "simulate next season", or "same style as the 2027 video". Renders 16:9.
---

# Prediction News Video

Worked example: `rb1/edits/football2027/` ("Football in 2027", 65s, Jan 2 2027).
For RB1 videos, load `rb1-studio` too: its accuracy rules and GAMR end card apply.

## The format (from the reference video)
- **Hook, 0-4s:** "I simulated [topic] in [year]. One million times." The counter climbs to 1,000,000 on the word "times".
- **14-18 dated headlines, 2-5s each, in calendar order.** One short spoken sentence each. Say the month only when it changes.
- **Dry asides** after a few of them: "Yes. The Bills." / "Somebody bet on it."
- **Lower third:** date block, location tag, headline, odds box, market odds box, one-line BASIS with a checkable fact.
- **Ticker** with real numbers from the simulation, moving the whole time.
- **One 3D idea per headline** that changes on the key word: the table breaks, last place jumps to first, the bar passes the record.
- **Dust transition** of about 0.7s between every scene.
- **Finale:** the biggest long shot, with the music dropped down to a heartbeat.
- **Recap board:** every headline with its odds, plus the average number expected to hit. Hold 4s or more so people can screenshot it.

## Story mix
About a third likely (60%+), a third coin flips, a third long shots (under 12%). Include one result where the model disagrees with the betting favorite. Always cover what viewers ask for: champion, MVP, No. 1 pick, highest paid, Heisman, No. 1 high school player, a breakthrough.

## Steps
1. **Research today's facts** (ESPN API, Polymarket `gamma-api`, Kalshi `trade-api/v2`, web search). Never use memory for records, rosters or odds.
2. **Simulate** with `sim/`. `pull.py` gets games, `sim.py` fits ratings and plays the bracket, `joint.py` runs every headline together 1,000,000 times. Update the headline list and every hard-coded probability.
3. **Fact sheet:** mark each number as simulated or judgment. Copy the layout of the example's `FACT_SHEET.md`.
4. **Voice:** edit the lines in `audio/vo.py` (stock Kokoro voice; never clone anyone). Use Robert's recording instead if he supplies one. Make `v16.wav` (`ffmpeg -i vo_raw.wav -ar 16000 -ac 1 v16.wav`), run `asr.py` for word times (`w.json`) and read the transcript for mispronounced names. The transcript can hide a bad vowel, so also print the phonemes of every name (`k.tokenizer.phonemize(name,'en-us')`). Fix with a spoken spelling in `SAY` in `vo.py`: Caleb is "Kaylub", GAMR is "Gamer".
5. **Scenes:** one entry per headline in `engine/scenes.js`, in voice order. Timed hits are in `K` in `main.js`. Widescreen positions are in `WD`, anchor scenes in `AS`, tints in `TN`, stadium scenes in `SF`. Headline text is in `mkdata.py`.
6. **Check stills first:** `node render.cjs "3.5,7.9,14.9" 0 0 test`, at least one per scene plus two mid-transition. Put them next to the reference.
7. **Score first:** `mix.py`, then `ln.sh` (-14 LUFS, stereo), then `env.py` (mouth movement and video length).
8. **Render and mux:** `bash b.sh`, `bash go.sh` (4 workers, 10-15 minutes). It resumes if stopped. Then `ffmpeg -framerate 30 -i wide/%05d.jpg -i ../tts/final.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k out.mp4`.

Setup: `npm i three esbuild`, `pip install kokoro-onnx soundfile scipy faster-whisper`, Kokoro files `kokoro-v1.0.onnx` and `voices-v1.0.bin`. Work in a scratch folder laid out as `r/` (engine), `tts/` (audio), `d/` (sim): `mkdata.py` reads `../d/sim.json`. Copy `cue.json` and `w.json` from `tts/` to `r/`. Extract the GAMR end card frames to `r/gamrw/` (16:9).

## Aspect ratio
16:9 only for now. A 9:16 version needs its own HUD layout and staging.

## The look (match it exactly; do not swap in RB1 gold or Archivo)
Coordinates are at 1280x720; `main.js` draws them x1.5.
- **Font:** Barlow Condensed (`engine/bf/`): Black for headlines and 3D text, Bold/Medium for small text.
- **Colors:** red #D60C14, dark red #A50A10 (year strip), off-white #FBFAF6, navy #0A1230, amber #F5B52A (odds, BASIS), green #2FD6A3 (Kalshi), blue #5B8CFF (Polymarket).
- **Lower third:** red date block x43-174, navy kicker tab, white headline bar y557-635, navy odds boxes to x1237 with a thin progress line, navy BASIS strip. The old card wipes off left to right, then the new bar wipes on, the text fades in and the odds count up.
- **Hook bar:** white with a red left edge. The counter is black, then red at 1,000,000.
- **Bottom:** black ticker with a red label, then a J-F-M-A... timeline that fills blue to the headline's date.
- **Top right:** red "2027" + white "AI SIMULATION", "MADE [date]".
- **World:** pure black void with slow floating motes. No beams, haze or crowd. Football scenes add white stadium ring lines and green stippled turf with glowing yard lines. Other scenes get a faint grid floor.
- **Surfaces:** heavy per-pixel stipple, glowing rim. 3D text has a frosted face and a thick bright outline.
- **Transition:** a full-frame cream dust smear (in the `fin` shader), not loose sparkles.
- **Anchor:** lip-synced 3D newsreader (`anchor.js`), large and centered in the hook, at left in about every other scene (`AS` in `main.js`; objects shift right automatically). Use a female voice to match her.
- **Board:** red "2027, IN N HEADLINES" bar, two columns of navy rows, amber odds.

## Lessons
- When a reference video is supplied, copy its look first. The first version used RB1 gold, stadium beams and no anchor, and was rejected.
- Keep players and props beside the 3D words, not in front of them, and keep words clear of the top-right tag.

## Assets and licenses
- `anchor.glb`, `suit.*`, `hair.*`: MakeHuman/MPFB, CC0. `anchor_fit.py` shows how the blazer and hair were fitted. Barlow Condensed: OFL. `lipsync-en.mjs`: TalkingHead, MIT (`LICENSE-lipsync.txt`).

## Honesty rules
- Say on screen that it is an AI simulation, with the date it was made.
- Only claim what was run. If an odds number is a judgment call, the fact sheet says so.
- No real faces or team logos. Use helmets, numbers, colors and objects.
- High school players: public ranking and commitment only.
- No crime, injury or death predictions about a named person.
