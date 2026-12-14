// main.js — Pasar Pagi di Dermaga: the morning loop.
// Aim at a spot, charge the cast, read the bite, work the tension,
// fill the bucket, sell at the market stall before the noon bell.

import { DAY, SPOTS, SPECIES, VIEW, rupiah } from './config.js';
import {
  advanceClock, biteDelay, buyNextTier, freshDay, gearOf, recordCatch,
  rollCatch, rollSpecies, sellAll, shiftWeather, unsoldValue,
} from './state.js';
import {
  drawAmbientFish, drawBobber, drawBoats, drawDock, drawFish, drawLine,
  drawParticles, drawSky, drawWater, rodTip,
} from './render-scene.js';
import {
  drawBitePrompt, drawCaughtCard, drawCatchLog, drawControlsHint, drawHud,
  drawMessage, drawPowerMeter, drawShop, drawSpotCards, drawSummary,
  drawTensionMeter, shopLayout,
} from './render-ui.js';
import { ensureAudio, isMuted, sfx, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
document.body.classList.add('playing');

let state = freshDay();
let holding = false;
let shopReturn = 'aim';
let lastTs = performance.now();
let reelClickT = 0;
let gullT = 6;

function seedAmbientFish() {
  state.ambientFish = [];
  for (let i = 0; i < 15; i++) {
    const spot = SPOTS[i % 3];
    const species = SPECIES[Math.floor(state.rng() * 6)];
    state.ambientFish.push({
      species,
      x: spot.x0 + state.rng() * (spot.x1 - spot.x0),
      y: VIEW.surfaceY + 70 + state.rng() * 300,
      size: 0.55 + state.rng() * 0.75,
      dir: state.rng() < 0.5 ? -1 : 1,
      speed: 14 + state.rng() * 26,
      phase: state.rng() * 6.28,
    });
  }
}
seedAmbientFish();

function say(message) { state.message = message; }

function splash(x, y, n = 16, color = 'rgba(230,250,248,A)') {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y,
      vx: (state.rng() - 0.5) * 190,
      vy: -60 - state.rng() * 190,
      r: 2 + state.rng() * 3.4,
      age: 0, life: 0.55 + state.rng() * 0.5,
      color,
    });
  }
  state.ripples.push({ x, r: 8, age: 0, life: 1.1 });
}

function bubbles(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x: x + (state.rng() - 0.5) * 40, y: y + state.rng() * 24,
      vx: (state.rng() - 0.5) * 16, vy: -26 - state.rng() * 34,
      r: 1.6 + state.rng() * 2.8, age: 0, life: 0.9 + state.rng() * 0.7,
      color: 'rgba(200,240,245,A)',
    });
  }
}

function zoneOf(x) {
  for (let i = 0; i < SPOTS.length; i++) {
    if (x >= SPOTS[i].x0 - 26 && x <= SPOTS[i].x1 + 26) return i;
  }
  return x < SPOTS[0].x0 ? 0 : 2;
}

function startPower() {
  if (state.phase !== 'aim') return;
  ensureAudio();
  state.phase = 'power';
  state.power = 0;
  state.powerDir = 1;
  say('Tahan… lepas di zona emas untuk jantung ' + SPOTS[state.spotIndex].name + '!');
}

function releaseCast() {
  if (state.phase !== 'power') return;
  const spot = SPOTS[state.spotIndex];
  const rod = gearOf(state, 'rod');
  const center = (spot.x0 + spot.x1) / 2;
  const sweet = state.power >= 0.62 && state.power <= 0.82;
  let targetX = center + (state.power - 0.72) * 560 * rod.power;
  targetX = Math.max(372, Math.min(1232, targetX));
  const tip = rodTip(state);
  state.bobber = {
    x: tip.x, y: tip.y, fromX: tip.x, fromY: tip.y,
    toX: targetX, t: 0, dur: 0.72 + state.power * 0.35, landed: false, sweet,
  };
  state.phase = 'flight';
  state.casts += 1;
  sfx.cast();
  say(sweet ? 'Lemparan manis! Umpan menuju jantung spot…' : 'Umpan meluncur…');
}

