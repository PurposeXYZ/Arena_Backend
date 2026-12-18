# GAMR showcase clips (official, user-supplied)

These are Robert's own GAMR promo renders and are safe to use in any RB1 edit. All are 30 fps H.264 with a music bed mixed to about -14 LUFS.
Path: `.claude/skills/rb1-studio/assets/gamr_clips/`. Stills for quick reference are in `posters/`.

| File | Size | Len | Shows |
|---|---|---|---|
| `06_bleacher_stomp_whos_open_12s_9x16.mp4` | 1080x1920 | 12s | "Who's Open" daily walkthrough. Bleacher-stomp music bed |
| `07_fourth_quarter_whos_open_12s_9x16.mp4` | 1080x1920 | 12s | Same visuals as 06. Fourth-quarter music bed |
| `08_original_whos_open_12s_9x16.mp4` | 1080x1920 | 12s | Same visuals as 06. Original bed (quieter, -15.5 LUFS) |
| `09_on_the_clock_cinematic_10s_9x16.mp4` | 1080x1920 | 10s | A correct read: lob to #1 → "Perfect dime +22 yds" → "Your turn" |
| `09_on_the_clock_cinematic_10s_16x9.mp4` | 1920x1080 | 10s | 16:9 version of 09 (YouTube long-form, X) |
| `10_read_it_again_rewind_16s_9x16.mp4` | 1080x1920 | 16s | A bad read: bullet to #2 → "Picked off" by #54 → rewind → "Watch 1" → "Your turn" |
| `10_read_it_again_rewind_16s_16x9.mp4` | 1920x1080 | 16s | 16:9 version of 10 |

## Beat timings (cut points, from scene detection)
**06/07/08 "Who's Open"**
| Time | Card |
|---|---|
| 0–2.0 | "3rd & 8. Who's open?" (receivers 1–4 + C) |
| 2.0–4.1 | "Pick your receiver." (pocket clock) |
| 4.1–6.1 | "Bullet or lob?" |
| 6.1–8.6 | "Did you see #54?" (picked off, IQ check: Cover 4) |
| 8.6–12 | End card: helmet, "Can you read the defense? Five snaps. One QB rating. PLAY FREE → playgamr.com/daily" |

Every Who's Open card carries "PLAY FREE → playgamr.com/daily" in its footer.

**09 "On the Clock"**
| Time | Card |
|---|---|
| 0–1.4 | "3rd & 8. You're the QB." |
| 1.4–4.8 | "Who's open?" / "Lob to 1." (release-time counter) |
| 4.8–6.8 | Ball flight |
| 6.8–7.5 | "First down +22 yards, perfect dime" |
| 7.5–10 | "Your turn. GAMR/DAILY. Play free" |

**10 "Read It Again"**
| Time | Card |
|---|---|
| 0–1.4 | "3rd & 8" |
| 1.4–8.2 | "Bullet to 2." → "Picked off." |
| 8.2–10.8 | Rewind, "Watch 1." |
| 10.8–13.5 | Ball flight |
| 13.5–16 | "Your turn" end card |

## Which clip to use where
- **End cameo on every map Short (2–3s):** use the end card from 08, trimmed to 8.7–11.5s (`-ss 8.7 -t 2.8`).
  - Alternatively use the "Your turn" card from 09, trimmed to 7.5–10s.
  - Place it after the payoff line, and **mute it** under the voice. Alternatively, keep its music low only if there is no VO at that point.
- **Woven in on IQ topics** (pass map, Read the Defense, coverages): use 10 in full or the "picked off → watch 1" section (1.4–10.8s). It teaches a read, so it fits mid-video. For the "Did you see #54?" moment, use 06–08 from 6.1–8.6s.
- **Standalone posts / Stories / ads:** post 06, 07 or 08 as-is, rotating the music beds to A/B test which one gets more taps on playgamr.com/daily. Use 09 for a "satisfying" cut.
- **16:9 (YouTube long-form, X, class slides):** use the 16x9 versions of 09 and 10.

## Rules
- Inside voiced RB1 Shorts, the clip's audio is **muted** (or ducked under -30 dB with no VO), and the clip must not change the VO pacing.
- Framing: these are full-frame 9:16, so either cut to the clip full screen, or show it inside a phone mockup over the map, scaled to about 0.62 with rounded corners and a gold rim.
- The CTA is always the free daily (playgamr.com/daily), never "subscribe".
- If Robert sends a newer render, add it here with the next number and keep the old one.
