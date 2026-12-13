// SPDX-License-Identifier: MIT
// config.js — the harbour's facts: spots, species, bait, gear, quests, weather.
// Every number the day is tuned by lives here; world.js only reads it.

export const W = 1280, H = 720, SCENE_W = 952; // scene + ledger sidebar
export const DAY_START = 6 * 60, DAY_END = 20 * 60; // minutes: 06:00 -> 20:00
export const MIN_PER_SEC = 2.1; // game minutes per real second while fishing

// Four places to stand. Each favours its own fish, depth and trouble.
export const SPOTS = [
  { id: 'pier',  name: 'Harbor Pier',  key: '1', permit: 0,
    blurb: 'Crates, gulls, honest fish.', snag: 0.02, depth: [0.25, 0.8] },
  { id: 'marsh', name: 'Reed Marsh',   key: '2', permit: 0,
    blurb: 'Shallow, weedy, secretive.', snag: 0.07, depth: [0.1, 0.55] },
  { id: 'rocks', name: 'Rocky Point',  key: '3', permit: 60,
    blurb: 'Deep water, black rocks.', snag: 0.05, depth: [0.5, 1] },
  { id: 'cove',  name: 'Lantern Cove', key: '4', permit: 140,
    blurb: 'Paper lanterns. Things glow here.', snag: 0.03, depth: [0.35, 0.95] },
];

export const WEATHERS = [
  { id: 'clear',    name: 'Clear',    bite: 1.0,  tension: 1.0,  blurb: 'Glass water, shy fish.' },
  { id: 'breeze',   name: 'Sea Breeze', bite: 1.15, tension: 1.05, blurb: 'A ripple to hide under.' },
  { id: 'overcast', name: 'Overcast', bite: 1.3,  tension: 1.0,  blurb: 'Fish feed all day.' },
  { id: 'rain',     name: 'Soft Rain', bite: 1.45, tension: 1.12, blurb: 'The marsh wakes up.' },
];

// phase of day by hour: name, sky palette key, feeding multiplier
export const PHASES = [
  { until: 8,  name: 'Dawn',   sky: 'dawn',  feed: 1.35 },
  { until: 11, name: 'Morning', sky: 'day',  feed: 1.1 },
  { until: 15, name: 'Midday', sky: 'day',   feed: 0.8 },
  { until: 18, name: 'Golden', sky: 'golden', feed: 1.2 },
  { until: 24, name: 'Dusk',   sky: 'dusk',  feed: 1.45 },
];
export const phaseAt = (mins) => PHASES.find((p) => mins / 60 < p.until) || PHASES[4];