function landBobber() {
  const b = state.bobber;
  b.landed = true;
  b.x = b.toX;
  b.y = VIEW.surfaceY;
  const zone = zoneOf(b.x);
  const chosen = state.spotIndex;
  state.spotIndex = zone;
  state.phase = 'wait';
  state.waitT = 0;
  state.lureDepth = 0;
  state.biteAt = biteDelay(state) * (b.sweet ? 0.72 : 1);
  state.nibbling = false;
  state.nibblePlayed = false;
  splash(b.x, VIEW.surfaceY, 12);
  sfx.plop();
  if (zone !== chosen) {
    say('Mendarat di ' + SPOTS[zone].name + ' — bukan spot pilihanmu. Tetap ditunggu…');
  } else if (b.sweet) {
    say('Plop! Tepat di jantung ' + SPOTS[zone].name + '. Ikan cepat datang…');
  } else {
    say('Plop di ' + SPOTS[zone].name + '. Tunggu sambaran, baca pelampungnya…');
  }
}

function hookFish() {
  if (state.phase !== 'bite') return;
  const species = rollSpecies(state);
  const caught = rollCatch(state, species);
  if (state.bobber && state.bobber.sweet) caught.kg *= 1.12;
  caught.price = Math.round((caught.kg * species.priceKg) / 500) * 500;
  const spot = SPOTS[state.spotIndex];
  state.hooked = {
    ...caught,
    x: state.bobber.x,
    y: VIEW.surfaceY + 90 + spot.depth * 190,
    dist: Math.max(120, state.bobber.x - 336),
    startDist: Math.max(120, state.bobber.x - 336),
    tension: 46,
    surgeT: 1.6 + state.rng() * 1.6,
    surging: false,
    slackT: 0,
    fightPhase: state.rng() * 6.28,
  };
  state.phase = 'reel';
  splash(state.bobber.x, VIEW.surfaceY, 22);
  bubbles(state.hooked.x, state.hooked.y, 12);
  sfx.hook();
  sfx.splash();
  say('Kena! ' + species.name + ' melawan — tahan untuk menggulung, lepas saat ia melawan!');
}

function endCast(message, sound) {
  state.hooked = null;
  state.bobber = null;
  holding = false;
  if (sound) sound();
  const noon = advanceClock(state, DAY.castMinutes);
  if (state.casts % 3 === 0) shiftWeather(state);
  if (noon) {
    state.phase = 'summary';
    sfx.bell();
    say('Bel pasar siang berbunyi!');
  } else {
    state.phase = 'aim';
    say(message);
  }
}

function landCatch() {
  const hooked = state.hooked;
  const entry = recordCatch(state, hooked);
  state.lastCatch = { ...hooked, entry };
  splash(330, VIEW.surfaceY - 30, 30);
  sfx.caught(hooked.rarity >= 4);
  state.hooked = null;
  state.bobber = null;
  holding = false;
  advanceClock(state, DAY.castMinutes);
  if (state.casts % 3 === 0) shiftWeather(state);
  state.phase = 'caught';
  say(entry.name + ' ' + entry.kg.toFixed(1) + ' kg masuk ember! Nilai ' + rupiah(entry.price) + '.');
}

function press() {
  ensureAudio();
  if (state.phase === 'aim') startPower();
  else if (state.phase === 'bite') hookFish();
  else if (state.phase === 'caught') {
    if (state.timeMin >= DAY.endMin) {
      state.phase = 'summary';
      sfx.bell();
    } else {
      state.phase = 'aim';
      say('Spot mana lagi? Ember: ' + state.log.length + ' ekor, ' + rupiah(unsoldValue(state)) + ' belum dijual.');
    }
  } else if (state.phase === 'summary') restart();
}

function release() {
  if (state.phase === 'power') releaseCast();
}

function openShop() {
  if (!['aim', 'caught', 'wait'].includes(state.phase)) return;
  shopReturn = state.phase === 'wait' ? 'aim' : state.phase;
  if (state.phase === 'wait') { state.bobber = null; }
  state.phase = 'shop';
  holding = false;
  say('Toko Pasar Pagi — jual ikanmu, naikkan perlengkapan.');
}

