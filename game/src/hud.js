// SPDX-License-Identifier: MIT
// hud.js — the ledger sidebar and every screen made of words: catch count,
// the day's log and worth, quest, shop, dex, title, help, day-end tally.
import { W, H, SCENE_W, SPOTS, BAITS, SPECIES, RARITY, phaseAt, fmtClock, DAY_END } from './config.js';
import { gearTier, questProgress, shopRows } from './world.js';
import { drawFish } from './render-fish.js';
import { clamp, TAU } from './random.js';

const INK = '#f3e9d2', DIM = '#c8b490', GOLD = '#ffc94d', PANEL = '#22384a';
export const SIDEBAR_X = SCENE_W;

function text(ctx, s, x, y, size = 17, color = INK, align = 'left', font = 'Georgia, serif', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function panel(ctx, x, y, w, h, fill = PANEL, alpha = 0.94) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,77,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}
function chip(ctx, x, y, label, value, color = INK) {
  panel(ctx, x, y, 142, 52, '#16283a', 0.88);
  text(ctx, label, x + 12, y + 20, 12.5, DIM, 'left', 'Verdana, sans-serif', 'bold');
  text(ctx, value, x + 12, y + 43, 21, color, 'left', 'Georgia, serif', 'bold');
}

export function drawHud(ctx, w) {
  drawSidebar(ctx, w);
  drawTopBar(ctx, w);
  drawPrompt(ctx, w);
  if (w.mode === 'charging') drawPower(ctx, w);
  if (w.mode === 'reeling') drawTension(ctx, w);
  if (w.messageT > 0 && !['title', 'shop', 'log', 'help', 'dayend'].includes(w.mode))
    drawToast(ctx, w);
  if (w.mode === 'caught') drawCatchCard(ctx, w);
  if (w.mode === 'shop') drawShop(ctx, w);
  if (w.mode === 'log') drawLog(ctx, w);
  if (w.mode === 'title') drawTitle(ctx, w);
  if (w.mode === 'help') drawHelp(ctx, w);
  if (w.mode === 'pause') drawPause(ctx, w);
  if (w.mode === 'dayend') drawDayEnd(ctx, w);
}

function drawSidebar(ctx, w) {
  const x = SIDEBAR_X;
  const g = ctx.createLinearGradient(x, 0, W, 0);
  g.addColorStop(0, '#1b2f42'); g.addColorStop(1, '#12222f');
  ctx.fillStyle = g; ctx.fillRect(x, 0, W - x, H);
  ctx.fillStyle = GOLD; ctx.fillRect(x, 0, 3, H);
  const px = x + 20, pw = W - x - 40;
  text(ctx, 'TIDELINE', px, 42, 27, GOLD, 'left', 'Georgia, serif', 'bold');
  text(ctx, 'L E D G E R', px + 152, 42, 17, INK, 'left', 'Georgia, serif', 'bold');
  const phase = phaseAt(w.clock);
  text(ctx, `Day ${w.day} · ${fmtClock(w.clock)} ${phase.name} · ${w.weather.name}`,
       px, 68, 16.5, DIM);
  // day progress rope
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(px, 78, pw, 7, 4); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.roundRect(px, 78, pw * clamp((w.clock - 360) / (DAY_END - 360), 0, 1), 7, 4);
  ctx.fill();
  chip(ctx, px, 96, 'COINS', `${w.coins}`, GOLD);
  chip(ctx, px + 150, 96, 'CAUGHT TODAY', `${w.caughtToday}`, '#9fe8b0');
  chip(ctx, px, 156, "DAY'S WORTH", `${w.worthToday} coins`, '#ffd76a');
  chip(ctx, px + 150, 156, 'TOTAL WEIGHT', `${w.kgToday.toFixed(1)} kg`, '#a8d8f0');
  // quest chalkboard
  panel(ctx, px, 220, pw, 62, '#2c4a3a', 0.95);
  text(ctx, w.questDone ? 'QUEST DONE ✓' : "TODAY'S QUEST", px + 14, 244, 13, '#bfe8c8',
       'left', 'Verdana, sans-serif', 'bold');
  if (w.quest) {
    text(ctx, w.quest.text(w.quest), px + 14, 268, 16, INK);
    text(ctx, `${Math.min(questProgress(w), w.quest.n)}/${w.quest.n} · +${w.quest.reward}c`,
         px + pw - 14, 268, 16, GOLD, 'right');
  }
  // the log: what the day was worth, line by line
  text(ctx, "TODAY'S LOG", px, 312, 14, DIM, 'left', 'Verdana, sans-serif', 'bold');
  text(ctx, w.log.length ? `${w.log.length} entries · ${w.worthToday} coins` : 'nothing landed yet',
       px + pw, 312, 14, DIM, 'right');
  const rows = w.log.slice(-6).reverse();
  if (!rows.length) {
    text(ctx, 'Cast a line. The first fish', px, 342, 16, DIM);
    text(ctx, 'writes the first line.', px, 364, 16, DIM);
  }
  rows.forEach((c, i) => {
    const y = 322 + i * 44;
    panel(ctx, px, y, pw, 38, i === 0 ? '#2a4258' : '#1a2c3e', 0.92);
    drawFish(ctx, c.sp, px + 35, y + 19, 34, 1, i * 1.7, 1);
    text(ctx, c.sp.name, px + 64, y + 17, 15.5, RARITY[c.sp.rarity].color, 'left', 'Georgia, serif', 'bold');
    text(ctx, `${c.kg.toFixed(1)} kg · ${fmtClock(c.at)}`, px + 64, y + 33, 13.5, DIM);
    text(ctx, `+${c.value}c`, px + pw - 12, y + 25, 18, GOLD, 'right', 'Georgia, serif', 'bold');
  });
  // gear + bait summary
  const gy = 596;
  text(ctx, `${gearTier(w, 'rod').name} · ${gearTier(w, 'line').name}`, px, gy, 15, INK);
  const bait = BAITS.find((b) => b.id === w.bait);
  text(ctx, `Bait: ${bait.name} ×${w.baitCount[w.bait]}  (Q to change)`, px, gy + 24, 15, DIM);
  text(ctx, `Species in dex: ${Object.keys(w.dex).length}/${SPECIES.length}`, px, gy + 48, 15, DIM);
  text(ctx, 'B shop · L log · H help · P pause', px, gy + 76, 14.5, GOLD);
}