// Species: rarity 0 common .. 4 legendary. kg = weight range, coin = price
// per kg, pull = how hard it fights, spots/times/bait it answers to.
// shape/pattern/colours are what render-fish.js draws it from.
export const SPECIES = [
  { id: 'sprat',   name: 'Silver Sprat',    rarity: 0, kg: [0.1, 0.5], coin: 14, pull: 0.5,
    spots: ['pier', 'marsh'], times: ['dawn', 'day', 'golden'], bait: ['worm', 'shrimp'],
    body: '#c8d6dd', belly: '#eef4f6', fin: '#7fa3b3', pattern: 'plain', shape: 'slim' },
  { id: 'perch',   name: 'Harbor Perch',    rarity: 0, kg: [0.3, 1.4], coin: 18, pull: 0.7,
    spots: ['pier', 'rocks'], times: ['day', 'golden'], bait: ['worm', 'shrimp'],
    body: '#8fb573', belly: '#e6e8c8', fin: '#d97b4f', pattern: 'stripes', shape: 'deep' },
  { id: 'mullet',  name: 'Grey Mullet',     rarity: 0, kg: [0.5, 2.2], coin: 16, pull: 0.8,
    spots: ['pier', 'marsh', 'cove'], times: ['dawn', 'day', 'dusk'], bait: ['worm'],
    body: '#93a5ad', belly: '#dfe6e8', fin: '#5f747e', pattern: 'plain', shape: 'round' },
  { id: 'reedling', name: 'Reedling',       rarity: 1, kg: [0.2, 0.9], coin: 34, pull: 0.6,
    spots: ['marsh'], times: ['dawn', 'dusk'], bait: ['worm', 'fly'],
    body: '#b5c25e', belly: '#f0eec0', fin: '#7d9b3a', pattern: 'spots', shape: 'slim' },
  { id: 'koi',     name: 'Pond Koi',        rarity: 1, kg: [0.8, 3.2], coin: 42, pull: 0.9,
    spots: ['marsh', 'cove'], times: ['day', 'golden'], bait: ['worm', 'fly'],
    body: '#f2e3c9', belly: '#fff6e6', fin: '#e2724f', pattern: 'blotch', shape: 'round' },
  { id: 'bass',    name: 'Copper Bass',     rarity: 1, kg: [0.9, 3.8], coin: 38, pull: 1.15,
    spots: ['pier', 'rocks'], times: ['dawn', 'golden', 'dusk'], bait: ['shrimp', 'minnow'],
    body: '#b5763f', belly: '#eed9b8', fin: '#7c4a24', pattern: 'stripes', shape: 'deep' },
  { id: 'eel',     name: 'Lantern Eel',     rarity: 2, kg: [0.6, 2.6], coin: 72, pull: 1.2,
    spots: ['cove', 'marsh'], times: ['dusk'], bait: ['minnow', 'shrimp'],
    body: '#3d5a6b', belly: '#9fd8c9', fin: '#27404e', pattern: 'glow', shape: 'eel' },
  { id: 'trout',   name: 'Glass Trout',     rarity: 2, kg: [0.7, 3.0], coin: 68, pull: 1.3,
    spots: ['rocks', 'marsh'], times: ['dawn', 'day'], bait: ['fly', 'minnow'],
    body: '#a8c8c0', belly: '#f2e8d8', fin: '#d98a6a', pattern: 'spots', shape: 'slim' },
  { id: 'snapper', name: 'Ember Snapper',   rarity: 2, kg: [1.2, 4.6], coin: 64, pull: 1.35,
    spots: ['rocks', 'pier'], times: ['golden', 'dusk'], bait: ['shrimp', 'minnow'],
    body: '#d95f43', belly: '#f6cfa8', fin: '#a83a28', pattern: 'plain', shape: 'deep' },
  { id: 'pike',    name: 'Marsh Pike',      rarity: 2, kg: [1.5, 5.5], coin: 58, pull: 1.5,
    spots: ['marsh'], times: ['dawn', 'day', 'dusk'], bait: ['minnow', 'shrimp'],
    body: '#5e7d4a', belly: '#d8ddb0', fin: '#3c5530', pattern: 'spots', shape: 'long' },
  { id: 'tuna',    name: 'Bluefin Runner',  rarity: 3, kg: [3, 9], coin: 95, pull: 1.9,
    spots: ['rocks'], times: ['day', 'golden'], bait: ['minnow', 'shrimp'],
    body: '#2e5f8a', belly: '#d7e6ee', fin: '#1c4066', pattern: 'stripes', shape: 'torpedo' },
  { id: 'opah',    name: 'Moon Opah',       rarity: 3, kg: [2.5, 7], coin: 120, pull: 1.6,
    spots: ['cove', 'rocks'], times: ['dusk', 'golden'], bait: ['minnow', 'fly'],
    body: '#7d6ba8', belly: '#e8dff2', fin: '#e2724f', pattern: 'spots', shape: 'disc' },
  { id: 'sturgeon', name: 'Old Sturgeon',   rarity: 3, kg: [4, 12], coin: 88, pull: 2.1,
    spots: ['pier', 'rocks'], times: ['dawn', 'dusk'], bait: ['worm', 'shrimp'],
    body: '#6b6f66', belly: '#cfd0c2', fin: '#474a42', pattern: 'plates', shape: 'long' },
  { id: 'koiKing', name: 'Koi of the Ledger', rarity: 4, kg: [5, 10], coin: 260, pull: 2.0,
    spots: ['cove'], times: ['golden', 'dusk'], bait: ['fly'],
    body: '#f6f0e2', belly: '#ffffff', fin: '#c93b2e', pattern: 'blotch', shape: 'round', glow: true },
  { id: 'levi',    name: 'Tideline Leviathan', rarity: 4, kg: [8, 18], coin: 240, pull: 2.6,
    spots: ['rocks', 'cove'], times: ['dusk'], bait: ['minnow'],
    body: '#1f4d5e', belly: '#8fd0c2', fin: '#123240', pattern: 'glow', shape: 'torpedo', glow: true },
  { id: 'boot',    name: 'Old Boot',        rarity: 0, kg: [0.4, 0.6], coin: 1, pull: 0.3, junk: true,
    spots: ['pier', 'marsh', 'rocks', 'cove'], times: ['dawn', 'day', 'golden', 'dusk'],
    bait: ['worm', 'shrimp', 'minnow', 'fly'],
    body: '#6b4a2f', belly: '#8a6238', fin: '#4a3018', pattern: 'plain', shape: 'boot' },
];
export const RARITY = [
  { name: 'Common', color: '#b9c6cc', stars: 1 },
  { name: 'Uncommon', color: '#7fc97f', stars: 2 },
  { name: 'Rare', color: '#5aa9e6', stars: 3 },
  { name: 'Epic', color: '#c792ea', stars: 4 },
  { name: 'Legendary', color: '#ffc94d', stars: 5 },
];

