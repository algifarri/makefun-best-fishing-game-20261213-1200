// SPDX-License-Identifier: MIT
// render-fish.js — every species drawn from its config: body plan, pattern,
// colours. One function, so a fish looks like itself in the water, on the
// line, in the catch card and in the log.
import { TAU } from './random.js';

const PLANS = { // length/height of the body ellipse, tail size, fin sweep
  slim:    { l: 1.0, h: 0.34, tail: 0.34 },
  deep:    { l: 0.92, h: 0.52, tail: 0.36 },
  round:   { l: 0.95, h: 0.5, tail: 0.32 },
  long:    { l: 1.25, h: 0.3, tail: 0.3 },
  torpedo: { l: 1.2, h: 0.42, tail: 0.44 },
  disc:    { l: 0.85, h: 0.78, tail: 0.26 },
  eel:     { l: 1.45, h: 0.22, tail: 0.2 },
  boot:    { l: 0.8, h: 0.6, tail: 0 },
};

// drawFish(ctx, species, x, y, sizePx, dir, wiggle, alpha)
// dir: 1 faces right, -1 faces left. wiggle: tail-beat phase in radians.
export function drawFish(ctx, sp, x, y, size, dir = 1, wiggle = 0, alpha = 1) {
  const plan = PLANS[sp.shape] || PLANS.slim;
  const L = size * plan.l, Hh = size * plan.h;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  if (sp.glow) { ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 26; }
  if (sp.shape === 'boot') return drawBoot(ctx, sp, L, Hh, wiggle), ctx.restore();

  const bend = Math.sin(wiggle) * Hh * 0.22;
  // tail fin, beating
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, bend * 0.4);
  ctx.quadraticCurveTo(-L * (0.42 + plan.tail), -Hh * 0.85 + bend, -L * (0.5 + plan.tail), -Hh * 0.1 + bend);
  ctx.quadraticCurveTo(-L * (0.5 + plan.tail), Hh * 0.55 + bend, -L * 0.42, Hh * 0.28);
  ctx.closePath(); ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -Hh * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -Hh * 0.95, L * 0.24, -Hh * 0.4);
  ctx.quadraticCurveTo(L * 0.02, -Hh * 0.3, -L * 0.18, -Hh * 0.42);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.quadraticCurveTo(L * 0.28, -Hh * 0.58, -L * 0.1, -Hh * 0.5);
  ctx.quadraticCurveTo(-L * 0.44, -Hh * 0.34 + bend * 0.3, -L * 0.46, bend * 0.35);
  ctx.quadraticCurveTo(-L * 0.44, Hh * 0.36 + bend * 0.3, -L * 0.05, Hh * 0.52);
  ctx.quadraticCurveTo(L * 0.3, Hh * 0.52, L * 0.5, 0);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  drawPattern(ctx, sp, L, Hh);
  // wet sheen along the back
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(L * 0.08, -Hh * 0.3, L * 0.34, Hh * 0.13, -0.08, 0, TAU);
  ctx.fill();
  ctx.restore();
  // pectoral fin, rowing
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(L * 0.14, Hh * 0.18);
  ctx.rotate(0.7 + Math.sin(wiggle * 1.4) * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, Hh * 0.22, Hh * 0.13, Hh * 0.3, 0, 0, TAU);
  ctx.fill(); ctx.restore();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,40,50,0.35)'; ctx.lineWidth = Math.max(1.4, size * 0.02);
  ctx.beginPath(); ctx.arc(L * 0.3, 0, Hh * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.36, -Hh * 0.12, Math.min(6, Math.max(2.6, size * 0.045)), 0, TAU); ctx.fill();
  ctx.fillStyle = '#14242e';
  ctx.beginPath(); ctx.arc(L * 0.375, -Hh * 0.12, Math.min(3.4, Math.max(1.5, size * 0.026)), 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,0.55)';
  ctx.beginPath(); ctx.arc(L * 0.47, Hh * 0.1, Hh * 0.11, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, sp, L, Hh) {
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(18,38,48,0.28)';
    for (let i = 0; i < 4; i++) {
      const x = L * (0.16 - i * 0.17);
      ctx.beginPath();
      ctx.moveTo(x, -Hh * 0.55); ctx.lineTo(x + L * 0.055, -Hh * 0.55);
      ctx.lineTo(x - L * 0.02, Hh * 0.55); ctx.lineTo(x - L * 0.075, Hh * 0.55);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(18,38,48,0.3)';
    const pts = [[0.22, -0.18], [0.05, 0.08], [-0.12, -0.22], [-0.26, 0.05], [0.14, 0.24], [-0.05, -0.34]];
    for (const [px, py] of pts) {
      ctx.beginPath(); ctx.arc(L * px, Hh * py, Hh * 0.09, 0, TAU); ctx.fill();
    }
  } else if (sp.pattern === 'blotch') {
    ctx.fillStyle = sp.fin;
    const pts = [[0.18, -0.16, 0.3], [-0.1, 0.14, 0.36], [-0.3, -0.18, 0.24], [0.02, -0.34, 0.2]];
    for (const [px, py, r] of pts) {
      ctx.beginPath(); ctx.ellipse(L * px, Hh * py, Hh * r, Hh * r * 0.72, 0.4, 0, TAU); ctx.fill();
    }
  } else if (sp.pattern === 'glow') {
    ctx.fillStyle = 'rgba(140,255,220,0.9)';
    ctx.shadowColor = '#7dffd8'; ctx.shadowBlur = 12;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(L * (0.3 - i * 0.13), Math.sin(i * 1.7) * Hh * 0.16, Math.max(2, Hh * 0.07), 0, TAU);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  } else if (sp.pattern === 'plates') {
    ctx.strokeStyle = 'rgba(20,30,28,0.4)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(L * (0.24 - i * 0.16), 0, Hh * 0.42, -1.2, 1.2); ctx.stroke();
    }
  }
}

function drawBoot(ctx, sp, L, Hh, wiggle) {
  ctx.rotate(Math.sin(wiggle) * 0.18);
  ctx.fillStyle = sp.body;
  ctx.beginPath(); // a boot, hauled up by the toe
  ctx.moveTo(-L * 0.18, -Hh * 0.75); ctx.lineTo(L * 0.22, -Hh * 0.75);
  ctx.lineTo(L * 0.22, Hh * 0.25); ctx.quadraticCurveTo(L * 0.62, Hh * 0.4, L * 0.6, Hh * 0.72);
  ctx.lineTo(-L * 0.2, Hh * 0.72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = sp.fin;
  ctx.fillRect(-L * 0.22, Hh * 0.66, L * 0.86, Hh * 0.16); // sole
  ctx.fillRect(-L * 0.2, -Hh * 0.82, L * 0.46, Hh * 0.14); // cuff
  ctx.strokeStyle = '#d8c9a8'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-L * 0.1, -Hh * (0.5 - i * 0.3));
    ctx.lineTo(L * 0.14, -Hh * (0.36 - i * 0.3));
    ctx.stroke();
  }
}