function drawTopBar(ctx, w) {
  // spot tabs over the sky
  SPOTS.forEach((s, i) => {
    const x = 16 + i * 168, y = 14, bw = 158;
    const active = w.spot.id === s.id;
    panel(ctx, x, y, bw, 46, active ? '#7a4a1e' : '#16283a', active ? 0.96 : 0.82);
    text(ctx, `${s.key} ${s.name}`, x + 12, y + 21, 16, active ? '#ffe9b0' : INK,
         'left', 'Georgia, serif', 'bold');
    text(ctx, w.permits[s.id] ? s.blurb : `permit ${s.permit} coins`,
         x + 12, y + 39, 12, active ? '#ffd9a0' : DIM);
  });
}

function promptFor(w) {
  switch (w.mode) {
    case 'idle': return 'Mouse aims · HOLD Space/click to charge the cast · 1-4 spots · Q bait';
    case 'charging': return 'Release in the gold band for a true cast!';
    case 'flying': return 'Away she goes…';
    case 'waiting': return 'Wait for the bobber to plunge… nibbles are lies.';
    case 'bite': return 'BITE! SPACE or CLICK to strike!';
    case 'reeling': return 'HOLD to reel · release on the surge · A/D counters the pull';
    case 'caught': return 'K keep it in the log · R release it';
    default: return '';
  }
}
function drawPrompt(ctx, w) {
  const p = promptFor(w);
  if (!p) return;
  panel(ctx, 176, H - 52, 600, 38, '#101e2c', 0.86);
  text(ctx, p, 476, H - 27, 17.5, w.mode === 'bite' ? '#ffdf4d' : INK, 'center',
       'Georgia, serif', w.mode === 'bite' ? 'bold' : '');
}
function drawToast(ctx, w) {
  ctx.save();
  ctx.globalAlpha = clamp(w.messageT, 0, 1);
  panel(ctx, 226, 72, 500, 40, '#101e2c', 0.88);
  text(ctx, w.message, 476, 98, 17, '#ffe9b0', 'center');
  ctx.restore();
}
function drawPower(ctx, w) {
  const x = 286, y = H - 108, bw = 380;
  panel(ctx, x - 14, y - 34, bw + 28, 62, '#101e2c', 0.9);
  text(ctx, 'CAST POWER', x, y - 12, 13, DIM, 'left', 'Verdana, sans-serif', 'bold');
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(x, y, bw, 16, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,201,77,0.45)';
  ctx.fillRect(x + bw * 0.55, y, bw * 0.3, 16); // the gold band
  const grad = ctx.createLinearGradient(x, 0, x + bw, 0);
  grad.addColorStop(0, '#5aa9e6'); grad.addColorStop(0.7, '#ffc94d'); grad.addColorStop(1, '#e23b2e');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, bw * w.power, 16, 8); ctx.fill();
}
function drawTension(ctx, w) {
  const h = w.hooked;
  if (!h) return;
  const cap = gearTier(w, 'line').tension;
  const frac = clamp(h.tension / cap, 0, 1);
  const x = 226, y = H - 116, bw = 500;
  panel(ctx, x - 14, y - 40, bw + 28, 92, '#101e2c', 0.92);
  text(ctx, `LINE TENSION — ${h.sp.name}`, x, y - 16, 14, DIM, 'left', 'Verdana, sans-serif', 'bold');
  text(ctx, h.surge > 0.35 ? `SURGE ${h.pullDir > 0 ? '▶▶' : '◀◀'} ease off!`
       : h.tension < 14 ? 'SLACK — reel, or it shakes free!' : `style ${Math.round(w.style)}`,
       x + bw, y - 16, 15, h.surge > 0.35 ? '#ff9a7a' : GOLD, 'right', 'Georgia, serif', 'bold');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, bw, 20, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,201,77,0.4)'; // amber style zone
  ctx.fillRect(x + bw * 0.45, y, bw * 0.4, 20);
  const grad = ctx.createLinearGradient(x, 0, x + bw, 0);
  grad.addColorStop(0, '#7fc97f'); grad.addColorStop(0.6, '#ffc94d'); grad.addColorStop(1, '#e23b2e');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, bw * frac, 20, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + bw * frac - 2, y - 4, 4, 28);
  // distance + stamina pips under the bar
  text(ctx, `distance ${Math.round(h.dist * 40)} m`, x, y + 42, 14, DIM);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x + 130, y + 30, 220, 10, 5); ctx.fill();
  ctx.fillStyle = '#5aa9e6';
  ctx.beginPath(); ctx.roundRect(x + 130, y + 30, 220 * clamp(h.stamina / 130, 0, 1), 10, 5); ctx.fill();
  text(ctx, 'fish stamina', x + 360, y + 42, 14, DIM);
}