export const BAITS = [
  { id: 'worm',   name: 'Worms',       pack: 10, price: 8,  blurb: 'Honest. Everything nibbles.' },
  { id: 'shrimp', name: 'Shrimp',      pack: 8,  price: 18, blurb: 'Harbor fish cannot resist.' },
  { id: 'minnow', name: 'Glow Minnow', pack: 6,  price: 34, blurb: 'Predators see it in the deep.' },
  { id: 'fly',    name: 'Royal Fly',   pack: 5,  price: 44, blurb: 'For fish with opinions.' },
];

// Gear tiers: each track upgrades in order. effect fields read by world.js.
export const GEAR = [
  { id: 'rod', name: 'Rod', tiers: [
    { name: 'Bamboo Rod', price: 0, reel: 1.0, cast: 1.0 },
    { name: 'Split-Cane Rod', price: 70, reel: 1.25, cast: 1.12 },
    { name: 'Carbon Ledger Rod', price: 180, reel: 1.55, cast: 1.25 },
    { name: 'Tideline Master Rod', price: 420, reel: 1.9, cast: 1.4 },
  ] },
  { id: 'line', name: 'Line', tiers: [
    { name: 'Twine Line', price: 0, tension: 100 },
    { name: 'Braided Line', price: 55, tension: 125 },
    { name: 'Silksteel Line', price: 150, tension: 155 },
    { name: 'Leviathan Line', price: 360, tension: 195 },
  ] },
  { id: 'cooler', name: 'Cooler', tiers: [
    { name: 'Bucket', price: 0, value: 1.0 },
    { name: 'Ice Cooler', price: 65, value: 1.12 },
    { name: 'Market Cooler', price: 170, value: 1.25 },
  ] },
  { id: 'lantern', name: 'Lantern', tiers: [
    { name: 'No Lantern', price: 0, dusk: 1.0 },
    { name: 'Paper Lantern', price: 45, dusk: 1.3 },
    { name: 'Harbor Lamp', price: 130, dusk: 1.6 },
  ] },
];

// One quest is chalked on the board each morning.
export const QUESTS = [
  { id: 'count',  text: (q) => `Catch ${q.n} fish today`, make: (rng) => ({ n: rng.int(6, 9) }), reward: 60 },
  { id: 'worth',  text: (q) => `Land ${q.n} coins of fish`, make: (rng) => ({ n: rng.int(22, 34) * 10 }), reward: 80 },
  { id: 'weight', text: (q) => `Haul ${q.n} kg in total`, make: (rng) => ({ n: rng.int(9, 15) }), reward: 70 },
  { id: 'rare',   text: (q) => `Catch ${q.n} Rare+ fish`, make: (rng) => ({ n: rng.int(1, 2) }), reward: 110 },
  { id: 'spot',   text: (q) => `Catch ${q.n} fish at ${q.spotName}`, make: (rng) => {
      const s = rng.pick(SPOTS.slice(0, 2)); return { n: rng.int(3, 4), spot: s.id, spotName: s.name }; }, reward: 75 },
];
export const fmtClock = (mins) => {
  const h = Math.floor(mins / 60), m = Math.floor(mins % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};
