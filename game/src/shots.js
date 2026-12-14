// shots.js — staged mornings for screenshots (?shot=cover|cast|shop|summary).
// Each staging sets the real game state the way play would reach it, so the
// screenshots are honest renders of the game's own code.

import { SPECIES, VIEW } from './config.js';

function species(id) { return SPECIES.find((s) => s.id === id); }

function morningLog(state) {
  state.log = [
    { name: 'Kembung', kg: 0.6, price: 17000, rarity: 1, spot: 'Teduh Bakau', timeMin: 372, sold: true },
    { name: 'Bandeng', kg: 1.4, price: 48000, rarity: 1, spot: 'Teduh Bakau', timeMin: 404, sold: true },
    { name: 'Baronang', kg: 0.9, price: 47000, rarity: 2, spot: 'Bangkai Perahu', timeMin: 441, sold: false },
    { name: 'Kerapu', kg: 2.6, price: 247000, rarity: 2, spot: 'Bangkai Perahu', timeMin: 486, sold: false },
  ];
  state.best = state.log[3];
  state.wallet = 105000;
  state.earnedToday = 65000;
  state.casts = 7;
}

export function applyShot(state, name, helpers) {
  const { splash, say } = helpers;
  if (name === 'cover') {
    // Mid-fight: a red snapper on a taut line, tension in the green,
    // four catches already counted in the log.
    morningLog(state);
    state.timeMin = 8 * 60 + 40;
    state.spotIndex = 1;
    state.phase = 'reel';
    const kakap = species('kakap');
    state.hooked = {
      species: kakap, kg: 3.8, price: 334500, rarity: 3,
      x: 742, y: VIEW.surfaceY + 118,
      dist: 406, startDist: 560, tension: 68,
      surgeT: 2.4, surging: false, slackT: 0, fightPhase: 1.2,
    };
    state.bobber = { x: 896, y: VIEW.surfaceY, landed: true, sweet: true };
    splash(742, VIEW.surfaceY, 20);
    splash(896, VIEW.surfaceY, 8);
    say('Kena! Kakap Merah melawan — tahan untuk menggulung, lepas saat ia melawan!');
  } else if (name === 'cast') {
    // Charging a cast at the deep channel, power near the golden zone.
    morningLog(state);
    state.timeMin = 6 * 60 + 55;
    state.spotIndex = 2;
    state.phase = 'power';
    state.power = 0.7;
    state.powerDir = 1;
    say('Tahan… lepas di zona emas untuk jantung Alur Dalam!');
  } else if (name === 'shop') {
    // The market stall: bucket to sell, gear to upgrade.
    morningLog(state);
    state.timeMin = 9 * 60 + 20;
    state.spotIndex = 1;
    state.phase = 'shop';
    state.gearTier = { rod: 1, line: 0, lure: 1 };
    say('Toko Pasar Pagi — jual ikanmu, naikkan perlengkapan.');
  } else if (name === 'summary') {
    // Noon bell: the whole morning counted and graded.
    morningLog(state);
    state.log.push(
      { name: 'Kakap Merah', kg: 3.8, price: 334500, rarity: 3, spot: 'Bangkai Perahu', timeMin: 520, sold: true },
      { name: 'Tenggiri', kg: 4.9, price: 372500, rarity: 3, spot: 'Alur Dalam', timeMin: 601, sold: false },
    );
    state.best = state.log[5];
    state.earnedToday = 399500;
    state.wallet = 464500;
    state.casts = 13;
    state.escaped = 2;
    state.snapped = 1;
    state.timeMin = 12 * 60;
    state.spotIndex = 2;
    state.phase = 'summary';
    say('Bel pasar siang berbunyi!');
  }
}
