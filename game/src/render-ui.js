// render-ui.js — HUD, meters, catch log, market shop and the noon summary.
// Panels stay at the edges so the water keeps the middle of the frame.

import { GEAR, SPOTS, TIDES, VIEW, WEATHER, clockLabel, gradeFor, rupiah } from './config.js';
import { haulValue, unsoldValue } from './state.js';
import { drawFish } from './render-scene.js';

const INK = '#12303c';
const PAPER = '#fff8e7';
const TEAL = '#0e5a6d';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,64,80,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size = 16, color = INK, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state) {
  // Top bar: title, clock with sun arc, weather, tide, wallet.
  ctx.fillStyle = 'rgba(10,44,58,0.88)';
  ctx.fillRect(0, 0, VIEW.w, 54);
  text(ctx, 'PASAR PAGI DI DERMAGA', 18, 35, 21, '#ffe9b8');
  text(ctx, 'mancing subuh • jual sebelum bel siang', 18, 50, 11.5, '#9fd8de', 'left', 'normal');

  const clock = clockLabel(state.timeMin);
  text(ctx, '◷ ' + clock, 470, 36, 24, '#ffffff', 'center');
  // Day progress: 05.30 to the noon bell.
  const p = (state.timeMin - 330) / 390;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(396, 42, 148, 7, 3.5); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.roundRect(396, 42, 148 * Math.min(1, p), 7, 3.5); ctx.fill();
  text(ctx, 'bel pasar 12.00', 470, 14, 10.5, '#bfe8ef', 'center', 'normal');

  text(ctx, WEATHER[state.weatherIndex].name, 640, 30, 16, '#dff4f6', 'center');
  text(ctx, TIDES[state.tideIndex].name, 640, 48, 12, '#9fd8de', 'center', 'normal');

  text(ctx, 'Dompet ' + rupiah(state.wallet), 782, 35, 17, '#ffd166', 'center');
  text(ctx, 'Tangkapan ' + state.log.length + ' ekor', 972, 35, 17, '#ffffff', 'center');
  text(ctx, 'Ember ' + rupiah(unsoldValue(state)), 1162, 35, 16, '#a8e6c9', 'center');
}

export function drawCatchLog(ctx, state) {
  // Right-hand log: what the day has been worth so far, always visible.
  const x = 972;
  const y = 66;
  const w = 292;
  const rows = state.log.slice(-5).reverse();
  const h = 64 + Math.max(1, rows.length) * 30 + 40;
  ctx.save();
  ctx.globalAlpha = 0.96;
  panel(ctx, x, y, w, h);
  text(ctx, 'CATATAN TANGKAPAN', x + 16, y + 28, 16, TEAL);
  text(ctx, state.log.length + ' ekor', x + w - 16, y + 28, 15, '#c95f2e', 'right');
  ctx.strokeStyle = 'rgba(18,64,80,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 14, y + 38); ctx.lineTo(x + w - 14, y + 38); ctx.stroke();
  if (!rows.length) {
    text(ctx, 'Ember masih kosong.', x + 16, y + 66, 14.5, '#5a7078', 'left', 'normal');
    text(ctx, 'Lempar umpan pertamamu!', x + 16, y + 88, 14.5, '#5a7078', 'left', 'normal');
  }
  rows.forEach((c, i) => {
    const ry = y + 62 + i * 30;
    text(ctx, '★'.repeat(c.rarity), x + 16, ry, 12, '#e8a33d');
    text(ctx, c.name, x + 16, ry + 15, 14.5, INK);
    text(ctx, c.kg.toFixed(1) + ' kg', x + 168, ry + 15, 13.5, '#5a7078', 'right', 'normal');
    text(ctx, rupiah(c.price) + (c.sold ? ' ✓' : ''), x + w - 14, ry + 15, 13.5,
      c.sold ? '#7a9a8a' : '#1d7a4c', 'right');
  });
  const ty = y + h - 16;
  ctx.strokeStyle = 'rgba(18,64,80,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 14, ty - 22); ctx.lineTo(x + w - 14, ty - 22); ctx.stroke();
  text(ctx, 'Total hari ini', x + 16, ty, 14.5, INK);
  text(ctx, rupiah(haulValue(state)), x + w - 14, ty, 16, '#1d7a4c', 'right');
  ctx.restore();
}

