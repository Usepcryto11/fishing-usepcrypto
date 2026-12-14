// render-scene.js — dawn over the harbor: sky, boats, dock, cutaway water,
// swimming fish, the fisher and the line. Canvas 2D, all drawn by hand.

import { SPOTS, VIEW } from './config.js';

const SURFACE = VIEW.surfaceY;

function lerp(a, b, t) { return a + (b - a) * t; }
function mixColor(c1, c2, t) {
  return [0, 1, 2].map((i) => Math.round(lerp(c1[i], c2[i], t)));
}
function rgb(c, a = 1) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

// Dawn (05.30) to late morning (12.00): the sky itself is the clock.
export function daylight(state) {
  return Math.min(1, Math.max(0, (state.timeMin - 330) / 390));
}

export function drawSky(ctx, state) {
  const d = daylight(state);
  const top = mixColor([38, 52, 96], [84, 166, 214], d);
  const mid = mixColor([214, 110, 92], [168, 216, 232], d);
  const low = mixColor([255, 178, 102], [236, 242, 220], d);
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE);
  g.addColorStop(0, rgb(top));
  g.addColorStop(0.62, rgb(mid));
  g.addColorStop(1, rgb(low));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, SURFACE + 2);

  // Sun climbing out of the sea on the right.
  const sunX = lerp(1050, 880, d);
  const sunY = lerp(SURFACE - 26, 92, d);
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,214,130,0.85)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, Math.PI * 2); ctx.fill();

  drawClouds(ctx, state, d);
  drawBirds(ctx, state);
  drawFarShore(ctx, d);
}

