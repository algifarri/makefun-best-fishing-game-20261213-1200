// SPDX-License-Identifier: MIT
// render.js — the harbour picture: sky by the hour, water with fish shadows
// under it, the pier and angler, the line, the bobber, the fight.
// hud.js draws everything that is words and numbers.
import { SCENE_W, H, phaseAt } from './config.js';
import { ROD_TIP, ANGLER, fishPos } from './world.js';
import { drawFish } from './render-fish.js';
import { clamp, lerp, TAU } from './random.js';

const SKIES = {
  dawn:   { top: '#3d5a80', mid: '#e8907c', low: '#ffd9a0', sun: '#ffdf9e', sunY: 268,
            sea: '#2e6b7a', deep: '#173f52', cloud: 'rgba(255,214,190,0.85)' },
  day:    { top: '#4a90c4', mid: '#8fc7e8', low: '#dff2f7', sun: '#fff3b0', sunY: 92,
            sea: '#2f8fa8', deep: '#14506e', cloud: 'rgba(255,255,255,0.92)' },
  golden: { top: '#5a6fae', mid: '#e88a5a', low: '#ffc46b', sun: '#ffb84d', sunY: 252,
            sea: '#35707e', deep: '#1a4258', cloud: 'rgba(255,196,150,0.88)' },
  dusk:   { top: '#1d2a52', mid: '#5a4a7a', low: '#c96f5a', sun: '#ff9a5a', sunY: 296,
            sea: '#24465e', deep: '#0f2a3e', cloud: 'rgba(150,130,180,0.7)' },
};
const HORIZON = 330;

export function drawScene(ctx, w) {
  const sky = SKIES[phaseAt(w.clock).sky];
  drawSky(ctx, w, sky);
  drawFarShore(ctx, w, sky);
  drawWater(ctx, w, sky);
  drawSpotDressing(ctx, w, sky);
  drawShadows(ctx, w);
  drawPier(ctx, w);
  drawAngler(ctx, w);
  drawLineAndFish(ctx, w);
  drawEffects(ctx, w);
  if (w.weather.id === 'rain') drawRain(ctx, w);
  if (phaseAt(w.clock).sky === 'dusk') drawFireflies(ctx, w);
}

function drawSky(ctx, w, sky) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  g.addColorStop(0, sky.top); g.addColorStop(0.62, sky.mid); g.addColorStop(1, sky.low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, HORIZON + 30);
  // sun with a halo, travelling with the clock
  const dayT = clamp((w.clock - 360) / (1200 - 360), 0, 1);
  const sunX = lerp(150, 840, dayT);
  const halo = ctx.createRadialGradient(sunX, sky.sunY, 4, sunX, sky.sunY, 130);
  halo.addColorStop(0, 'rgba(255,240,200,0.85)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 140, sky.sunY - 140, 280, 280);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sky.sunY, 30, 0, TAU); ctx.fill();
  // clouds drifting
  ctx.fillStyle = sky.cloud;
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 197 + w.t * (4 + i)) % (SCENE_W + 240)) - 120;
    const cy = 42 + (i % 3) * 44 + Math.sin(i * 2.3) * 8;
    const s = 0.7 + (i % 3) * 0.28;
    for (const [ox, oy, r] of [[0, 0, 34], [30, 6, 26], [-32, 8, 24], [8, -12, 24]]) {
      ctx.beginPath(); ctx.arc(cx + ox * s, cy + oy * s, r * s, 0, TAU); ctx.fill();
    }
  }
  // gulls
  ctx.strokeStyle = 'rgba(30,50,70,0.75)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const gx = ((i * 263 + w.t * 13) % (SCENE_W + 120)) - 60;
    const gy = 78 + i * 26 + Math.sin(w.t * 1.3 + i * 2) * 7;
    const flap = Math.sin(w.t * 6 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
}