function closeShop() {
  state.phase = shopReturn === 'caught' ? 'caught' : 'aim';
  if (state.phase === 'aim') say('Kembali ke dermaga. Pilih spot, tahan untuk tenaga lemparan.');
}

function restart() {
  const seed = (state.seed * 31 + 7) >>> 0;
  state = freshDay(seed);
  seedAmbientFish();
  holding = false;
  say('Subuh baru di dermaga. Pasar menunggu ikan segarmu!');
}

function update(dt) {
  state.t += dt;

  for (const f of state.ambientFish) {
    f.x += f.dir * f.speed * dt;
    if (f.x > 1252) { f.x = 1252; f.dir = -1; }
    if (f.x < 364) { f.x = 364; f.dir = 1; }
    if (state.rng() < dt * 0.05) f.dir *= -1;
  }
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.color.includes('200,240') ? -14 : 520) * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const r of state.ripples) { r.age += dt; r.r += 46 * dt; }
  state.ripples = state.ripples.filter((r) => r.age < r.life);

  gullT -= dt;
  if (gullT < 0) { gullT = 7 + state.rng() * 9; sfx.gull(); }

  // The morning drifts on while you fish; casts cost the real minutes.
  if (['aim', 'wait', 'reel'].includes(state.phase)) {
    state.timeMin = Math.min(DAY.endMin, state.timeMin + dt * 0.55);
    if (state.timeMin >= DAY.endMin && state.phase === 'aim') {
      state.phase = 'summary';
      sfx.bell();
    }
  }

  if (state.phase === 'power') {
    state.power += state.powerDir * dt * 0.92;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }

  if (state.phase === 'flight' && state.bobber) {
    const b = state.bobber;
    b.t += dt / b.dur;
    const p = Math.min(1, b.t);
    b.x = b.fromX + (b.toX - b.fromX) * p;
    b.y = b.fromY + (VIEW.surfaceY - b.fromY) * p - Math.sin(p * Math.PI) * 150;
    if (p >= 1) landBobber();
  }

  if (state.phase === 'wait') {
    state.waitT += dt;
    const spot = SPOTS[state.spotIndex];
    state.lureDepth = Math.min(spot.depth, state.lureDepth + dt * 0.24);
    if (state.waitT > state.biteAt - 1.25 && !state.nibbling) {
      state.nibbling = true;
      if (!state.nibblePlayed) { sfx.nibble(); state.nibblePlayed = true; }
      if (state.bobber) state.ripples.push({ x: state.bobber.x, r: 6, age: 0, life: 0.9 });
    }
    if (state.waitT >= state.biteAt) {
      state.phase = 'bite';
      state.biteWindow = 0.9;
      state.nibbling = false;
      if (state.bobber) splash(state.bobber.x, VIEW.surfaceY, 14);
      sfx.bite();
      say('SAMBARAN! Sentak sekarang!');
    }
  }

  if (state.phase === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      endCast('Terlambat menyentak — umpan dicuri ikan. Lempar lagi!', () => sfx.escape());
    }
  }

  if (state.phase === 'reel' && state.hooked) updateReel(dt);
}

