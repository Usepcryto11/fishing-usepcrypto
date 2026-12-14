# Pasar Pagi di Dermaga

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Usepcryto11/fishing-usepcrypto/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Usepcryto11/fishing-usepcrypto/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entry for the make.fun bounty **Make the best fishing game**:
https://make.fun/bounty/best-fishing-game-20261213-1200

Dawn at an Indonesian harbor dock. You fish from first light until the
noon market bell: pick a spot, charge the cast into the golden zone,
read the bobber's nibble, strike on the bite, then work the reel —
hold to wind in, ease off when the fish surges, keep the tension in
the green or the line snaps / the fish slips the hook. Every catch is
counted in the log with its weight and market price; sell the bucket
at Bu Narti's stall and upgrade rod, line and bait before the bell.

## How to play

- **← → / 1–3 / mouse hover** — choose a spot: Teduh Bakau (mangrove
  shade), Bangkai Perahu (the wreck), Alur Dalam (deep channel).
  Spots, weather and tide change what bites and how rare it is.
- **Hold SPACE / mouse** — charge cast power; release in the golden
  zone to land in the heart of the spot. Too soft or too hard and the
  bait lands somewhere else.
- **SPACE / click on the bite** — the bobber dips and the "!" flashes;
  strike inside the window or the bait is stolen.
- **Hold / release while reeling** — holding winds the fish in but
  drives tension up; releasing cools the line but lets it run.
  Surging fish spike tension: let go or the line snaps. Too slack for
  too long and the fish shakes free.
- **B** — market shop: sell the whole bucket, buy a better rod
  (power + control), line (snap resistance) or bait (faster, rarer
  bites). **J** sells, **M** mutes, **R** starts a new morning.

Eight species from Kembung to the legendary Arwana Emas, each with its
own look, weight, price per kilo and temper. The day ends at 12.00
with a graded haul summary.

## Run it

Static files, no build step, no network. Serve `game/` with any static
server and open `index.html`, or open the file directly in Chrome.

`main.ts` (Node 22) is the hand-in program: it copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/src/config.js` — species, spots, gear, weather, prices
- `game/src/state.js` — the morning's state and rules
- `game/src/render-scene.js` — sky, harbor, dock, fish, line
- `game/src/render-ui.js` — HUD, meters, catch log, shop, summary
- `game/src/main.js` — game loop and input
- `game/src/audio.js` — WebAudio harbor sounds, no audio files
- `game/src/shots.js` — staged states for the screenshots

## License

MIT — see `LICENSE`.
