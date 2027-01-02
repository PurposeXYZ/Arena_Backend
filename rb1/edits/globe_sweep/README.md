# Globe Sweep format ("Same latitudes as ___")
Music-only 9:16 Short, no voiceover. A state outline stays pinned to the screen while the Earth spins under it;
spikes rise and the counter climbs as each birthplace crosses the centre line.
Reference: samoj97 "Who Lives At The Same Latitudes As Brazil?" (36 s).

## Beats
| Time | Beat | Job |
|---|---|---|
| 0-5 s | Title + counter already running, first star | Hook readable on frame 1 |
| 5-11 s | Sweep west, then "Every place between these two lines..." | Explains the rule after curiosity is set |
| 11-21 s | Fast spin over near-empty world | Tension: counter barely moves |
| 21-33 s | Slow pass over the densest region | Payoff: counter explodes |
| 34-38 s | Big number, one repeatable fact, histogram, sources | Screenshot / share frame |
| 38-40 s | Follow + comment keyword | CTA, then loops to the hook |

## Episode 1: Texas (data pulled Dec 25 2026)
- 1,305 of 2,539 players (51%) born between 25.84 N and 36.50 N. Outside the US: 3 (Matsuzawa, Iosivas, Hamilton).
- Pool: ESPN rosters incl. practice squad/IR (2,613). 6 have no usable birthplace; 68 dropped because Wikidata and ESPN
  disagree on whether they are inside the band. Counting all 68 as outside still gives 50.06%.
- Iosivas kept after a manual check (born in Japan, raised in Honolulu).
- Miami city (25.77 N) is just SOUTH of the line, so its 27 players are not counted.

## Episodes 2-4 (same pull, Dec 25 2026)
| Episode | Count | Share | If every disputed/unlocated player is outside | Twist |
|---|---|---|---|---|
| South Carolina x NFL | 650 of 2,525 | 26% | 24.9% | Strip ~220 miles tall, 0 players overseas |
| California x NBA | 293 of 505 | 58% | 55.3% | More than everywhere else on Earth combined |
| Idaho x NHL | 392 of 856 | 46% | 45.0% | Nobody in the NHL was born in Idaho |

All 50 states x NFL/NBA/MLB/NHL: `data/state_x_sport_rankings.csv` (disputed birthplaces dropped per state).

## Episode 5: Massachusetts x all five leagues (pulled Dec 26 2026)
- 474 of 5,373 (8.8%): NFL 242, MLB 83, NHL 76, NBA 51, WNBA 22. Massachusetts itself 57; Illinois 124, Michigan 119 (inside the lines).
- 34 dropped for disputed birthplaces, 30 with no findable birthplace. Two of those 30 may belong in the band but are unconfirmed:
  Raquel Carrera and Alicia Florez (WNBA, Spain). So never write an exact "overseas" number in a caption.
- `fill.py` looks up players ESPN has no birthplace for; `combo.py` builds a multi-league episode (league-coloured stacked spikes, live tally).

## Episode 6: Alabama x NFL (pulled Dec 26 2026)
792 of 2,525 (31%); 30.3% if every disputed player is outside. Georgia 191, Texas 158, California 126, Alabama 82, overseas 0.
Build one episode only: `python3 src/episodes.py al_nfl`.

## Episode 7: Nevada x D1 college football (pulled Dec 27 2026)
- 11,095 of 26,333 (42%) across all 266 FBS + FCS teams. Ohio 1,057, North Carolina 867, Pennsylvania 837; Nevada 162; overseas 6.
- ESPN's college "birthPlace" is the listed HOMETOWN, so college videos say "from", never "born".
- `cfb.py` pulls every D1 roster, `cfb_geo.py` locates hometowns (needs GeoNames `US.txt` in `gn/` for townships; without it about 700 players go missing).

## Episode 8: Kansas x NFL (rosters pulled Dec 28 2026)
- 437 of 2,564 verified (17%); 44 disputed left out, 6 unlocated. Maryland 73, California 69, Missouri 48, Ohio 45; Kansas 21.
- Overseas 1: George Karlaftis (Athens, hand-checked), who plays for Kansas City.
- `st10.py` now assigns states with detailed borders. The old 50m borders put St. Louis in Illinois and Cincinnati in Kentucky. End cards corrected: California NBA (Illinois 12, Ohio 15), Alabama (Georgia 192, Texas 157), South Carolina (Georgia 174, Texas 121). Totals were never affected.

## Episode 9: Georgia x NFL (rosters pulled Dec 28 2026)
- 742 of 2,533 verified (29%); 75 disputed left out, 6 unlocated. Georgia 193 leads its own strip; Texas 142, California 125, Alabama 82. Overseas 0.
- `episodes.py` now fixes same-name towns (Smael Mondon Jr.: Dallas GA, not Dallas TX).

## Episode 10: Florida x NFL (rosters pulled Dec 28 2026)
- 430 of 2,568 verified (17%); 40 disputed left out, 6 unlocated. Florida 223 (more than the rest of the strip combined), Texas 119, Louisiana 63. Overseas 1: John Metchie III, born in Taipei (hand-checked; ESPN lists Canada).
- "Florida 223. Georgia 193." compares both full states with the same rules and the same day's data.
- `crews` can also count part of a state: `('Florida',lat0,lat1)` or one town: `('place','Houston','Texas')`. North/Central/South Florida split at 29.25 N and 27 N.