function updateReel(dt) {
  const h = state.hooked;
  const rod = gearOf(state, 'rod');
  const line = gearOf(state, 'line');
  const fight = h.species.fight * (0.75 + h.kg / (h.species.kg[1] * 1.6));

  h.surgeT -= dt;
  h.surging = h.surgeT < 0.95;
  if (h.surgeT <= 0) {
    h.surgeT = 2.1 + state.rng() * 1.7;
    splash(h.x, VIEW.surfaceY, 18);
    sfx.splash();
  }

  if (holding) {
    const gain = (24 + fight * 13 + (h.surging ? 46 : 0)) / line.strength;
    h.tension += gain * dt;
    h.dist -= (58 * rod.control) / (0.72 + fight * 0.42) * dt;
    reelClickT -= dt;
    if (reelClickT <= 0) { reelClickT = 0.09; sfx.reelClick(); }
  } else {
    h.tension -= 38 * dt;
    h.dist += (9 + fight * 8 + (h.surging ? 30 : 0)) * dt;
  }
  if (h.surging && !holding) h.tension += 7 * dt;
  h.tension = Math.max(0, h.tension);
  h.dist = Math.min(h.startDist * 1.04, h.dist);

  // The fish rides the line: closer and higher as you win line back.
  const frac = Math.max(0, h.dist / h.startDist);
  h.x = 336 + h.dist;
  h.y = VIEW.surfaceY + 26 + frac * (70 + SPOTS[state.spotIndex].depth * 170)
    + Math.sin(state.t * 5 + h.fightPhase) * 9;
  if (state.rng() < dt * (h.surging ? 14 : 4)) bubbles(h.x, h.y, 2);
  if (frac < 0.3 && state.rng() < dt * 8) splash(h.x, VIEW.surfaceY, 5);

  if (h.tension < 12) h.slackT += dt; else h.slackT = Math.max(0, h.slackT - dt * 2);
  if (h.tension >= 100) {
    state.snapped += 1;
    splash(h.x, VIEW.surfaceY, 20);
    endCast('Senar PUTUS! ' + h.species.name + ' kabur. Senar lebih kuat ada di toko.', () => sfx.snap());
    return;
  }
  if (h.slackT > 1.7) {
    state.escaped += 1;
    endCast('Terlalu kendur — ' + h.species.name + ' lepas dari kail. Jaga zona hijau!', () => sfx.escape());
    return;
  }
  if (h.dist <= 30) landCatch();
}

function draw() {
  drawSky(ctx, state);
  drawBoats(ctx, state);
  drawWater(ctx, state);
  drawAmbientFish(ctx, state);

  // Lure sinking under the bobber while waiting.
  if (state.phase === 'wait' && state.bobber) {
    const lureY = VIEW.surfaceY + 24 + state.lureDepth * 300;
    drawLine(ctx, state, { x: state.bobber.x, y: lureY });
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(state.bobber.x, lureY, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9d4d8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.bobber.x + 4, lureY + 7, 5, 0.4, 2.6);
    ctx.stroke();
  }

  if (state.phase === 'flight' && state.bobber) {
    drawLine(ctx, state, state.bobber);
    drawBobber(ctx, state.bobber.x, state.bobber.y);
  }
  if ((state.phase === 'wait' || state.phase === 'bite') && state.bobber) {
    const dip = state.phase === 'bite' ? 13
      : state.nibbling ? Math.abs(Math.sin(state.t * 9)) * 6 : Math.sin(state.t * 2.6) * 2.4;
    drawBobber(ctx, state.bobber.x, VIEW.surfaceY + Math.sin(state.t * 2.6) * 2, dip);
  }

  if (state.phase === 'reel' && state.hooked) {
    const h = state.hooked;
    drawLine(ctx, state, { x: h.x - 52, y: h.y - 2 });
    const size = 0.95 + Math.min(1.15, h.kg * 0.24);
    drawFish(ctx, h.species, h.x, h.y, size, -1, state.t * (h.surging ? 15 : 9));
    if (h.surging) {
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MELAWAN!', h.x, h.y - 58);
    }
  }

  drawDock(ctx, state);
  drawParticles(ctx, state);

  drawHud(ctx, state);
  drawCatchLog(ctx, state);
  drawSpotCards(ctx, state);
  drawPowerMeter(ctx, state);
  drawTensionMeter(ctx, state);
  drawBitePrompt(ctx, state);
  drawCaughtCard(ctx, state);
  drawShop(ctx, state);
  drawSummary(ctx, state);
  if (state.phase !== 'shop' && state.phase !== 'summary' && state.phase !== 'caught') {
    drawMessage(ctx, state);
  }
  drawControlsHint(ctx, state);
  if (isMuted()) {
    ctx.fillStyle = 'rgba(10,44,58,0.85)';
    ctx.fillRect(VIEW.w - 118, 60, 104, 30);
    ctx.fillStyle = '#dff4f6';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SUARA MATI', VIEW.w - 66, 80);
  }
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// --- Input: keyboard and mouse share one press/hold vocabulary. ---
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.w / rect.width),
    y: (event.clientY - rect.top) * (VIEW.h / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const pos = canvasPos(event);
  if (state.phase === 'shop') { shopClick(pos); return; }
  if (state.phase === 'aim' && pos.y > VIEW.h - 90) {
    const zone = zoneOf(pos.x);
    if (pos.x > 340) state.spotIndex = zone;
  }
  holding = true;
  press();
});
window.addEventListener('pointerup', () => {
  if (holding) release();
  holding = false;
});
canvas.addEventListener('pointermove', (event) => {
  if (state.phase !== 'aim') return;
  const pos = canvasPos(event);
  if (pos.x > 356 && pos.y > 300) state.spotIndex = zoneOf(pos.x);
});