function drawCatchCard(ctx, w) {
  const c = w.lastCatch;
  if (!c) return;
  const x = 256, y = 150, bw = 440, bh = 330;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30;
  panel(ctx, x, y, bw, bh, '#f3e9d2', 0.98);
  ctx.restore();
  const ink = '#2c3e4a';
  text(ctx, c.isNew ? '★ NEW SPECIES ★' : 'CAUGHT!', x + bw / 2, y + 44, 21,
       c.isNew ? '#b5761e' : '#7a5a30', 'center', 'Georgia, serif', 'bold');
  drawFish(ctx, c.sp, x + bw / 2, y + 128, 190 * c.size, 1, w.t * 5, 1);
  text(ctx, c.sp.name, x + bw / 2, y + 212, 31, ink, 'center', 'Georgia, serif', 'bold');
  const r = RARITY[c.sp.rarity];
  text(ctx, `${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)} ${r.name}`,
       x + bw / 2, y + 242, 19, c.sp.rarity >= 3 ? '#b5761e' : '#5a7d8a', 'center');
  text(ctx, `${c.kg.toFixed(2)} kg · worth ${c.value} coins${c.style > 25 ? ` · style ${c.style}` : ''}`,
       x + bw / 2, y + 274, 19, ink, 'center');
  panel(ctx, x + 36, y + 292, 168, 30, '#2c7d4f', 1);
  text(ctx, 'K — Keep & log', x + 120, y + 313, 16.5, '#fff', 'center', 'Georgia, serif', 'bold');
  panel(ctx, x + 236, y + 292, 168, 30, '#5a7d8a', 1);
  text(ctx, 'R — Release', x + 320, y + 313, 16.5, '#fff', 'center', 'Georgia, serif', 'bold');
}

