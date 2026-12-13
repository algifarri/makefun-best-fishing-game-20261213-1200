// SPDX-License-Identifier: MIT
// input.js — keyboard + mouse, translated into the verbs world.js knows:
// aim, charge, strike, reel, steer, and the ledger keys (shop/log/help).
import { SPOTS, SCENE_W } from './config.js';
import { beginCharge, releaseCast, strike, keepCatch, setSpot, cycleBait,
         shopRows, buyRow, nextDay } from './world.js';
import { ensureAudio } from './audio.js';
import { clamp } from './random.js';

export function makeInput(w, canvas, toGame) {
  const input = { reel: false, steer: 0, keys: new Set(), mouseX: 720 };
  const press = () => { // the one button: charge / strike / reel / confirm
    ensureAudio();
    if (w.mode === 'title') { w.mode = 'idle'; return; }
    if (w.mode === 'idle') beginCharge(w);
    else if (w.mode === 'waiting' || w.mode === 'bite') strike(w);
    else if (w.mode === 'reeling') input.reel = true;
    else if (w.mode === 'caught') keepCatch(w, true);
    else if (w.mode === 'dayend') nextDay(w);
  };
  const release = () => {
    if (w.mode === 'charging') releaseCast(w);
    input.reel = false;
  };
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    input.keys.add(k);
    ensureAudio();
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      if (w.mode === 'shop' && k === 'enter') buyRow(w, shopRows(w)[w.shopSel]);
      else press();
    } else if (k >= '1' && k <= '4') setSpot(w, SPOTS[Number(k) - 1]);
    else if (k === 'q') cycleBait(w);
    else if (k === 'k') keepCatch(w, true);
    else if (k === 'r') keepCatch(w, false);
    else if (k === 'b') toggle(w, 'shop');
    else if (k === 'l') toggle(w, 'log');
    else if (k === 'h') toggle(w, 'help');
    else if (k === 'p') toggle(w, 'pause');
    else if (k === 'escape') {
      if (['shop', 'log', 'help', 'pause'].includes(w.mode)) w.mode = w.prevMode === 'pause' ? 'idle' : w.prevMode;
    } else if (k === 'arrowup' || k === 'w') {
      if (w.mode === 'shop') w.shopSel = Math.max(0, w.shopSel - 1);
    } else if (k === 'arrowdown' || k === 's') {
      if (w.mode === 'shop') w.shopSel = Math.min(shopRows(w).length - 1, w.shopSel + 1);
    }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    input.keys.delete(k);
    if (k === ' ') release();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    input.mouseX = p.x;
    if (p.x < SCENE_W) {
      w.aim.x = clamp(p.x, 470, 935);
      w.aim.y = clamp(p.y, 452, 672);
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    ensureAudio();
    if (w.mode === 'shop') {
      const rows = shopRows(w);
      const i = Math.floor((p.y - 158) / 47);
      if (p.x > 96 && p.x < 856 && i >= 0 && i < rows.length) {
        w.shopSel = i; buyRow(w, rows[i]);
      }
      return;
    }
    if (p.y < 62 && p.x < 690 && (w.mode === 'idle' || w.mode === 'title')) {
      const i = Math.floor((p.x - 16) / 168);
      if (SPOTS[i]) { setSpot(w, SPOTS[i]); return; }
    }
    if (w.mode === 'caught') { keepCatch(w, p.x < 500); return; }
    press();
  });
  window.addEventListener('pointerup', () => release());
  input.poll = () => {
    let steer = 0;
    if (input.keys.has('a') || input.keys.has('arrowleft')) steer -= 1;
    if (input.keys.has('d') || input.keys.has('arrowright')) steer += 1;
    if (w.mode === 'reeling' && steer === 0)
      steer = clamp((input.mouseX - 700) / 260, -1, 1) * 0.8;
    input.steer = steer;
    if (w.mode !== 'reeling') input.reel = false;
    return input;
  };
  return input;
}
function toggle(w, mode) {
  if (w.mode === mode) { w.mode = w.prevMode === mode ? 'idle' : w.prevMode; return; }
  if (['reeling', 'bite', 'charging', 'flying', 'caught', 'dayend'].includes(w.mode)) return;
  w.prevMode = w.mode === 'title' ? 'idle' : w.mode;
  w.mode = mode;
}