function drawFarShore(ctx, w, sky) {
  ctx.fillStyle = 'rgba(38,66,84,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= SCENE_W; x += 48)
    ctx.lineTo(x, HORIZON - 16 - Math.abs(Math.sin(x * 0.011 + 2)) * 44);
  ctx.lineTo(SCENE_W, HORIZON); ctx.closePath(); ctx.fill();
  if (w.spot.id === 'rocks') { // lighthouse on the far point
    const lx = 872, ly = HORIZON - 58;
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(lx, ly, 20, 58);
    ctx.fillStyle = '#c94f3d';
    ctx.fillRect(lx, ly + 14, 20, 10); ctx.fillRect(lx, ly + 36, 20, 10);
    ctx.fillStyle = '#2c3e4a'; ctx.fillRect(lx - 2, ly - 12, 24, 12);
    if (phaseAt(w.clock).sky === 'dusk' || phaseAt(w.clock).sky === 'dawn') {
      const beam = ctx.createLinearGradient(lx, ly, lx - 320, ly + 46);
      beam.addColorStop(0, 'rgba(255,240,180,0.5)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(lx + 10, ly - 6);
      ctx.lineTo(lx - 320, ly - 26); ctx.lineTo(lx - 320, ly + 70);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawWater(ctx, w, sky) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, sky.sea); g.addColorStop(1, sky.deep);
  ctx.fillStyle = g; ctx.fillRect(0, HORIZON, SCENE_W, H - HORIZON);
  // sun glitter path
  const dayT = clamp((w.clock - 360) / 840, 0, 1);
  const sunX = lerp(150, 840, dayT);
  ctx.fillStyle = 'rgba(255,236,180,0.5)';
  for (let i = 0; i < 46; i++) {
    const y = HORIZON + 8 + i * 8.4;
    const spread = 26 + i * 3.4;
    const x = sunX + Math.sin(i * 12.9898 + Math.floor(w.t * 2.4) * 0.7) * spread;
    const len = 12 + ((i * 37) % 26);
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(i * 3.1 + w.t * 2));
    ctx.fillRect(x - len / 2, y, len, 2.4);
  }
  ctx.globalAlpha = 1;
  // wave strokes
  ctx.strokeStyle = 'rgba(230,248,252,0.35)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const y = HORIZON + 18 + (i % 9) * 42 + Math.sin(i * 7.3) * 8;
    const x = ((i * 173 + w.t * (10 + (i % 4) * 5)) % (SCENE_W + 90)) - 45;
    const len = 22 + (i % 5) * 9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 4, x + len, y);
    ctx.stroke();
  }
  // depth shading toward the bottom
  const dg = ctx.createLinearGradient(0, 520, 0, H);
  dg.addColorStop(0, 'rgba(6,30,48,0)'); dg.addColorStop(1, 'rgba(6,30,48,0.42)');
  ctx.fillStyle = dg; ctx.fillRect(0, 520, SCENE_W, H - 520);
}