export function drawSpotCards(ctx, state) {
  if (state.phase !== 'aim' && state.phase !== 'power') return;
  SPOTS.forEach((spot, i) => {
    const cx = (spot.x0 + spot.x1) / 2;
    const active = i === state.spotIndex;
    const w = 196;
    const x = cx - w / 2;
    const y = VIEW.h - 108;
    ctx.save();
    if (!active) ctx.globalAlpha = 0.82;
    panel(ctx, x, y, w, 60, 12);
    if (active) {
      ctx.strokeStyle = '#e8a33d';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.roundRect(x, y, w, 60, 12); ctx.stroke();
    }
    text(ctx, (i + 1) + '  ' + spot.name.toUpperCase(), cx, y + 24, 15.5, active ? '#b85c1e' : TEAL, 'center');
    text(ctx, spot.blurb.split('.')[0] + '.', cx, y + 44, 11.5, '#5a7078', 'center', 'normal');
    ctx.restore();
  });
}

export function drawPowerMeter(ctx, state) {
  if (state.phase !== 'power') return;
  const x = 420;
  const y = 128;
  const w = 440;
  panel(ctx, x - 18, y - 44, w + 36, 96);
  text(ctx, 'TENAGA LEMPARAN — lepas di zona emas!', x + w / 2, y - 16, 17, TEAL, 'center');
  ctx.fillStyle = '#d8e6e2';
  ctx.beginPath(); ctx.roundRect(x, y, w, 26, 8); ctx.fill();
  // Sweet zone: land in the heart of the chosen spot.
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + w * 0.62, y, w * 0.2, 26);
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(x + w * 0.9, y, w * 0.1, 26);
  const p = state.power;
  ctx.fillStyle = p >= 0.62 && p <= 0.82 ? '#1d9a5c' : '#2e86a8';
  ctx.beginPath(); ctx.roundRect(x, y, w * p, 26, 8); ctx.fill();
  text(ctx, 'pelan', x, y + 44, 12, '#5a7078', 'left', 'normal');
  text(ctx, 'jantung spot', x + w * 0.72, y + 44, 12, '#b8860b', 'center');
  text(ctx, 'ke jauhan!', x + w, y + 44, 12, '#c0392b', 'right', 'normal');
}

export function drawTensionMeter(ctx, state) {
  if (state.phase !== 'reel' || !state.hooked) return;
  const h = state.hooked;
  const x = 330;
  const y = 108;
  const w = 520;
  panel(ctx, x - 18, y - 40, w + 36, 118);
  text(ctx, 'TEGANGAN SENAR', x, y - 14, 16, TEAL);
  text(ctx, h.species.name + ' • ' + h.kg.toFixed(1) + ' kg • ' + rupiah(h.price),
    x + w, y - 14, 15, '#b85c1e', 'right');
  // Zones: slack (escapes) | green (reeling) | danger (snaps).
  const zones = [[0, 0.22, '#b8ccd2'], [0.22, 0.72, '#7ed491'], [0.72, 0.9, '#ffd166'], [0.9, 1, '#e4572e']];
  for (const [a, b, c] of zones) {
    ctx.fillStyle = c;
    ctx.fillRect(x + w * a, y, w * (b - a), 24);
  }
  ctx.strokeStyle = 'rgba(18,64,80,0.5)';
  ctx.strokeRect(x, y, w, 24);
  const tx = x + w * Math.min(1, h.tension / 100);
  ctx.fillStyle = '#12303c';
  ctx.beginPath();
  ctx.moveTo(tx, y - 6); ctx.lineTo(tx - 8, y - 18); ctx.lineTo(tx + 8, y - 18);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(tx - 2, y - 4, 4, 32);
  text(ctx, 'kendur = lepas', x, y + 42, 12, '#5a7078', 'left', 'normal');
  text(ctx, 'ZONA HIJAU: tahan untuk menggulung', x + w / 2, y + 42, 12.5, '#1d7a4c', 'center');
  text(ctx, 'PUTUS!', x + w, y + 42, 12.5, '#c0392b', 'right');

  // Distance to the dock.
  const dy = y + 56;
  text(ctx, 'Jarak ke dermaga', x, dy + 4, 12.5, INK);
  ctx.fillStyle = '#d8e6e2';
  ctx.beginPath(); ctx.roundRect(x + 128, dy - 9, w - 128, 15, 6); ctx.fill();
  ctx.fillStyle = '#2e86a8';
  ctx.beginPath();
  ctx.roundRect(x + 128, dy - 9, (w - 128) * Math.min(1, h.dist / h.startDist), 15, 6);
  ctx.fill();
  if (h.surging) {
    text(ctx, '⚠ IKAN MELAWAN — LEPAS GULUNGAN!', x + w / 2, dy + 30, 16, '#c0392b', 'center');
  }
}