## State tour: NFL players + draft picks, every state (rosters pulled Dec 29 2026)
- The globe flies over every state (`engine_draft.html`, 49 s). Order, hold times and camera heights are in `ORDER`, `HOLD`, `FAST` and `ST`.
- Data: `src/draft.py` -> `web/ep_draft.json`. Current rosters + practice squads by birth state; draft picks from nflverse `players.csv` (saved as `data/nflv_players.csv`, not committed).
- 2,468 counted (154 left out because sources disagree on the state, 6 unlocated). 2,389 in the 50 states + D.C., 1,558 of them drafted. TX 260/172, FL 225/152, CA 222/136, GA 192/137. Maine and Vermont are 0 in both sources.
- Florida and California are close enough that the disputed players could swap them.
- Steps: draft.py, `EP=draft node src/render.cjs web still_draft 60 rev`, `audio_draft.py 49 38.8` (duration, TE as printed by the page), `all.sh draft`, encode.

## Episode 11: Mississippi x NFL (rosters pulled Dec 31 2026)
- 802 of 2,543 verified (32%); 80 disputed left out, 6 unlocated. Georgia 195, Texas 156, California 130, Alabama 81, Louisiana 57, Mississippi 49. Overseas 0.
- Left out of Mississippi: Ethan Bonner (Meridian vs The Woodlands TX), Parker Washington (Starkville vs Sugar Land TX), Dee Eskridge (Winona vs Bluffton IN). Jeffery Simmons was born in Louisiana and raised in Macon MS, so counts for Louisiana.
- New helpers: `src/scout.py <State> <lat0> <lat1>` (who is in a strip) and `src/pre.sh <id> <CoverName> "<times>"` (data, sound, cover and stills in parallel).

## World tour: NFL players born outside the U.S. (rosters pulled Jan 2 2027)
- 116 players, 37 places. Canada 24, Nigeria 21, Australia 12, Germany 7, UK 5, Jamaica 4, Japan 4. American Samoa (8) and Puerto Rico (1) are U.S. territories and shown but not counted.
- `src/world.py` holds the hand-settled birthplaces (`FIX`), the ones left out (`OUT`) and the order. Needs `data/foreign_list.json` (Wikipedia list of foreign-born NFL players) and `web/world10.json` (world-atlas countries-10m). Map: `hi.sh world_s -46 12` plus `t_*_-90.jpg`.
- **ESPN and Wikidata sometimes give a hometown as the birthplace.** 16 players counted in a U.S. state in the earlier videos were born abroad (`data/birth_fix.json`): e.g. Laken Tomlinson (Jamaica, was Illinois), Jermaine Eluemunor (England, was New Jersey), Javon Kinlaw (Trinidad, was South Carolina). Apply these fixes before the next state count.
- Not settled, left out: Anthony Lucas (Haiti or Florida). Town unknown, so the pin is approximate, where `town` is blank in the CSV.

### Fills dropping out
Four browsers with full-size tiles for the whole planet run the machine out of memory, and country fills vanish with no error. The world scene uses 1152 px tiles (`tex/sm_*`). Before a full render run `redtest.sh <id> <TE>` (four browsers, every stop); after it run `redchk.py <id> <TE>` on the frames.

## Face rows (default from episode 8 on)
`crews=[[label, [states], t0, t1, [up to 6 names]], ...]` in `episodes.py` replaces the single-star `chips`. `[None]` = overseas. The build fails if a name isn't in the strip, isn't in that state or has no headshot. Hold the globe ~2.4 s per area and set `K` so the centre line crosses the area as its faces appear.

## Sound: effects only, no music
`audio.py <id> <semitones> <bpm>` writes `fx_<id>.wav`: counter ticks, overseas chimes, risers and impacts. Mux it with `-af volume=-1dB`, not loudnorm (sparse effects get pumped up); expect about -20 LUFS. The old beat only comes back with a 4th argument, `music`.

## Covers (REQUIRED: every video in this format ships with one)
House look: near-black background, white bold line, gold Instrument Serif italic line, one 3D object, "from -> to" pill. Never a white background.
- Gold columns are the video's own players from that state (Idaho is flat because it has 0 NHL players).
- Add the episode to `A` in `src/cover_data.py`, run it, then `bash src/covers.sh <id>` (2160x3840 PNG; export 1080x1920 JPG). Finished covers are in `covers/`.
- All text and art stay inside the centre 3:4 crop (y 240-1680) that the Instagram grid shows.

## New episode (any state, any sport)
1. Pull: `wd.py` + `geo.py` + `tx.py` (NFL), `sports.py` (NBA/MLB/NHL), then `rank.py` for the state x sport table.
2. Add one entry to `EP` in `episodes.py`: state, league, spin direction, timeline `K` (seconds, degrees travelled), star chips, captions, fact.
   Spin so the dense region comes LAST (east-coast states spin east, others west).
3. Read the "disputed" and "overseas" lists from `pick.py` by hand before writing any "just N players" caption.
4. `hi.sh` (map strip), `EP=<id> node render.cjs web fr_<id> 60 <part> 4` for parts 0-3, `audio.py <id> <semitones> <bpm>`, then mux.

`web/engine.html` is the reusable page. `web/index.html` is the original Texas-only version.
