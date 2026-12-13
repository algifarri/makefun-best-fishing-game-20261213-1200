// SPDX-License-Identifier: MIT
// main.js — boot and the frame loop: fit the 1280x720 harbour to the window,
// step the world, drain its sound events, draw scene then ledger.
import { W, H } from './config.js';
import { newGame, update } from './world.js';
import { drawScene } from './render.js';
import { drawHud } from './hud.js';
import { makeInput } from './input.js';
import { playEvent } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const w = newGame(seed);
const shot = params.get('shot');
if (shot) stageShot(w, shot);

let scale = 1, ox = 0, oy = 0;
function fit() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  scale = Math.min(canvas.width / W, canvas.height / H);
  ox = (canvas.width - W * scale) / 2;
  oy = (canvas.height - H * scale) / 2;
}
addEventListener('resize', fit);
fit();
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) * (canvas.width / r.width);
  const py = (e.clientY - r.top) * (canvas.height / r.height);
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}
const input = makeInput(w, canvas, toGame);

let last = performance.now(), statusT = 0, gullT = 9;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    update(w, dt, input.poll());
    gullT -= dt;
    if (gullT < 0) { gullT = 14 + (w.t % 7); w.events.push('gull'); }
    for (const ev of w.events.splice(0)) playEvent(ev);
    statusT -= dt;
    if (statusT < 0) {
      statusT = 1;
      status.textContent = `Day ${w.day}, ${w.caughtToday} fish caught, ` +
        `day worth ${w.worthToday} coins, ${w.coins} coins in hand.`;
    }
  }
  ctx.fillStyle = '#0b2233';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(ox, oy); ctx.scale(scale, scale);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  drawScene(ctx, w);
  drawHud(ctx, w);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