function drawShop(ctx, w) {
  ctx.fillStyle = 'rgba(8,20,32,0.62)'; ctx.fillRect(0, 0, SCENE_W, H);
  const x = 96, y = 62, bw = 760, bh = 596;
  panel(ctx, x, y, bw, bh, '#1d3145', 0.98);
  text(ctx, '⚓ THE HARBOUR SHOP', x + 30, y + 46, 29, GOLD, 'left', 'Georgia, serif', 'bold');
  text(ctx, `${w.coins} coins in hand`, x + bw - 30, y + 46, 19, GOLD, 'right', 'Georgia, serif', 'bold');
  text(ctx, `Gear changes the cast and the fight. Bait chooses the fish. Today's catch sells for ${w.worthToday} at day's end.`,
       x + 30, y + 76, 15.5, DIM);
  const rows = shopRows(w);
  rows.forEach((row, i) => {
    const ry = y + 96 + i * 47;
    const sel = i === w.shopSel;
    panel(ctx, x + 22, ry, bw - 44, 41, sel ? '#7a4a1e' : '#16283a', sel ? 0.98 : 0.9);
    text(ctx, row.label, x + 40, ry + 27, 18, sel ? '#ffe9b0' : INK, 'left', 'Georgia, serif', 'bold');
    text(ctx, row.detail, x + 252, ry + 27, 15, sel ? '#ffd9a0' : DIM);
    text(ctx, row.price == null ? '—' : `${row.price}c`, x + bw - 44, ry + 27, 18,
         row.price != null && w.coins >= row.price ? GOLD : '#e88a7a', 'right',
         'Georgia, serif', 'bold');
  });
  text(ctx, '↑↓ choose · Enter/click buy · B or Esc back to the pier',
       x + bw / 2, y + bh - 18, 16, DIM, 'center');
}

function drawLog(ctx, w) {
  ctx.fillStyle = 'rgba(8,20,32,0.62)'; ctx.fillRect(0, 0, SCENE_W, H);
  const x = 76, y = 52, bw = 800, bh = 616;
  panel(ctx, x, y, bw, bh, '#1d3145', 0.98);
  text(ctx, '📖 THE LEDGER — species & the day', x + 30, y + 46, 28, GOLD, 'left', 'Georgia, serif', 'bold');
  text(ctx, `caught ${w.caughtToday} · ${w.kgToday.toFixed(1)} kg · worth ${w.worthToday} coins`,
       x + bw - 30, y + 46, 17, DIM, 'right');
  SPECIES.forEach((sp, i) => {
    const col = i % 2, row = (i / 2) | 0;
    const cx = x + 30 + col * 392, cy = y + 72 + row * 62;
    const n = w.dex[sp.id] || 0;
    panel(ctx, cx, cy, 372, 54, n ? '#22384a' : '#14242f', 0.95);
    drawFish(ctx, sp, cx + 44, cy + 27, 58, 1, i * 1.3, n ? 1 : 0.22);
    text(ctx, n ? sp.name : '??? undiscovered', cx + 86, cy + 24, 17,
         n ? RARITY[sp.rarity].color : DIM, 'left', 'Georgia, serif', 'bold');
    text(ctx, n ? `${RARITY[sp.rarity].name} · caught ×${n} · ${sp.coin}c/kg`
                : `hint: ${sp.spots.join(', ')} at ${sp.times.join('/')}`,
         cx + 86, cy + 44, 13.5, DIM);
  });
  text(ctx, 'L or Esc back to the pier', x + bw / 2, y + bh - 16, 16, DIM, 'center');
}

