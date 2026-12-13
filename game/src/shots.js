// SPDX-License-Identifier: MIT
// shots.js — staged scenes for screenshots, built only from real rules:
// real casts, real catches in the log, a real hooked fish mid-fight.
// ?shot=cover|dawn|shop|ledger&seed=7 freezes the frame for the camera.
import { SPECIES, SPOTS } from './config.js';
import { splash } from './world.js';

function logCatch(w, spId, kg, value, at, spot) {
  const sp = SPECIES.find((s) => s.id === spId);
  const c = { sp, kg, value, size: 0.55 + (kg / sp.kg[1]) * 0.95,
              isNew: !w.dex[spId], style: 40, at, spot };
  w.log.push(c); w.dex[spId] = (w.dex[spId] || 0) + 1;
  w.caughtToday++; w.worthToday += value; w.kgToday += kg;
  if (!w.best || value > w.best.value) w.best = c;
  return c;
}
function hookFish(w, spId, kg, value, opts = {}) {
  const sp = SPECIES.find((s) => s.id === spId);
  w.bobber = { x: opts.x ?? 780, y: opts.y ?? 560, tx: opts.x ?? 780, ty: opts.y ?? 560, landed: true };
  w.hooked = { sp, kg, value, size: 0.55 + (kg / sp.kg[1]) * 0.95,
    dist: opts.dist ?? 0.62, tension: opts.tension ?? 78, stamina: opts.stamina ?? 64,
    surgeT: 9, surge: opts.surge ?? 0.7, pullDir: opts.pullDir ?? 1,
    angle: opts.angle ?? 0.18, slackT: 0, thrash: 2.2, leaping: opts.leaping ?? 0.34 };
  w.style = opts.style ?? 58;
  w.mode = 'reeling';
  splash(w, w.bobber.x, w.bobber.y, 26);
}

export function stageShot(w, name) {
  w.t = 12.4;
  if (name === 'cover') {
    // Golden hour at Lantern Cove: a legendary koi leaping on the line,
    // seven fish already counted in the log, the day worth real coins.
    w.spot = SPOTS[3]; w.permits.cove = true; w.permits.rocks = true;
    w.clock = 17 * 60 + 38; w.coins = 186; w.day = 3;
    w.gear = { rod: 2, line: 2, cooler: 1, lantern: 1 };
    w.bait = 'fly'; w.baitCount = { worm: 9, shrimp: 6, minnow: 4, fly: 3 };
    w.quest = { id: 'worth', n: 300, reward: 80, text: (q) => `Land ${q.n} coins of fish` };
    logCatch(w, 'perch', 1.1, 20, 430, 'pier');
    logCatch(w, 'koi', 2.4, 104, 565, 'marsh');
    logCatch(w, 'bass', 2.9, 116, 712, 'pier');
    logCatch(w, 'trout', 1.8, 128, 884, 'rocks');
    logCatch(w, 'snapper', 3.6, 242, 968, 'rocks');
    logCatch(w, 'eel', 1.9, 144, 1012, 'cove');
    logCatch(w, 'opah', 4.8, 605, 1036, 'cove');
    hookFish(w, 'koiKing', 7.6, 1980, { x: 812, y: 566, dist: 0.58, tension: 96 });
    w.message = 'The Koi of the Ledger is ON the line!';
    w.messageT = 99;
  } else if (name === 'dawn') {
    // Dawn at the marsh: bobber down, bite about to break, shadows closing in.
    w.spot = SPOTS[1]; w.clock = 6 * 60 + 52; w.coins = 64; w.day = 2;
    w.quest = { id: 'count', n: 6, reward: 60, text: (q) => `Catch ${q.n} fish today` };
    logCatch(w, 'sprat', 0.4, 6, 392, 'pier');
    logCatch(w, 'reedling', 0.7, 25, 404, 'marsh');
    logCatch(w, 'mullet', 1.6, 27, 410, 'marsh');
    w.bobber = { x: 724, y: 548, tx: 724, ty: 548, landed: true };
    w.mode = 'bite'; w.waitT = 0.1;
    w.message = 'BITE! Strike now — SPACE or click!';
    w.messageT = 99;
  } else if (name === 'shop') {
    w.spot = SPOTS[0]; w.clock = 15 * 60 + 20; w.coins = 342; w.day = 2;
    w.gear = { rod: 1, line: 1, cooler: 0, lantern: 1 };
    w.permits.rocks = true;
    w.quest = { id: 'rare', n: 2, reward: 110, text: (q) => `Catch ${q.n} Rare+ fish` };
    logCatch(w, 'bass', 3.1, 124, 470, 'pier');
    logCatch(w, 'snapper', 4.2, 282, 640, 'rocks');
    logCatch(w, 'trout', 2.2, 157, 812, 'rocks');
    logCatch(w, 'tuna', 6.4, 638, 902, 'rocks');
    w.shopSel = 0;
    w.mode = 'shop';
  } else if (name === 'ledger') {
    w.spot = SPOTS[3]; w.permits.cove = true; w.permits.rocks = true;
    w.clock = 19 * 60 + 52; w.day = 3; w.coins = 1548;
    w.gear = { rod: 2, line: 2, cooler: 1, lantern: 1 };
    w.bait = 'fly'; w.baitCount = { worm: 9, shrimp: 6, minnow: 4, fly: 2 };
    w.quest = { id: 'worth', n: 300, reward: 80, text: (q) => `Land ${q.n} coins of fish` };
    w.questDone = true;
    logCatch(w, 'perch', 1.1, 20, 430, 'pier');
    logCatch(w, 'koi', 2.4, 104, 565, 'marsh');
    logCatch(w, 'bass', 2.9, 116, 712, 'pier');
    logCatch(w, 'trout', 1.8, 128, 884, 'rocks');
    logCatch(w, 'snapper', 3.6, 242, 968, 'rocks');
    logCatch(w, 'eel', 1.9, 144, 1012, 'cove');
    logCatch(w, 'opah', 4.8, 605, 1036, 'cove');
    logCatch(w, 'koiKing', 7.6, 1980, 1088, 'cove');
    w.daySummary = { day: 3, caught: w.caughtToday, kg: w.kgToday,
      sold: w.worthToday, best: w.best, questDone: true, coins: 1548 + w.worthToday,
      dexCount: 11 };
    w.mode = 'dayend';
  }
  return w;
}
