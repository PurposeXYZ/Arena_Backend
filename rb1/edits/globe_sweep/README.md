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

## Rebuild / new episode
Run from a work folder: ESPN rosters to `data/r{id}.json`, GeoNames `cities500`, Census places gazetteer, Natural Earth 50m
states (`data/st50.json`), then `wd.py`, `geo.py`, `tx.py`, `scene.py`, `tiles.sh`, `render.cjs`, `audio.py`.
New state: change LO/HI in `tx.py`, the state name in `scene.py`, and L0, chips, captions, cutout box and timeline `K` in `index.html`.