function drawClouds(ctx, state, d) {
  const drift = (state.t * 6) % 1400;
  const clouds = [[180, 78, 1.1], [520, 52, 0.8], [820, 110, 1.3], [1120, 64, 0.9], [380, 140, 0.65]];
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + drift) % 1450) - 90;
    ctx.fillStyle = rgb(mixColor([255, 190, 160], [255, 255, 255], d), 0.82);
    for (const [ox, oy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 26]]) {
      ctx.beginPath();
      ctx.ellipse(x + ox * s, cy + oy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBirds(ctx, state) {
  ctx.strokeStyle = 'rgba(30,44,66,0.75)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x = 240 + i * 190 + Math.sin(state.t * 0.4 + i * 2.1) * 26;
    const y = 96 + (i % 3) * 34 + Math.cos(state.t * 0.9 + i) * 6;
    const flap = Math.sin(state.t * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 5, x, y);
    ctx.quadraticCurveTo(x + 4, y - 5, x + 13, y + flap);
    ctx.stroke();
  }
}

function drawFarShore(ctx, d) {
  // Hills and a lighthouse on the left horizon, harbor cranes far right.
  ctx.fillStyle = rgb(mixColor([52, 62, 96], [96, 140, 150], d), 0.9);
  ctx.beginPath();
  ctx.moveTo(0, SURFACE);
  ctx.quadraticCurveTo(150, SURFACE - 92, 330, SURFACE - 38);
  ctx.quadraticCurveTo(470, SURFACE - 74, 640, SURFACE - 20);
  ctx.lineTo(760, SURFACE);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = rgb(mixColor([40, 48, 80], [70, 110, 126], d), 0.95);
  ctx.fillRect(1120, SURFACE - 118, 10, 118);
  ctx.fillRect(1120, SURFACE - 118, 96, 9);
  ctx.fillRect(1196, SURFACE - 118, 4, 52);
  ctx.fillRect(1188, SURFACE - 66, 20, 14);
  ctx.fillRect(1030, SURFACE - 84, 8, 84);
  ctx.fillRect(1030, SURFACE - 84, 70, 7);

  // Lighthouse with a slow beam while it is still dim.
  const lx = 688;
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(lx - 13, SURFACE); ctx.lineTo(lx - 8, SURFACE - 96);
  ctx.lineTo(lx + 8, SURFACE - 96); ctx.lineTo(lx + 13, SURFACE);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f42';
  ctx.fillRect(lx - 10, SURFACE - 74, 20, 15);
  ctx.fillRect(lx - 12, SURFACE - 40, 24, 15);
  ctx.fillStyle = '#33404f';
  ctx.fillRect(lx - 9, SURFACE - 112, 18, 16);
  ctx.beginPath();
  ctx.moveTo(lx - 12, SURFACE - 112); ctx.lineTo(lx, SURFACE - 128);
  ctx.lineTo(lx + 12, SURFACE - 112); ctx.closePath(); ctx.fill();
  if (d < 0.55) {
    ctx.fillStyle = `rgba(255,240,170,${0.20 * (1 - d)})`;
    ctx.beginPath();
    ctx.moveTo(lx, SURFACE - 104);
    ctx.lineTo(lx + 300, SURFACE - 150);
    ctx.lineTo(lx + 300, SURFACE - 58);
    ctx.closePath(); ctx.fill();
  }
}

export function drawBoats(ctx, state) {
  const bob = Math.sin(state.t * 1.3) * 3;
  drawBoat(ctx, 606, SURFACE - 6 + bob, 0.92, '#8a4a34', '#f2e3c2', state.t);
  drawBoat(ctx, 884, SURFACE - 4 - bob, 0.72, '#2e6b7a', '#ffd9a0', state.t + 2);
}

function drawBoat(ctx, x, y, s, hull, sail, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 1.3) * 0.02);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-72, 0); ctx.lineTo(72, 0); ctx.lineTo(50, 24); ctx.lineTo(-46, 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-72, 0, 144, 6);
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -86); ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(3, -84); ctx.quadraticCurveTo(46, -44, 4, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.beginPath();
  ctx.moveTo(-3, -78); ctx.quadraticCurveTo(-34, -42, -4, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.moveTo(0, -86); ctx.lineTo(24, -80); ctx.lineTo(0, -73); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawWater(ctx, state) {
  const d = daylight(state);
  const top = mixColor([24, 104, 122], [36, 150, 168], d);
  const deep = mixColor([6, 44, 66], [10, 74, 98], d);
  const g = ctx.createLinearGradient(0, SURFACE, 0, VIEW.h);
  g.addColorStop(0, rgb(top, 0.96));
  g.addColorStop(0.45, rgb(mixColor(top, deep, 0.55)));
  g.addColorStop(1, rgb(deep));
  ctx.fillStyle = g;
  ctx.fillRect(0, SURFACE, VIEW.w, VIEW.h - SURFACE);

  // Sun glitter path on the surface.
  const sunX = lerp(1050, 880, d);
  for (let i = 0; i < 26; i++) {
    const y = SURFACE + 8 + i * 9;
    const spread = 26 + i * 7;
    const x = sunX + Math.sin(i * 12.9898 + state.t * 1.6) * spread;
    ctx.fillStyle = `rgba(255,222,150,${0.34 - i * 0.011})`;
    ctx.fillRect(x - 16 - i, y, 32 + i * 2, 2.4);
  }

  // Light rays slanting into the cutaway.
  ctx.fillStyle = 'rgba(190,240,235,0.055)';
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 190 + Math.sin(state.t * 0.5 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE);
    ctx.lineTo(x + 62, SURFACE);
    ctx.lineTo(x + 150, VIEW.floorY);
    ctx.lineTo(x + 40, VIEW.floorY);
    ctx.closePath(); ctx.fill();
  }

  drawSeabed(ctx, state);
  drawSpotMarkers(ctx, state);

  // Surface wave line, lively when the wind picks up.
  const amp = state.weatherIndex === 2 ? 5.5 : 3;
  ctx.strokeStyle = 'rgba(225,250,248,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 16) {
    const y = SURFACE + Math.sin(x * 0.028 + state.t * 2.6) * amp
      + Math.sin(x * 0.011 - state.t * 1.7) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (state.weatherIndex === 3) drawRain(ctx, state);
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(210,235,245,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173 + state.t * 620) % 1360) - 40;
    const y = ((i * 97 + state.t * 780) % 420);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}