export function drawBitePrompt(ctx, state) {
  if (state.phase === 'bite') {
    const x = state.bobber ? state.bobber.x : 640;
    const pulse = 1 + Math.sin(state.t * 18) * 0.14;
    ctx.save();
    ctx.translate(x, 268);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#d94f3d';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6e0';
    ctx.lineWidth = 4;
    ctx.stroke();
    text(ctx, '!', 0, 17, 46, '#ffffff', 'center');
    ctx.restore();
    panel(ctx, 470, 150, 340, 52);
    text(ctx, 'SAMBARAN! Tekan SPASI / klik SEKARANG!', 640, 183, 18, '#c0392b', 'center');
  } else if (state.phase === 'wait' && state.nibbling) {
    const x = state.bobber ? state.bobber.x : 640;
    text(ctx, '· · · ikan mengendus umpan · · ·', x, 292, 15, '#ffffff', 'center');
  }
}

export function drawMessage(ctx, state) {
  if (!state.message || state.phase === 'power') return;
  const w = Math.min(880, 40 + state.message.length * 9.2);
  const x = (VIEW.w - w) / 2;
  const y = state.phase === 'aim' ? 66 : VIEW.h - 116;
  ctx.save();
  ctx.globalAlpha = 0.95;
  panel(ctx, x, y, w, 42, 12);
  text(ctx, state.message, VIEW.w / 2, y + 28, 17, INK, 'center');
  ctx.restore();
}

export function drawControlsHint(ctx, state) {
  const hints = {
    aim: '← → / 1-3 pilih spot   •   tahan SPASI / klik: tenaga   •   B: toko pasar   •   M: suara',
    power: 'Lepas SPASI / klik untuk melempar!',
    flight: 'Umpan meluncur…',
    wait: 'Tunggu sambaran… jangan buru-buru. B: toko (batal lemparan)',
    bite: 'SPASI / klik untuk menyentak!',
    reel: 'TAHAN SPASI / klik: gulung   •   LEPAS saat ikan melawan   •   jaga zona hijau',
    caught: 'SPASI / klik: lanjut mancing   •   B: jual & belanja di toko',
    shop: 'Klik barang untuk membeli   •   J: jual semua   •   B / Esc: kembali ke dermaga',
    summary: 'R / klik: pagi baru di dermaga',
  };
  ctx.fillStyle = 'rgba(10,44,58,0.82)';
  ctx.fillRect(0, VIEW.h - 30, VIEW.w, 30);
  text(ctx, hints[state.phase] || '', VIEW.w / 2, VIEW.h - 9, 14.5, '#dff4f6', 'center', 'normal');
}

export function drawCaughtCard(ctx, state) {
  if (state.phase !== 'caught' || !state.lastCatch) return;
  const c = state.lastCatch;
  const x = 390;
  const y = 150;
  const w = 500;
  const h = 300;
  ctx.save();
  ctx.fillStyle = 'rgba(8,34,46,0.45)';
  ctx.fillRect(0, 54, VIEW.w, VIEW.h - 54);
  panel(ctx, x, y, w, h, 18);
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
  text(ctx, c.rarity >= 4 ? '★ TANGKAPAN LANGKA! ★' : 'DAPAT IKAN!', x + w / 2, y + 44, 26,
    c.rarity >= 4 ? '#b8860b' : TEAL, 'center');
  drawFish(ctx, c.species, x + w / 2, y + 118, 1.9, 1, state.t * 7);
  text(ctx, c.species.name, x + w / 2, y + 188, 30, INK, 'center');
  text(ctx, '★'.repeat(c.rarity) + '☆'.repeat(5 - c.rarity), x + w / 2, y + 216, 20, '#e8a33d', 'center');
  text(ctx, c.kg.toFixed(2) + ' kg   •   harga pasar ' + rupiah(c.price), x + w / 2, y + 248, 19, '#1d7a4c', 'center');
  text(ctx, c.species.note, x + w / 2, y + 276, 14.5, '#5a7078', 'center', 'normal');
  ctx.restore();
}