function drawSpotDressing(ctx, w, sky) {
  if (w.spot.id === 'pier') {
    // moored rowboat bobbing right
    const bx = 806, by = 428 + Math.sin(w.t * 1.4) * 4;
    ctx.fillStyle = '#7a4a2e';
    ctx.beginPath();
    ctx.moveTo(bx - 62, by); ctx.lineTo(bx + 62, by);
    ctx.lineTo(bx + 40, by + 24); ctx.lineTo(bx - 40, by + 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#96603c'; ctx.fillRect(bx - 62, by - 7, 124, 9);
    ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx, by - 6); ctx.lineTo(bx, by - 58); ctx.stroke();
    ctx.fillStyle = 'rgba(246,240,222,0.92)';
    ctx.beginPath(); ctx.moveTo(bx + 3, by - 56); ctx.lineTo(bx + 3, by - 12);
    ctx.lineTo(bx + 40, by - 12); ctx.closePath(); ctx.fill();
  } else if (w.spot.id === 'marsh') {
    for (let i = 0; i < 26; i++) { // reeds along the shallows
      const x = 448 + i * 20 + Math.sin(i * 9.1) * 7;
      const hgt = 56 + (i % 5) * 17;
      const sway = Math.sin(w.t * 1.6 + i) * 5;
      ctx.strokeStyle = i % 3 ? '#4a7d4f' : '#6a9a58'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(x, 640);
      ctx.quadraticCurveTo(x + sway * 0.4, 640 - hgt * 0.6, x + sway, 640 - hgt);
      ctx.stroke();
      if (i % 4 === 0) { ctx.fillStyle = '#7a5230'; ctx.fillRect(x + sway - 3, 640 - hgt - 16, 6, 18); }
    }
    ctx.fillStyle = '#3f7d55'; // lily pads
    for (let i = 0; i < 8; i++) {
      const x = 520 + i * 56 + Math.sin(i * 5.3) * 16, y = 500 + (i % 3) * 46;
      ctx.beginPath(); ctx.ellipse(x, y, 21, 7, 0, 0.3, TAU - 0.3); ctx.fill();
      if (i % 3 === 0) { ctx.fillStyle = '#f2a7c3'; ctx.beginPath(); ctx.arc(x, y - 4, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#3f7d55'; }
    }
  } else if (w.spot.id === 'rocks') {
    ctx.fillStyle = '#3a454e';
    for (const [x, y, s] of [[700, 668, 90], [836, 690, 120], [580, 694, 70], [918, 640, 66]]) {
      ctx.beginPath();
      ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.4, y - s * 0.52);
      ctx.lineTo(x + s * 0.25, y - s * 0.66); ctx.lineTo(x + s, y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.52);
      ctx.lineTo(x + s * 0.25, y - s * 0.66); ctx.lineTo(x + s * 0.1, y - s * 0.2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a454e';
    }
  } else if (w.spot.id === 'cove') {
    // lantern string arcing over the water
    ctx.strokeStyle = 'rgba(30,30,40,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(392, 300);
    ctx.quadraticCurveTo(660, 392, 940, 292); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = lerp(lerp(392, 660, t), lerp(660, 940, t), t);
      const y = lerp(lerp(300, 392, t), lerp(392, 292, t), t);
      const sway = Math.sin(w.t * 1.8 + i * 1.3) * 3;
      const warm = i % 2 ? '#ffb84d' : '#ff8a6b';
      const halo = ctx.createRadialGradient(x + sway, y + 16, 2, x + sway, y + 16, 34);
      halo.addColorStop(0, 'rgba(255,190,100,0.55)'); halo.addColorStop(1, 'rgba(255,190,100,0)');
      ctx.fillStyle = halo; ctx.fillRect(x + sway - 36, y - 20, 72, 72);
      ctx.fillStyle = warm;
      ctx.beginPath(); ctx.ellipse(x + sway, y + 16, 10, 13, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7a3b26'; ctx.fillRect(x + sway - 6, y + 1, 12, 4);
      ctx.fillRect(x + sway - 6, y + 27, 12, 4);
    }
  }
}

function drawShadows(ctx, w) {
  for (const s of w.shadows) {
    const dir = s.vx >= 0 ? 1 : -1;
    drawFish(ctx, s.sp, s.x, s.y + Math.sin(s.phase) * 5, 44 * s.size,
             dir, s.phase * 2.2, 0.34);
  }
}

function drawPier(ctx, w) {
  const deckY = ANGLER.deckY;
  // posts into the water
  ctx.fillStyle = '#4a3421';
  for (const x of [36, 150, 264, 378]) {
    ctx.fillRect(x, deckY, 17, 190);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(x + 8, deckY + 96 + Math.sin(w.t * 2 + x) * 3, 26, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a3421';
  }
  // planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#8a6238' : '#96693c';
    ctx.fillRect(i * 48, deckY - 14, 46, 16);
  }
  ctx.fillStyle = '#6e4c28'; ctx.fillRect(0, deckY + 2, 432, 9);
  ctx.strokeStyle = 'rgba(60,38,18,0.6)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 48, deckY - 14); ctx.lineTo(i * 48, deckY + 2); ctx.stroke(); }
  // crates, barrel, coiled rope, the ledger bucket
  ctx.fillStyle = '#a87c46'; ctx.fillRect(52, deckY - 62, 52, 48);
  ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 3; ctx.strokeRect(52, deckY - 62, 52, 48);
  ctx.beginPath(); ctx.moveTo(52, deckY - 62); ctx.lineTo(104, deckY - 14);
  ctx.moveTo(104, deckY - 62); ctx.lineTo(52, deckY - 14); ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.ellipse(138, deckY - 34, 21, 34, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = 3;
  for (const dy of [-52, -34, -16]) { ctx.beginPath(); ctx.ellipse(138, deckY + dy + 18, 21, 6, 0, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = '#c9b183'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(392, deckY - 8, 24, 8, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(392, deckY - 12, 16, 6, 0, 0, TAU); ctx.stroke();
  // bucket of the day's catch, fish tails poking out once caught
  ctx.fillStyle = '#5a7d8a';
  ctx.beginPath(); ctx.moveTo(232, deckY - 40); ctx.lineTo(272, deckY - 40);
  ctx.lineTo(266, deckY - 6); ctx.lineTo(238, deckY - 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#47656f'; ctx.fillRect(230, deckY - 45, 44, 7);
  const tails = Math.min(4, w.caughtToday);
  for (let i = 0; i < tails; i++) {
    const c = w.log[w.log.length - 1 - i];
    if (c) drawFish(ctx, c.sp, 244 + i * 7, deckY - 50, 30, i % 2 ? 1 : -1, w.t * 3 + i, 0.95);
  }
}

function drawAngler(ctx, w) {
  const x = ANGLER.x, deck = ANGLER.deckY - 14;
  const fighting = w.mode === 'reeling';
  const lean = fighting ? clamp((w.hooked?.tension || 0) / 160, 0, 0.5)
             : w.mode === 'charging' ? -0.16 - w.power * 0.1 : Math.sin(w.t * 1.4) * 0.02;
  ctx.save(); ctx.translate(x, deck); ctx.rotate(-lean * 0.35);
  // legs + boots
  ctx.strokeStyle = '#33566b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-13, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -58); ctx.lineTo(17, -4); ctx.stroke();
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(-22, -8, 20, 8); ctx.fillRect(10, -8, 20, 8);
  // coat
  ctx.fillStyle = '#c9552e';
  ctx.beginPath();
  ctx.moveTo(-17, -58); ctx.quadraticCurveTo(-21, -108, -8, -118);
  ctx.lineTo(15, -118); ctx.quadraticCurveTo(24, -92, 19, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8431f'; ctx.fillRect(-17, -66, 38, 8); // belt
  // head + sou'wester hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(4, -132, 14, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.ellipse(4, -142, 25, 7, -0.08, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -144, 14, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#2c3e4a';
  ctx.beginPath(); ctx.arc(12, -131, 2.2, 0, TAU); ctx.fill(); // eye
  // arms to the rod grip
  const gripX = 52, gripY = -96 + lean * 26;
  ctx.strokeStyle = '#c9552e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10, -110); ctx.quadraticCurveTo(34, -104, gripX, gripY); ctx.stroke();
  ctx.strokeStyle = '#a8431f';
  ctx.beginPath(); ctx.moveTo(8, -102); ctx.quadraticCurveTo(28, -90, gripX - 12, gripY + 9); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(gripX, gripY, 6, 0, TAU); ctx.fill();
  ctx.restore();
  // the rod: grip to tip, bending under load
  const bendAmt = fighting ? clamp(w.hooked.tension / 100, 0, 1.6) * 34
                : w.mode === 'charging' ? -w.power * 22 : 4;
  const gx = x + 52, gy = deck - 96 + lean * 26;
  ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx - 26, gy + 13); ctx.lineTo(gx, gy); ctx.stroke();
  ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(gx, gy);
  ctx.quadraticCurveTo((gx + ROD_TIP.x) / 2, (gy + ROD_TIP.y) / 2 - 16 + bendAmt * 0.7,
                       ROD_TIP.x, ROD_TIP.y + bendAmt);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(gx - 4, gy + 11, 8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8a6d14';
  ctx.beginPath(); ctx.arc(gx - 4, gy + 11, 3.4, 0, TAU); ctx.fill();
  w._rodTipDrawn = { x: ROD_TIP.x, y: ROD_TIP.y + bendAmt };
}

function drawLineAndFish(ctx, w) {
  const tip = w._rodTipDrawn || ROD_TIP;
  const bob = w.bobber;
  if (w.mode === 'idle' || w.mode === 'title') {
    // aim marker on the water
    if (w.mode === 'idle') {
      const pulse = 1 + Math.sin(w.t * 4) * 0.14;
      ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(w.aim.x, w.aim.y, 26 * pulse, 9 * pulse, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(w.aim.x, w.aim.y, 7, 3, 0, 0, TAU); ctx.stroke();
      ctx.setLineDash([3, 7]);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo((tip.x + w.aim.x) / 2, Math.min(tip.y, w.aim.y) - 130, w.aim.x, w.aim.y);
      ctx.stroke(); ctx.setLineDash([]);
    }
    return;
  }
  if (!bob) return;
  const pos = fishPos(w);
  const endX = pos ? pos.x : bob.x;
  const endY = pos ? pos.y : bob.y;
  const tensionFrac = w.hooked ? clamp(w.hooked.tension / 120, 0, 1) : 0;
  const sag = lerp(46, 2, tensionFrac) * (w.mode === 'flying' ? 0.3 : 1);
  ctx.strokeStyle = tensionFrac > 0.78 ? '#ffd9d0' : 'rgba(245,250,252,0.92)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + endX) / 2, (tip.y + endY) / 2 + sag, endX, endY);
  ctx.stroke();
  if (pos && w.hooked) {
    const h = w.hooked;
    const size = 74 * h.size + h.sp.rarity * 9;
    const dir = h.pullDir > 0 ? 1 : -1;
    const tilt = pos.leap > 6 ? -0.5 * dir : Math.sin(h.thrash) * 0.16;
    ctx.save(); ctx.translate(pos.x, pos.y); ctx.rotate(tilt); ctx.translate(-pos.x, -pos.y);
    drawFish(ctx, h.sp, pos.x, pos.y, size, dir, h.thrash * 2.4, 1);
    ctx.restore();
    // hook glint at the mouth
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(endX + dir * size * 0.48, endY, 3.2, 0, TAU); ctx.fill();
    if (pos.leap <= 6 && Math.sin(w.t * 9) > 0.55) {
      ctx.strokeStyle = 'rgba(240,252,255,0.75)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(pos.x, pos.y + size * 0.2, size * 0.55, 9, 0, 0, TAU); ctx.stroke();
    }
  } else if (bob.landed || w.mode === 'waiting' || w.mode === 'bite') {
    const dip = w.mode === 'bite' ? 9 + Math.sin(w.t * 26) * 3 : Math.sin(w.t * 2.6) * 2.6;
    drawBobber(ctx, bob.x, bob.y + dip);
    if (w.mode === 'bite') {
      ctx.fillStyle = '#ffdf4d';
      ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 5;
      ctx.font = '900 54px Georgia, serif'; ctx.textAlign = 'center';
      const by = bob.y - 44 + Math.sin(w.t * 14) * 4;
      ctx.strokeText('!', bob.x, by); ctx.fillText('!', bob.x, by);
    }
  } else {
    drawBobber(ctx, bob.x, bob.y);
  }
}
function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#f6f0e2';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(30,50,60,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#2c3e4a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y - 20); ctx.stroke();
  ctx.fillStyle = '#ffdf4d'; ctx.beginPath(); ctx.arc(x, y - 22, 3.6, 0, TAU); ctx.fill();
}

function drawEffects(ctx, w) {
  for (const r of w.ripples) {
    ctx.strokeStyle = `rgba(235,250,255,${0.55 * (r.life / r.max)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.34, 0, 0, TAU); ctx.stroke();
  }
  for (const p of w.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawRain(ctx, w) {
  ctx.strokeStyle = 'rgba(200,230,245,0.5)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = (i * 137 + w.t * 260) % (SCENE_W + 60) - 30;
    const y = (i * 89 + w.t * 620) % H;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(40,70,100,0.16)'; ctx.fillRect(0, 0, SCENE_W, H);
}
function drawFireflies(ctx, w) {
  for (let i = 0; i < 22; i++) {
    const x = 440 + ((i * 173) % 500) + Math.sin(w.t * 0.9 + i * 2.4) * 22;
    const y = 400 + ((i * 97) % 210) + Math.cos(w.t * 1.2 + i * 1.7) * 14;
    const a = 0.35 + 0.6 * Math.abs(Math.sin(w.t * 1.6 + i * 2.9));
    ctx.fillStyle = `rgba(255,230,150,${a})`;
    ctx.shadowColor = '#ffe696'; ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill();
  }
  ctx.shadowBlur = 0;
}