function shopClick(pos) {
  const L = shopLayout();
  const inside = (b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h;
  if (inside(L.sell)) {
    const total = sellAll(state);
    if (total > 0) { sfx.coin(); say('Terjual ' + rupiah(total) + '! Dompet sekarang ' + rupiah(state.wallet) + '.'); }
    else sfx.deny();
    return;
  }
  if (inside(L.close)) { closeShop(); return; }
  for (const row of L.rows) {
    if (inside(row)) {
      const result = buyNextTier(state, row.id);
      if (result.ok) { sfx.coin(); say('Membeli ' + result.tier.name + '. Mancing makin enak!'); }
      else { sfx.deny(); say(result.why); }
      return;
    }
  }
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    holding = true;
    press();
  } else if (key === 'arrowleft' || key === 'a') {
    if (state.phase === 'aim') state.spotIndex = Math.max(0, state.spotIndex - 1);
  } else if (key === 'arrowright' || key === 'd') {
    if (state.phase === 'aim') state.spotIndex = Math.min(2, state.spotIndex + 1);
  } else if (['1', '2', '3'].includes(key)) {
    if (state.phase === 'aim') state.spotIndex = Number(key) - 1;
    else if (state.phase === 'shop') {
      const ids = ['rod', 'line', 'lure'];
      const result = buyNextTier(state, ids[Number(key) - 1]);
      if (result.ok) sfx.coin(); else sfx.deny();
    }
  } else if (key === 'b' || key === 'tab') {
    event.preventDefault();
    if (state.phase === 'shop') closeShop(); else openShop();
  } else if (key === 'escape' && state.phase === 'shop') {
    closeShop();
  } else if (key === 'j' && state.phase === 'shop') {
    const total = sellAll(state);
    if (total > 0) sfx.coin();
  } else if (key === 'm') {
    ensureAudio();
    say(toggleMute() ? 'Suara dimatikan.' : 'Suara menyala lagi.');
  } else if (key === 'r' && state.phase === 'summary') {
    restart();
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    if (holding) release();
    holding = false;
  }
});

// Screenshot staging (?shot=cover|cast|shop|summary) and a small handle
// for automated play-tests. Both drive the real game state.
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) applyShot(state, shotName, { splash, say, seedAmbientFish });

window.__game = {
  status() {
    return [
      'phase=' + state.phase,
      'clock=' + state.timeMin.toFixed(0),
      'spot=' + SPOTS[state.spotIndex].id,
      'caught=' + state.log.length,
      'wallet=' + state.wallet,
      'unsold=' + unsoldValue(state),
      state.hooked ? 'hooked=' + state.hooked.species.id
        + ' tension=' + state.hooked.tension.toFixed(0)
        + ' dist=' + state.hooked.dist.toFixed(0) : 'hooked=none',
    ].join(' ');
  },
  press() { holding = true; press(); },
  release() { release(); holding = false; },
  setHolding(v) { holding = !!v; },
  selectSpot(i) { state.spotIndex = i; },
  setPower(p) { state.power = p; },
  forceBite() { if (state.phase === 'wait') state.biteAt = state.waitT; },
  openShop, closeShop,
  sell() { return sellAll(state); },
  buy(id) { return buyNextTier(state, id).ok; },
  endDay() { state.timeMin = DAY.endMin; state.phase = 'summary'; },
  restart,
};

requestAnimationFrame(frame);