function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(8,20,32,0.34)'; ctx.fillRect(0, 0, SCENE_W, H);
  const x = 126, y = 118, bw = 700, bh = 420;
  panel(ctx, x, y, bw, bh, '#14283c', 0.92);
  text(ctx, 'TIDELINE LEDGER', x + bw / 2, y + 84, 54, GOLD, 'center', 'Georgia, serif', 'bold');
  text(ctx, 'One pier. One day. Every fish written down.', x + bw / 2, y + 122, 20, INK, 'center');
  const lines = [
    'Aim with the mouse, hold to charge, release in the gold.',
    'Wait out the nibbles — strike the real bite.',
    'Reel in the amber, ease off the surge, counter the pull.',
    'Log the catch, spend the day at the shop, chase the quest.',
    'Four spots, four baits, sixteen species, one legend or two.',
  ];
  lines.forEach((l, i) => text(ctx, l, x + bw / 2, y + 172 + i * 32, 18.5, DIM, 'center'));
  const pulse = 0.75 + Math.sin(w.t * 3.4) * 0.25;
  ctx.save(); ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER or click to cast off', x + bw / 2, y + bh - 42, 23, '#9fe8b0',
       'center', 'Georgia, serif', 'bold');
  ctx.restore();
}
function drawHelp(ctx, w) {
  ctx.fillStyle = 'rgba(8,20,32,0.62)'; ctx.fillRect(0, 0, SCENE_W, H);
  const x = 136, y = 76, bw = 680, bh = 568;
  panel(ctx, x, y, bw, bh, '#1d3145', 0.98);
  text(ctx, 'HOW TO FISH THE LEDGER', x + bw / 2, y + 52, 28, GOLD, 'center', 'Georgia, serif', 'bold');
  const rows = [
    ['Mouse', 'aim the cast — deep water, bigger fish'],
    ['Hold Space / mouse', 'charge power; release in the gold band'],
    ['Space / click', 'strike when the bobber plunges (not on nibbles!)'],
    ['Hold Space / mouse', 'reel in; release when it surges or tension peaks'],
    ['A / D or mouse', 'counter the sideways pull, keep the line centred'],
    ['K / R', 'keep & log the catch, or release it for bait'],
    ['1–4', 'change spot (permits for Rocky Point & Lantern Cove)'],
    ['Q', 'change bait — species answer to different bait'],
    ['B / L / H / P', 'shop · ledger & dex · help · pause'],
    ['', 'Dawn and dusk feed best. Rain wakes the marsh.'],
    ['', 'Amber-zone tension builds style, and style pays.'],
    ['', 'At 20:00 the day is sold and the ledger is tallied.'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, x + 44, y + 102 + i * 38, 17.5, GOLD, 'left', 'Georgia, serif', 'bold');
    text(ctx, v, x + 248, y + 102 + i * 38, 17.5, INK);
  });
  text(ctx, 'H or Esc to close', x + bw / 2, y + bh - 20, 16, DIM, 'center');
}
function drawPause(ctx, w) {
  ctx.fillStyle = 'rgba(8,20,32,0.55)'; ctx.fillRect(0, 0, SCENE_W, H);
  panel(ctx, 296, 262, 360, 170, '#1d3145', 0.97);
  text(ctx, 'PAUSED', 476, 332, 40, GOLD, 'center', 'Georgia, serif', 'bold');
  text(ctx, 'The tide waits for no one. (P to resume)', 476, 376, 17, DIM, 'center');
}
function drawDayEnd(ctx, w) {
  const s = w.daySummary;
  if (!s) return;
  ctx.fillStyle = 'rgba(8,20,32,0.5)'; ctx.fillRect(0, 0, SCENE_W, H);
  const x = 166, y = 92, bw = 620, bh = 520;
  panel(ctx, x, y, bw, bh, '#f3e9d2', 0.98);
  const ink = '#2c3e4a', dim = '#7a6a4f';
  text(ctx, `DAY ${s.day} — THE LEDGER TALLIES`, x + bw / 2, y + 58, 29, ink, 'center', 'Georgia, serif', 'bold');
  ctx.strokeStyle = '#c9b183'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 60, y + 78); ctx.lineTo(x + bw - 60, y + 78); ctx.stroke();
  const rows = [
    ['Fish caught & counted', `${s.caught}`],
    ['Total weight hauled', `${s.kg.toFixed(1)} kg`],
    ['Sold at the harbour', `${s.sold} coins`],
    ['Quest', s.questDone ? 'complete ✓' : 'unfinished'],
    ['Species in the dex', `${s.dexCount} / ${SPECIES.length}`],
    ['Coins in hand', `${s.coins}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, x + 70, y + 126 + i * 42, 19, dim);
    text(ctx, v, x + bw - 70, y + 126 + i * 42, 20, ink, 'right', 'Georgia, serif', 'bold');
  });
  if (s.best) {
    text(ctx, 'Best of the day', x + bw / 2, y + 392, 16, dim, 'center');
    drawFish(ctx, s.best.sp, x + bw / 2, y + 428, 84 * s.best.size, 1, w.t * 4, 1);
    text(ctx, `${s.best.sp.name} · ${s.best.kg.toFixed(1)} kg · ${s.best.value} coins`,
         x + bw / 2, y + 472, 19, ink, 'center', 'Georgia, serif', 'bold');
  }
  text(ctx, 'ENTER — a new dawn, a new page', x + bw / 2, y + bh - 18, 19, '#2c7d4f',
       'center', 'Georgia, serif', 'bold');
}