function drawSeabed(ctx, state) {
  // Sand, rocks, seaweed, mangrove roots and the old wreck.
  ctx.fillStyle = '#c2a878';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.floorY + 16);
  for (let x = 0; x <= VIEW.w; x += 80) {
    ctx.quadraticCurveTo(x + 40, VIEW.floorY + Math.sin(x * 0.01) * 10, x + 80, VIEW.floorY + 12);
  }
  ctx.lineTo(VIEW.w, VIEW.h); ctx.lineTo(0, VIEW.h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,96,58,0.35)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 331) % VIEW.w;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.floorY + 22 + (i * 37) % 18, 16 + (i % 5) * 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mangrove roots under the first spot.
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = 396 + i * 32;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE + 4);
    ctx.quadraticCurveTo(x + 16, SURFACE + 130, x - 8, VIEW.floorY - 60 - (i % 3) * 36);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 6, SURFACE + 120);
    ctx.quadraticCurveTo(x + 34, SURFACE + 210, x + 22, VIEW.floorY - 130);
    ctx.stroke();
    ctx.lineWidth = 7;
  }
  // Mangrove canopy above the roots.
  ctx.fillStyle = '#2e6b46';
  for (const [x, y, r] of [[420, SURFACE - 44, 52], [486, SURFACE - 62, 62], [548, SURFACE - 40, 46]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.35, r * 0.66, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#3d8a5a';
  for (const [x, y, r] of [[452, SURFACE - 66, 38], [520, SURFACE - 78, 42]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  }

  // The wreck: tilted hull, ribs, a mast stump, portholes.
  ctx.save();
  ctx.translate(726, VIEW.floorY - 58);
  ctx.rotate(-0.10);
  ctx.fillStyle = '#5d4433';
  ctx.beginPath();
  ctx.moveTo(-128, 0); ctx.lineTo(128, 0); ctx.lineTo(92, 44); ctx.lineTo(-84, 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6f5340';
  ctx.fillRect(-128, -8, 256, 12);
  ctx.strokeStyle = '#463325';
  ctx.lineWidth = 5;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 27, -6);
    ctx.quadraticCurveTo(i * 27 + 8, -52, i * 22, -84 + Math.abs(i) * 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c3e46';
  for (const px of [-72, -24, 28, 76]) {
    ctx.beginPath(); ctx.arc(px, 20, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();

  // Seaweed tufts and coral in the channel.
  for (let i = 0; i < 14; i++) {
    const x = 880 + i * 26 + Math.sin(i * 7.3) * 10;
    const hgt = 46 + (i % 4) * 22;
    ctx.strokeStyle = i % 3 ? '#2f8a6a' : '#e07856';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.floorY + 14);
    ctx.quadraticCurveTo(
      x + Math.sin(state.t * 1.8 + i) * 12, VIEW.floorY + 14 - hgt * 0.6,
      x + Math.sin(state.t * 1.8 + i + 1) * 16, VIEW.floorY + 14 - hgt);
    ctx.stroke();
  }
}

function drawSpotMarkers(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const cx = (spot.x0 + spot.x1) / 2;
    const active = i === state.spotIndex && (state.phase === 'aim' || state.phase === 'power');
    // Buoy bobbing over the spot.
    const by = SURFACE + Math.sin(state.t * 2.4 + i * 2) * 4;
    ctx.fillStyle = active ? '#ffd166' : '#e4572e';
    ctx.beginPath();
    ctx.moveTo(cx - 13, by + 2); ctx.lineTo(cx + 13, by + 2); ctx.lineTo(cx, by - 22);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(cx - 8, by - 9, 16, 5);
    if (active) {
      ctx.strokeStyle = 'rgba(255,209,102,0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 7]);
      ctx.strokeRect(spot.x0, SURFACE + 14, spot.x1 - spot.x0, VIEW.floorY - SURFACE - 30);
      ctx.setLineDash([]);
    }
  });
}

// One fish, drawn to look like its species: body, tail, fin, pattern, eye.
export function drawFish(ctx, species, x, y, size, dir = 1, wiggle = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * size, size);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(wiggle) * 0.22;

  // Tail.
  ctx.fillStyle = species.fin;
  ctx.save();
  ctx.translate(-34, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-26, -19); ctx.lineTo(-20, 0); ctx.lineTo(-26, 19);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Body: a plump teardrop, deeper for grouper-like species.
  const deep = species.id === 'kerapu' || species.id === 'kakap' ? 21 : 16;
  const long = species.id === 'tenggiri' || species.id === 'arwana' ? 46 : 38;
  if (species.id === 'pari') {
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 15 + Math.sin(wiggle) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-44, 2);
    ctx.quadraticCurveTo(-78, 8 + Math.sin(wiggle) * 7, -104, 20);
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(0, -deep, 0, deep);
    g.addColorStop(0, species.body);
    g.addColorStop(0.72, species.body);
    g.addColorStop(1, species.belly);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(long, 0);
    ctx.quadraticCurveTo(long * 0.4, -deep, -8, -deep * 0.92);
    ctx.quadraticCurveTo(-38, -deep * 0.4, -38, 0);
    ctx.quadraticCurveTo(-38, deep * 0.55, -6, deep * 0.9);
    ctx.quadraticCurveTo(long * 0.45, deep, long, 0);
    ctx.fill();

    // Dorsal + pectoral fins.
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(-16, -deep * 0.82);
    ctx.quadraticCurveTo(2, -deep - 11, 18, -deep * 0.78);
    ctx.quadraticCurveTo(0, -deep * 0.6, -16, -deep * 0.82);
    ctx.fill();
    ctx.save();
    ctx.translate(12, 6);
    ctx.rotate(0.6 + Math.sin(wiggle * 1.4) * 0.3);
    ctx.beginPath();
    ctx.ellipse(0, 8, 6, 13, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Pattern clipped to the body.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, long, deep, 0, 0, Math.PI * 2);
  ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.strokeStyle = 'rgba(24,70,92,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-22 + i * 15, -deep);
      ctx.quadraticCurveTo(-16 + i * 15, 0, -22 + i * 15, deep);
      ctx.stroke();
    }
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(255,246,220,0.75)';
    for (let i = 0; i < 14; i++) {
      const px = -30 + ((i * 37) % 68);
      const py = -deep + 5 + ((i * 23) % (deep * 2 - 10));
      ctx.beginPath(); ctx.arc(px, py, 2.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'bands') {
    ctx.fillStyle = 'rgba(20,54,78,0.5)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-28 + i * 15, -deep, 6, deep * 2);
  } else if (species.pattern === 'gold') {
    ctx.strokeStyle = 'rgba(146,84,10,0.65)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-26 + i * 13, -8 + r * 9, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,255,210,0.9)';
    ctx.beginPath(); ctx.arc(6, -8, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Gill curve, eye, mouth.
  ctx.strokeStyle = 'rgba(20,40,50,0.4)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(long * 0.52, 0, deep * 0.72, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(long * 0.68, -deep * 0.3, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14242e';
  ctx.beginPath(); ctx.arc(long * 0.68 + 1.2, -deep * 0.3, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,0.55)';
  ctx.beginPath();
  ctx.arc(long - 3, 3, 5, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

export function drawAmbientFish(ctx, state) {
  for (const f of state.ambientFish) {
    drawFish(ctx, f.species, f.x, f.y + Math.sin(state.t * 2 + f.phase) * 5,
      f.size, f.dir, state.t * 6 + f.phase, 0.92);
  }
}

// The dock, market stall, fisher and rod. Rod tip position is shared with
// the line drawing, so it is computed in one place.
export function rodTip(state) {
  const bend = state.phase === 'reel' && state.hooked
    ? state.hooked.tension / 100 : state.phase === 'power' ? state.power * 0.35 : 0.08;
  return { x: 376 - bend * 30, y: 176 + bend * 42, bend };
}

export function drawDock(ctx, state) {
  const deckY = SURFACE - 14;
  // Pilings down into the water.
  ctx.fillStyle = '#4e3826';
  for (const px of [36, 128, 222, 306]) ctx.fillRect(px, deckY, 17, 300);
  ctx.fillStyle = 'rgba(20,60,70,0.45)';
  for (const px of [36, 128, 222, 306]) ctx.fillRect(px, SURFACE + 66, 17, 234);

  // Planks.
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(0, deckY, 348, 17);
  ctx.fillStyle = '#a1764a';
  for (let x = 0; x < 348; x += 44) ctx.fillRect(x + 2, deckY + 2, 40, 6);
  ctx.strokeStyle = 'rgba(60,38,20,0.6)';
  ctx.lineWidth = 1.6;
  for (let x = 0; x <= 348; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x, deckY + 17); ctx.stroke();
  }

  drawStall(ctx, state, deckY);
  drawFisher(ctx, state, deckY);

  // Bucket of the morning's catch beside the fisher.
  ctx.fillStyle = '#b8452f';
  ctx.beginPath();
  ctx.moveTo(196, deckY); ctx.lineTo(204, deckY - 34); ctx.lineTo(240, deckY - 34);
  ctx.lineTo(248, deckY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8f3120';
  ctx.fillRect(202, deckY - 38, 40, 7);
  if (state.log.length) {
    ctx.fillStyle = '#9fc6cf';
    ctx.beginPath();
    ctx.ellipse(222, deckY - 40, 17, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(238, deckY - 44); ctx.lineTo(252, deckY - 54); ctx.lineTo(250, deckY - 36);
    ctx.closePath(); ctx.fill();
  }

  // Lantern still lit at dawn.
  const d = daylight(state);
  ctx.strokeStyle = '#3c2c1e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(64, deckY); ctx.lineTo(64, deckY - 108); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, deckY - 108); ctx.lineTo(92, deckY - 108); ctx.stroke();
  ctx.fillStyle = d < 0.6 ? '#ffd98a' : '#cfd8d2';
  ctx.fillRect(84, deckY - 104, 16, 22);
  ctx.strokeStyle = '#3c2c1e'; ctx.lineWidth = 2.4;
  ctx.strokeRect(84, deckY - 104, 16, 22);
  if (d < 0.6) {
    const glow = ctx.createRadialGradient(92, deckY - 93, 4, 92, deckY - 93, 74);
    glow.addColorStop(0, `rgba(255,205,110,${0.5 * (1 - d)})`);
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(10, deckY - 175, 170, 170);
  }
}

function drawStall(ctx, state, deckY) {
  // Market stall behind the fisher: striped awning, crates, sign.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(14, deckY - 96, 9, 96);
  ctx.fillRect(158, deckY - 96, 9, 96);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#f2e3c2' : '#c94f42';
    ctx.beginPath();
    const x = 2 + i * 26;
    ctx.moveTo(x, deckY - 96);
    ctx.lineTo(x + 26, deckY - 96);
    ctx.lineTo(x + 20, deckY - 128);
    ctx.lineTo(x + 6, deckY - 128);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#7c5836';
  ctx.fillRect(10, deckY - 44, 162, 12);
  for (const [x, c] of [[22, '#d94f3d'], [66, '#7fb6c9'], [110, '#f2b63c']]) {
    ctx.fillStyle = '#96683c';
    ctx.fillRect(x, deckY - 34, 38, 30);
    ctx.strokeStyle = 'rgba(60,38,20,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, deckY - 34, 38, 30);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(x + 19, deckY - 36, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Sign board.
  ctx.fillStyle = '#173f4d';
  ctx.fillRect(24, deckY - 184, 196, 50);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(24, deckY - 184, 196, 50);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PASAR PAGI', 122, deckY - 158);
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9fd8de';
  ctx.fillText('DERMAGA • IKAN SEGAR', 122, deckY - 141);
}

function drawFisher(ctx, state, deckY) {
  const tip = rodTip(state);
  const hipX = 282;
  const hipY = deckY - 62;
  const shoulderX = 290;
  const shoulderY = deckY - 108;
  const lean = state.phase === 'reel' ? -6 : state.phase === 'power' ? -state.power * 8 : 0;

  // Legs in rolled trousers, bare feet on the planks.
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX - 14, deckY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 20, deckY - 4); ctx.stroke();
  ctx.strokeStyle = '#c98a5e';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(hipX - 14, deckY - 4); ctx.lineTo(hipX - 4, deckY - 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 20, deckY - 4); ctx.lineTo(hipX + 31, deckY - 3); ctx.stroke();

  // Shirt torso.
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 21;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY + 4);
  ctx.lineTo(shoulderX + lean, shoulderY);
  ctx.stroke();
  ctx.strokeStyle = '#c95f2e';
  ctx.lineWidth = 21;
  ctx.beginPath();
  ctx.moveTo(hipX - 2, hipY - 8);
  ctx.lineTo(shoulderX + lean - 1, shoulderY + 16);
  ctx.stroke();

  // Head with a woven caping hat.
  const headX = shoulderX + lean + 3;
  const headY = shoulderY - 22;
  ctx.fillStyle = '#c98a5e';
  ctx.beginPath(); ctx.arc(headX, headY, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e3c078';
  ctx.beginPath();
  ctx.moveTo(headX - 30, headY - 8);
  ctx.quadraticCurveTo(headX, headY - 34, headX + 32, headY - 8);
  ctx.quadraticCurveTo(headX, headY - 1, headX - 30, headY - 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,104,44,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(headX - 22, headY - 9);
  ctx.quadraticCurveTo(headX, headY - 24, headX + 23, headY - 9);
  ctx.stroke();
  ctx.fillStyle = '#22303a';
  ctx.beginPath(); ctx.arc(headX + 9, headY + 1, 2.2, 0, Math.PI * 2); ctx.fill();

  // Arms reaching to the rod grip; the grip follows the bend.
  const gripX = 316;
  const gripY = deckY - 92 + tip.bend * 10;
  ctx.strokeStyle = '#c98a5e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(shoulderX + lean, shoulderY + 6);
  ctx.quadraticCurveTo(shoulderX + 22, shoulderY + 26, gripX, gripY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(shoulderX + lean - 4, shoulderY + 10);
  ctx.quadraticCurveTo(shoulderX + 10, shoulderY + 40, gripX - 14, gripY + 12);
  ctx.stroke();

  // Rod: a tapered curve from grip to the bending tip, with guides.
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - 20, gripY + 16);
  ctx.quadraticCurveTo((gripX + tip.x) / 2 + 16, (gripY + tip.y) / 2 - 22, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#7a5636';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(gripX + 8, gripY - 8);
  ctx.quadraticCurveTo((gripX + tip.x) / 2 + 16, (gripY + tip.y) / 2 - 22, tip.x, tip.y);
  ctx.stroke();
  // Reel spool.
  ctx.fillStyle = '#33404f';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 14, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d4d8';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 14, 4.4, 0, Math.PI * 2); ctx.fill();
}

// The line from rod tip to bobber or hooked fish, sagging when slack and
// humming straight when the tension is high.
export function drawLine(ctx, state, target) {
  if (!target) return;
  const tip = rodTip(state);
  const tension = state.hooked ? state.hooked.tension / 100 : 0.25;
  const sag = (1 - tension) * Math.min(90, Math.abs(target.x - tip.x) * 0.16);
  ctx.strokeStyle = tension > 0.8 ? 'rgba(255,120,90,0.95)' : 'rgba(245,250,248,0.92)';
  ctx.lineWidth = tension > 0.65 ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, (tip.y + target.y) / 2 + sag, target.x, target.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip = 0) {
  ctx.save();
  ctx.translate(x, y + dip);
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(0, 2, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath(); ctx.arc(0, 0, 8, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33404f';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -19); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -21, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawParticles(ctx, state) {
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(230,250,248,${0.55 * (1 - r.age / r.life)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, SURFACE + 3, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of state.particles) {
    const a = 1 - p.age / p.life;
    ctx.fillStyle = p.color.replace('A', String(a.toFixed(2)));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
