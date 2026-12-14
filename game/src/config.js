// config.js — species, spots, gear, weather: the harbor's price board.
// Everything the market knows lives here so the rules stay readable.

export const VIEW = { w: 1280, h: 800, surfaceY: 356, floorY: 772 };
export const DAY = { startMin: 5 * 60 + 30, endMin: 12 * 60, castMinutes: 16 };

// Three places to drop a line. Depth and temper differ, so the choice
// matters: mangrove shade is safe and quick, the channel is far and wild.
export const SPOTS = [
  {
    id: 'bakau', name: 'Teduh Bakau', x0: 372, x1: 566, depth: 0.45,
    blurb: 'Akar bakau, air teduh. Ikan kecil cepat menyambar.',
    biteSpeed: 1.25, rarity: 0.7, snag: 0.05,
  },
  {
    id: 'bangkai', name: 'Bangkai Perahu', x0: 598, x1: 856, depth: 0.72,
    blurb: 'Bangkai perahu tua. Kerapu bersembunyi di lambungnya.',
    biteSpeed: 1.0, rarity: 1.15, snag: 0.12,
  },
  {
    id: 'alur', name: 'Alur Dalam', x0: 888, x1: 1218, depth: 0.92,
    blurb: 'Alur pelayaran yang dalam. Jauh, liar, mahal.',
    biteSpeed: 0.8, rarity: 1.6, snag: 0.02,
  },
];

// pattern: stripes | spots | plain | bands | gold
// spots: how much each spot favours the species (bakau, bangkai, alur)
export const SPECIES = [
  { id: 'kembung', name: 'Kembung', kg: [0.2, 0.7], priceKg: 28000, fight: 0.55,
    rarity: 1.0, pattern: 'stripes', body: '#7fb6c9', belly: '#e8f4f2', fin: '#3d7d94',
    spots: [1.4, 1.0, 0.6], note: 'Rombongan pagi, selalu lapar.' },
  { id: 'bandeng', name: 'Bandeng', kg: [0.5, 1.6], priceKg: 34000, fight: 0.8,
    rarity: 0.9, pattern: 'plain', body: '#a9c6c2', belly: '#f2f6ee', fin: '#5d8a86',
    spots: [1.5, 0.8, 0.4], note: 'Licin, suka air teduh.' },
  { id: 'baronang', name: 'Baronang', kg: [0.3, 1.1], priceKg: 52000, fight: 0.95,
    rarity: 0.7, pattern: 'spots', body: '#c9b458', belly: '#f4ead0', fin: '#8a7434',
    spots: [1.2, 1.1, 0.5], note: 'Bintik emas di dekat akar.' },
  { id: 'kerapu', name: 'Kerapu', kg: [0.8, 3.4], priceKg: 95000, fight: 1.35,
    rarity: 0.55, pattern: 'spots', body: '#8a5a44', belly: '#d9b48f', fin: '#5f3a2a',
    spots: [0.4, 1.8, 0.7], note: 'Penjaga bangkai perahu.' },
  { id: 'kakap', name: 'Kakap Merah', kg: [1.0, 4.6], priceKg: 88000, fight: 1.5,
    rarity: 0.5, pattern: 'plain', body: '#d94f3d', belly: '#f6c9a8', fin: '#9c2f22',
    spots: [0.3, 1.2, 1.4], note: 'Merah menyala, tarikannya berat.' },
  { id: 'tenggiri', name: 'Tenggiri', kg: [1.5, 6.5], priceKg: 76000, fight: 1.8,
    rarity: 0.38, pattern: 'bands', body: '#5e8fa8', belly: '#eef6f4', fin: '#2f5a72',
    spots: [0.1, 0.7, 1.9], note: 'Pelari alur, gigi tajam.' },
  { id: 'pari', name: 'Pari Kembang', kg: [2.5, 9.0], priceKg: 64000, fight: 2.1,
    rarity: 0.2, pattern: 'spots', body: '#7a6a8f', belly: '#e6ddf2', fin: '#4c3f63',
    spots: [0.2, 0.8, 1.6], note: 'Sayap lebar di dasar alur.' },
  { id: 'arwana', name: 'Arwana Emas', kg: [1.2, 3.0], priceKg: 420000, fight: 2.3,
    rarity: 0.045, pattern: 'gold', body: '#f2b63c', belly: '#ffe9a8', fin: '#c97e1e',
    spots: [0.5, 0.8, 1.3], note: 'Legenda dermaga. Sekali seumur pasar.' },
];

export const GEAR = [
  { id: 'rod', name: 'Joran', tiers: [
    { name: 'Joran Bambu', price: 0, power: 1.0, control: 1.0 },
    { name: 'Joran Fiber', price: 65000, power: 1.12, control: 1.25 },
    { name: 'Joran Karbon', price: 170000, power: 1.25, control: 1.55 },
  ] },
  { id: 'line', name: 'Senar', tiers: [
    { name: 'Senar Nilon', price: 0, strength: 1.0 },
    { name: 'Senar Kepang', price: 48000, strength: 1.35 },
    { name: 'Senar Baja Halus', price: 130000, strength: 1.8 },
  ] },
  { id: 'lure', name: 'Umpan', tiers: [
    { name: 'Udang Hidup', price: 0, bite: 1.0, rarity: 1.0 },
    { name: 'Cumi Potong', price: 38000, bite: 1.3, rarity: 1.25 },
    { name: 'Umpan Kilau Perak', price: 110000, bite: 1.55, rarity: 1.7 },
  ] },
];

export const WEATHER = [
  { id: 'cerah', name: 'Cerah Subuh', bite: 1.0, rarity: 1.0 },
  { id: 'berawan', name: 'Berawan', bite: 1.15, rarity: 1.1 },
  { id: 'angin', name: 'Angin Kencang', bite: 0.8, rarity: 1.25 },
  { id: 'gerimis', name: 'Gerimis', bite: 1.3, rarity: 0.9 },
];

export const TIDES = [
  { id: 'pasang', name: 'Pasang Naik', bite: 1.2 },
  { id: 'tenang', name: 'Air Tenang', bite: 1.0 },
  { id: 'surut', name: 'Surut', bite: 0.85 },
];

export function rupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function clockLabel(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0');
}

export function gradeFor(earned, caught) {
  if (earned >= 650000) return { grade: 'S', title: 'Raja Pasar Pagi' };
  if (earned >= 420000) return { grade: 'A', title: 'Nelayan Dermaga' };
  if (earned >= 260000) return { grade: 'B', title: 'Tangan Dingin' };
  if (earned >= 130000) return { grade: 'C', title: 'Cukup Buat Kopi' };
  if (caught > 0) return { grade: 'D', title: 'Baru Pemanasan' };
  return { grade: 'E', title: 'Pulang Tangan Kosong' };
}
