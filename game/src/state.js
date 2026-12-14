// state.js — one morning at the dock: clock, wallet, log, gear, the fish
// on the line. Pure rules here; drawing and input live elsewhere.

import { DAY, GEAR, SPOTS, SPECIES, TIDES, WEATHER } from './config.js';

// Small seeded RNG so a morning can be replayed and screenshots staged.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function freshDay(seed = 20261214) {
  return {
    phase: 'aim',           // aim|power|flight|wait|bite|reel|caught|shop|summary
    seed,
    rng: makeRng(seed),
    timeMin: DAY.startMin,
    casts: 0,
    spotIndex: 1,
    power: 0,
    powerDir: 1,
    bobber: null,           // {x, y, vx, vy, landed}
    lureDepth: 0,           // 0 surface .. 1 floor, sinks after the cast
    waitT: 0,
    biteAt: 0,
    nibbleAt: 0,
    biteWindow: 0,
    hooked: null,           // {species, kg, price, x, y, dist, tension, surgeT, slackT}
    lastCatch: null,
    message: 'Pilih spot, tahan SPASI / klik untuk tenaga lemparan.',
    messageT: 0,
    wallet: 40000,
    earnedToday: 0,
    log: [],                // {name, kg, price, rarity, spot, timeMin}
    gearTier: { rod: 0, line: 0, lure: 0 },
    weatherIndex: 0,
    tideIndex: 0,
    weatherT: 0,
    escaped: 0,
    snapped: 0,
    best: null,
    ambientFish: [],
    particles: [],
    ripples: [],
    t: 0,
  };
}

export function gearOf(state, id) {
  const group = GEAR.find((g) => g.id === id);
  return group.tiers[state.gearTier[id]];
}

export function haulValue(state) {
  return state.log.reduce((sum, c) => sum + c.price, 0);
}

export function unsoldValue(state) {
  return state.log.filter((c) => !c.sold).reduce((sum, c) => sum + c.price, 0);
}

export function sellAll(state) {
  let total = 0;
  for (const c of state.log) {
    if (!c.sold) { c.sold = true; total += c.price; }
  }
  state.wallet += total;
  state.earnedToday += total;
  return total;
}

export function buyNextTier(state, id) {
  const group = GEAR.find((g) => g.id === id);
  const next = state.gearTier[id] + 1;
  if (next >= group.tiers.length) return { ok: false, why: 'Sudah yang terbaik.' };
  const tier = group.tiers[next];
  if (state.wallet < tier.price) return { ok: false, why: 'Uang belum cukup — jual dulu hasilmu.' };
  state.wallet -= tier.price;
  state.gearTier[id] = next;
  return { ok: true, tier };
}

// Which species takes the bait: spot taste, weather, tide and lure all
// bend the odds, so where and when you cast is a real decision.
export function rollSpecies(state) {
  const spot = SPOTS[state.spotIndex];
  const lure = gearOf(state, 'lure');
  const weather = WEATHER[state.weatherIndex];
  const weights = SPECIES.map((sp) => {
    const rarityBoost = Math.pow(lure.rarity * weather.rarity * spot.rarity, sp.rarity < 0.6 ? 1 : 0.25);
    return sp.rarity * sp.spots[state.spotIndex] * rarityBoost;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = state.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollCatch(state, species) {
  const [lo, hi] = species.kg;
  // Weight leans small; a perfect cast into the spot's heart leans big.
  const lean = Math.pow(state.rng(), 1.35);
  const kg = lo + (hi - lo) * lean;
  const price = Math.round((kg * species.priceKg) / 500) * 500;
  const rarity = species.rarity < 0.1 ? 5 : species.rarity < 0.25 ? 4
    : species.rarity < 0.45 ? 3 : species.rarity < 0.75 ? 2 : 1;
  return { species, kg, price, rarity };
}

export function recordCatch(state, hooked) {
  const entry = {
    name: hooked.species.name,
    kg: hooked.kg,
    price: hooked.price,
    rarity: hooked.rarity,
    spot: SPOTS[state.spotIndex].name,
    timeMin: state.timeMin,
    sold: false,
  };
  state.log.push(entry);
  if (!state.best || entry.price > state.best.price) state.best = entry;
  return entry;
}

export function advanceClock(state, minutes) {
  state.timeMin = Math.min(DAY.endMin, state.timeMin + minutes);
  return state.timeMin >= DAY.endMin;
}

export function shiftWeather(state) {
  state.weatherIndex = Math.floor(state.rng() * WEATHER.length);
  state.tideIndex = Math.floor(state.rng() * TIDES.length);
}

export function biteDelay(state) {
  const spot = SPOTS[state.spotIndex];
  const lure = gearOf(state, 'lure');
  const speed = spot.biteSpeed * lure.bite
    * WEATHER[state.weatherIndex].bite * TIDES[state.tideIndex].bite;
  return (2.2 + state.rng() * 3.4) / speed;
}