// Shop hit areas are exported so input and drawing agree on the buttons.
export function shopLayout() {
  const x = 250;
  const y = 108;
  const w = 780;
  const rows = [];
  GEAR.forEach((group, gi) => {
    rows.push({ kind: 'gear', id: group.id, x: x + 36, y: y + 168 + gi * 92, w: w - 72, h: 78 });
  });
  return {
    x, y, w, h: 560, rows,
    sell: { kind: 'sell', x: x + 36, y: y + 108, w: 340, h: 46 },
    close: { kind: 'close', x: x + w - 196, y: y + 108, w: 160, h: 46 },
  };
}

export function drawShop(ctx, state) {
  if (state.phase !== 'shop') return;
  const L = shopLayout();
  ctx.save();
  ctx.fillStyle = 'rgba(8,34,46,0.55)';
  ctx.fillRect(0, 54, VIEW.w, VIEW.h - 54);
  panel(ctx, L.x, L.y, L.w, L.h, 18);
  text(ctx, 'TOKO PASAR PAGI', L.x + 36, L.y + 52, 30, TEAL);
  text(ctx, 'Bu Narti membeli semua ikanmu, harga pagi ini.', L.x + 36, L.y + 80, 15, '#5a7078', 'left', 'normal');
  text(ctx, 'Dompet ' + rupiah(state.wallet), L.x + L.w - 36, L.y + 52, 21, '#b8860b', 'right');
  text(ctx, 'Ember: ' + state.log.filter((c) => !c.sold).length + ' ekor • ' + rupiah(unsoldValue(state)),
    L.x + L.w - 36, L.y + 80, 15, '#1d7a4c', 'right');

  // Sell + close buttons.
  ctx.fillStyle = unsoldValue(state) > 0 ? '#1d9a5c' : '#9ab8ae';
  ctx.beginPath(); ctx.roundRect(L.sell.x, L.sell.y, L.sell.w, L.sell.h, 12); ctx.fill();
  text(ctx, 'JUAL SEMUA  ' + rupiah(unsoldValue(state)), L.sell.x + L.sell.w / 2, L.sell.y + 30, 18, '#ffffff', 'center');
  ctx.fillStyle = '#0e5a6d';
  ctx.beginPath(); ctx.roundRect(L.close.x, L.close.y, L.close.w, L.close.h, 12); ctx.fill();
  text(ctx, 'KEMBALI (B)', L.close.x + L.close.w / 2, L.close.y + 30, 17, '#ffffff', 'center');

  GEAR.forEach((group, gi) => {
    const row = L.rows[gi];
    const tierIndex = state.gearTier[group.id];
    const current = group.tiers[tierIndex];
    const next = group.tiers[tierIndex + 1];
    ctx.fillStyle = '#eef6f2';
    ctx.beginPath(); ctx.roundRect(row.x, row.y, row.w, row.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(18,64,80,0.3)';
    ctx.stroke();
    text(ctx, group.name.toUpperCase(), row.x + 18, row.y + 30, 15, '#5a7078');
    text(ctx, current.name, row.x + 18, row.y + 58, 20, INK);
    // Tier pips.
    group.tiers.forEach((_, ti) => {
      ctx.fillStyle = ti <= tierIndex ? '#e8a33d' : '#c8d8d2';
      ctx.beginPath(); ctx.arc(row.x + 250 + ti * 26, row.y + 48, 8, 0, Math.PI * 2); ctx.fill();
    });
    if (next) {
      const afford = state.wallet >= next.price;
      ctx.fillStyle = afford ? '#e8a33d' : '#c8d8d2';
      ctx.beginPath(); ctx.roundRect(row.x + row.w - 292, row.y + 13, 274, 52, 11); ctx.fill();
      text(ctx, 'Beli: ' + next.name, row.x + row.w - 155, row.y + 36, 16.5, afford ? '#4a2f08' : '#5a7078', 'center');
      text(ctx, rupiah(next.price), row.x + row.w - 155, row.y + 57, 14.5, afford ? '#4a2f08' : '#5a7078', 'center');
    } else {
      text(ctx, 'TERBAIK ✓', row.x + row.w - 155, row.y + 48, 18, '#1d7a4c', 'center');
    }
  });

  text(ctx, 'Joran = tenaga & kendali • Senar = tahan putus • Umpan = sambaran & ikan langka',
    L.x + L.w / 2, L.y + L.h - 24, 14, '#5a7078', 'center', 'normal');
  ctx.restore();
}

export function drawSummary(ctx, state) {
  if (state.phase !== 'summary') return;
  const sold = state.earnedToday;
  const unsold = unsoldValue(state);
  const total = sold + unsold;
  const { grade, title } = gradeFor(total, state.log.length);
  const x = 320;
  const y = 96;
  const w = 640;
  const h = 580;
  ctx.save();
  ctx.fillStyle = 'rgba(8,34,46,0.5)';
  ctx.fillRect(0, 54, VIEW.w, VIEW.h - 54);
  panel(ctx, x, y, w, h, 18);
  text(ctx, '🔔 BEL PASAR SIANG!', x + w / 2, y + 52, 30, TEAL, 'center');
  text(ctx, 'Pagi di dermaga selesai. Ini hasil harimu:', x + w / 2, y + 82, 16, '#5a7078', 'center', 'normal');

  // Grade medallion.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x + 110, y + 168, 56, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 5;
  ctx.stroke();
  text(ctx, grade, x + 110, y + 190, 62, '#7a5208', 'center');
  text(ctx, title, x + 110, y + 252, 17, '#b85c1e', 'center');

  const lines = [
    ['Ikan tertangkap', state.log.length + ' ekor'],
    ['Lemparan', state.casts + ' kali'],
    ['Lepas / senar putus', state.escaped + ' / ' + state.snapped],
    ['Sudah terjual', rupiah(sold)],
    ['Di ember (belum dijual)', rupiah(unsold)],
  ];
  lines.forEach(([label, value], i) => {
    const ly = y + 130 + i * 38;
    text(ctx, label, x + 220, ly, 17, INK, 'left', 'normal');
    text(ctx, value, x + w - 44, ly, 17, TEAL, 'right');
  });
  ctx.strokeStyle = 'rgba(18,64,80,0.3)';
  ctx.beginPath(); ctx.moveTo(x + 40, y + 330); ctx.lineTo(x + w - 40, y + 330); ctx.stroke();
  text(ctx, 'NILAI HARI INI', x + 44, y + 372, 19, INK);
  text(ctx, rupiah(total), x + w - 44, y + 374, 30, '#1d7a4c', 'right');

  if (state.best) {
    text(ctx, 'Tangkapan terbaik:', x + 44, y + 424, 16, '#5a7078', 'left', 'normal');
    text(ctx, state.best.name + ' • ' + state.best.kg.toFixed(1) + ' kg • ' + rupiah(state.best.price)
      + ' • ' + state.best.spot, x + 44, y + 454, 19, '#b85c1e');
  } else {
    text(ctx, 'Belum ada ikan hari ini. Besok subuh coba lagi!', x + 44, y + 440, 17, '#5a7078', 'left', 'normal');
  }

  // Mini log of the whole morning.
  const recent = state.log.slice(-4).reverse();
  recent.forEach((c, i) => {
    text(ctx, clockLabel(c.timeMin) + '  ' + c.name + '  ' + c.kg.toFixed(1) + ' kg',
      x + 44, y + 492 + i * 24, 14.5, INK, 'left', 'normal');
    text(ctx, rupiah(c.price), x + w - 44, y + 492 + i * 24, 14.5, '#1d7a4c', 'right', 'normal');
  });
  ctx.restore();
}
