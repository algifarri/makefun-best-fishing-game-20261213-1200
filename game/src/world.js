// SPDX-License-Identifier: MIT
// world.js — the day itself: cast, wait, bite, reel, log, shop, ledger.
// Pure state + rules (no DOM, no audio): main.js feeds input, render reads,
// and every sound-worthy moment is queued on w.events for audio.js.
import { SPOTS, WEATHERS, SPECIES, BAITS, GEAR, QUESTS, phaseAt,
         DAY_START, DAY_END, MIN_PER_SEC } from './config.js';
import { makeRng, clamp, lerp } from './random.js';

export const ROD_TIP = { x: 428, y: 318 };
export const ANGLER = { x: 318, deckY: 452 };

export function newGame(seed = 7) {
  const rng = makeRng(seed);
  const w = {
    rng, seed, t: 0, mode: 'title', prevMode: 'idle',
    day: 1, clock: DAY_START, weather: WEATHERS[2],
    spot: SPOTS[0], permits: { pier: true, marsh: true, rocks: false, cove: false },
    coins: 40, caughtToday: 0, worthToday: 0, kgToday: 0, released: 0,
    log: [], dex: {}, best: null, lifetimeCoins: 0,
    bait: 'worm', baitCount: { worm: 14, shrimp: 4, minnow: 2, fly: 1 },
    gear: { rod: 0, line: 0, cooler: 0, lantern: 0 },
    quest: null, questDone: false,
    aim: { x: 720, y: 520 }, power: 0, powerDir: 1,
    bobber: null, castAnim: 0, waitT: 0, biteAt: 0, nibbles: [],
    hooked: null, lastCatch: null, message: '', messageT: 0,
    shadows: [], particles: [], ripples: [], events: [],
    shopSel: 0, shopTab: 'gear', logScroll: 0, style: 0,
    daySummary: null, casts: 0, escapes: 0, snaps: 0,
  };
  startDay(w, true);
  seedShadows(w);
  return w;
}

export function gearTier(w, id) {
  const track = GEAR.find((g) => g.id === id);
  return track.tiers[w.gear[id]];
}
export function startDay(w, first = false) {
  if (!first) { w.day++; }
  w.clock = DAY_START + (first ? 35 : 0);
  w.weather = w.rng.pick(WEATHERS);
  w.caughtToday = 0; w.worthToday = 0; w.kgToday = 0; w.log = [];
  w.questDone = false;
  const q = w.rng.pick(QUESTS);
  w.quest = { ...q, ...q.make(w.rng) };
  w.bobber = null; w.hooked = null; w.lastCatch = null;
  if (w.mode !== 'title') w.mode = 'idle';
  say(w, `Day ${w.day} — ${w.weather.name}. ${w.weather.blurb}`);
}
function seedShadows(w) {
  w.shadows = [];
  for (let i = 0; i < 7; i++) w.shadows.push(newShadow(w));
}
function newShadow(w) {
  const pool = SPECIES.filter((s) => !s.junk && s.spots.includes(w.spot.id));
  return { sp: w.rng.pick(pool), x: w.rng.range(470, 930), y: w.rng.range(470, 665),
           vx: w.rng.range(-14, 14) || 8, phase: w.rng.range(0, 6.28),
           size: w.rng.range(0.6, 1.25) };
}
export function say(w, text) { w.message = text; w.messageT = 4.5; }
function emit(w, name) { w.events.push(name); }
export function splash(w, x, y, n = 16, color = '#dff3f7') {
  for (let i = 0; i < n; i++) {
    const a = w.rng.range(-2.6, -0.5), sp = w.rng.range(40, 190);
    w.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: w.rng.range(0.35, 0.8), max: 0.8, r: w.rng.range(1.5, 3.6), color, grav: 520 });
  }
  w.ripples.push({ x, y, r: 6, life: 1.6, max: 1.6 });
}

// ---- choosing where and with what --------------------------------------
export function setSpot(w, spot) {
  if (w.mode !== 'idle' && w.mode !== 'title') return false;
  if (!w.permits[spot.id]) {
    if (w.coins >= spot.permit) {
      w.coins -= spot.permit; w.permits[spot.id] = true;
      say(w, `Permit bought: ${spot.name} is yours to fish.`);
      emit(w, 'coin');
    } else {
      say(w, `${spot.name} needs a ${spot.permit}-coin permit (you have ${w.coins}).`);
      emit(w, 'deny'); return false;
    }
  }
  w.spot = spot; seedShadows(w);
  say(w, `${spot.name} — ${spot.blurb}`);
  return true;
}
export function cycleBait(w) {
  const ids = BAITS.map((b) => b.id);
  let i = ids.indexOf(w.bait);
  for (let k = 0; k < ids.length; k++) {
    i = (i + 1) % ids.length;
    if (w.baitCount[ids[i]] > 0) { w.bait = ids[i]; break; }
  }
  const b = BAITS.find((x) => x.id === w.bait);
  say(w, `Bait: ${b.name} ×${w.baitCount[w.bait]}. ${b.blurb}`);
}

// ---- the cast ------------------------------------------------------------
export function beginCharge(w) {
  if (w.mode !== 'idle') return;
  if (w.baitCount[w.bait] <= 0) { say(w, `Out of ${w.bait}! Press B for the shop.`); emit(w, 'deny'); return; }
  w.mode = 'charging'; w.power = 0; w.powerDir = 1;
}
export function releaseCast(w) {
  if (w.mode !== 'charging') return;
  const rod = gearTier(w, 'rod');
  // Power scales the throw toward the aim; the sweet band 55-85% lands true.
  const reach = clamp(w.power, 0, 1) * rod.cast;
  const tx = lerp(ROD_TIP.x + 60, w.aim.x, clamp(reach * 1.15, 0.12, 1.05));
  const ty = clamp(lerp(468, w.aim.y, clamp(reach, 0.1, 1)), 452, 672);
  w.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx, ty, landed: false };
  w.castAnim = 0; w.mode = 'flying'; w.casts++;
  w.baitCount[w.bait]--;
  emit(w, 'cast');
}
function landBobber(w) {
  const b = w.bobber;
  b.x = b.tx; b.y = b.ty; b.landed = true;
  splash(w, b.x, b.y, 20); emit(w, 'splash');
  w.mode = 'waiting'; w.waitT = 0;
  const phase = phaseAt(w.clock);
  const lantern = phase.sky === 'dusk' ? gearTier(w, 'lantern').dusk : 1;
  const feed = phase.feed * w.weather.bite * lantern;
  w.biteAt = clamp(w.rng.range(2.2, 7.5) / feed, 1.1, 9);
  w.nibbles = [];
  const n = w.rng.int(0, 2);
  for (let i = 0; i < n; i++) w.nibbles.push(w.biteAt * w.rng.range(0.3, 0.85));
  const depth = (b.y - 452) / 220;
  const zone = depth < 0.33 ? 'the shallows' : depth < 0.7 ? 'mid-water' : 'the deep';
  say(w, `Cast into ${zone}. Watch the bobber…`);
}

// Which fish answers this cast: spot, phase, bait and depth all vote.
export function pickSpecies(w) {
  const phase = phaseAt(w.clock).sky;
  const depth = w.bobber ? (w.bobber.y - 452) / 220 : 0.5;
  const rows = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(w.spot.id)) continue;
    let weight = [46, 26, 12, 4.5, 1.1][sp.rarity];
    if (sp.times.includes(phase)) weight *= 2.6; else weight *= 0.22;
    if (sp.bait.includes(w.bait)) weight *= 2.2; else weight *= 0.3;
    const [lo, hi] = w.spot.depth;
    if (depth >= lo && depth <= hi) weight *= 1.5;
    if (sp.rarity >= 3 && depth < 0.45) weight *= 0.25; // big fish keep deep
    if (w.weather.id === 'rain' && w.spot.id === 'marsh') weight *= 1.4;
    rows.push({ sp, w: weight });
  }
  return w.rng.weighted(rows).sp;
}
function rollFish(w, sp) {
  const t = Math.pow(w.rng.next(), 1.6); // most are modest, few are monsters
  const kg = lerp(sp.kg[0], sp.kg[1], t);
  const styleBonus = 1 + clamp(w.style, 0, 100) / 400;
  const value = Math.max(1, Math.round(kg * sp.coin * gearTier(w, 'cooler').value * styleBonus));
  return { sp, kg, value, size: 0.55 + (kg / sp.kg[1]) * 0.95 };
}

// ---- bite and the fight --------------------------------------------------
export function strike(w) {
  if (w.mode === 'waiting') {
    say(w, 'Too soon — you scared it off. Cast again.');
    w.bobber = null; w.mode = 'idle'; emit(w, 'deny');
    return;
  }
  if (w.mode !== 'bite') return;
  const sp = pickSpecies(w);
  const fish = rollFish(w, sp);
  w.style = 0;
  w.hooked = { ...fish, dist: 1, tension: 34, stamina: 55 + sp.pull * 38,
    surgeT: w.rng.range(1.2, 2.4), surge: 0, pullDir: w.rng.chance(0.5) ? -1 : 1,
    angle: 0, slackT: 0, thrash: w.rng.range(0, 6.28), leaping: 0 };
  w.mode = 'reeling';
  splash(w, w.bobber.x, w.bobber.y, 30); emit(w, 'hook');
  say(w, sp.junk ? 'Something heavy and… boot-shaped?' : 'HOOKED! Hold to reel — ease off when it surges!');
}
function loseFish(w, why) {
  w.escapes++;
  say(w, why);
  w.hooked = null; w.bobber = null; w.mode = 'idle';
  emit(w, 'escape');
}
function landFish(w) {
  const h = w.hooked;
  const isNew = !w.dex[h.sp.id];
  w.lastCatch = { sp: h.sp, kg: h.kg, value: h.value, size: h.size,
                  isNew, style: Math.round(w.style), at: w.clock, spot: w.spot.id };
  w.hooked = null; w.bobber = null; w.mode = 'caught';
  splash(w, 452, 470, 42); emit(w, h.sp.rarity >= 3 ? 'fanfare' : 'catch');
}
export function keepCatch(w, keep = true) {
  const c = w.lastCatch;
  if (!c || w.mode !== 'caught') return;
  if (keep) {
    w.caughtToday++; w.worthToday += c.value; w.kgToday += c.kg;
    w.log.push(c); w.dex[c.sp.id] = (w.dex[c.sp.id] || 0) + 1;
    if (!w.best || c.value > w.best.value) w.best = c;
    say(w, `${c.sp.name} logged: ${c.kg.toFixed(1)} kg, worth ${c.value} coins. Catch #${w.caughtToday} today.`);
    emit(w, 'coin');
    checkQuest(w);
  } else {
    w.released++;
    const baitBack = w.rng.pick(BAITS).id;
    w.baitCount[baitBack] += 2;
    say(w, `Released the ${c.sp.name}. The harbour approves (+2 ${baitBack}).`);
    emit(w, 'release');
  }
  w.lastCatch = null; w.mode = 'idle';
  if (w.clock >= DAY_END) endDay(w);
}
export function questProgress(w) {
  const q = w.quest;
  if (!q) return 0;
  if (q.id === 'count') return w.caughtToday;
  if (q.id === 'worth') return w.worthToday;
  if (q.id === 'weight') return Math.floor(w.kgToday);
  if (q.id === 'rare') return w.log.filter((c) => c.sp.rarity >= 2).length;
  if (q.id === 'spot') return w.log.filter((c) => c.spot === q.spot).length;
  return 0;
}
function checkQuest(w) {
  if (w.questDone || !w.quest) return;
  if (questProgress(w) >= w.quest.n) {
    w.questDone = true; w.coins += w.quest.reward;
    say(w, `Quest complete! +${w.quest.reward} coins chalked up.`);
    emit(w, 'fanfare');
  }
}

// ---- shop ------------------------------------------------------------------
export function shopRows(w) {
  const rows = [];
  for (const track of GEAR) {
    const lvl = w.gear[track.id];
    const next = track.tiers[lvl + 1];
    rows.push({ kind: 'gear', id: track.id, label: track.name,
      detail: next ? `${track.tiers[lvl].name} → ${next.name}` : `${track.tiers[lvl].name} (best)`,
      price: next ? next.price : null });
  }
  for (const b of BAITS) {
    rows.push({ kind: 'bait', id: b.id, label: `${b.name} ×${b.pack}`,
      detail: `have ${w.baitCount[b.id]} — ${b.blurb}`, price: b.price });
  }
  for (const s of SPOTS) {
    if (!w.permits[s.id]) rows.push({ kind: 'permit', id: s.id,
      label: `${s.name} permit`, detail: s.blurb, price: s.permit });
  }
  return rows;
}
export function buyRow(w, row) {
  if (!row || row.price == null) { say(w, 'Already the best the harbour sells.'); return false; }
  if (w.coins < row.price) { say(w, `Need ${row.price} coins — sell the day first.`); emit(w, 'deny'); return false; }
  w.coins -= row.price;
  if (row.kind === 'gear') { w.gear[row.id]++; say(w, `Bought: ${gearTier(w, row.id).name}.`); }
  if (row.kind === 'bait') {
    const b = BAITS.find((x) => x.id === row.id);
    w.baitCount[row.id] += b.pack; w.bait = row.id;
    say(w, `Bought ${b.name} ×${b.pack}.`);
  }
  if (row.kind === 'permit') { w.permits[row.id] = true; say(w, 'Permit stamped in the ledger.'); }
  emit(w, 'coin');
  return true;
}

// ---- the day ends ----------------------------------------------------------
export function endDay(w) {
  const sold = w.worthToday;
  w.coins += sold; w.lifetimeCoins += sold;
  w.daySummary = { day: w.day, caught: w.caughtToday, kg: w.kgToday, sold,
    best: w.best, questDone: w.questDone, coins: w.coins,
    dexCount: Object.keys(w.dex).length };
  w.mode = 'dayend'; w.bobber = null; w.hooked = null;
  emit(w, 'fanfare');
}
export function nextDay(w) { startDay(w); w.mode = 'idle'; seedShadows(w); }

// ---- per-frame update ------------------------------------------------------
export function update(w, dt, input) {
  w.t += dt;
  if (w.messageT > 0) w.messageT -= dt;
  for (const p of w.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt;
  }
  w.particles = w.particles.filter((p) => p.life > 0);
  for (const r of w.ripples) { r.life -= dt; r.r += 46 * dt; }
  w.ripples = w.ripples.filter((r) => r.life > 0);
  for (const s of w.shadows) {
    s.x += s.vx * dt; s.phase += dt * 2;
    if (s.x < 455 || s.x > 945) { s.vx *= -1; s.x = clamp(s.x, 455, 945); }
    if (w.bobber && w.mode === 'waiting' && Math.abs(s.x - w.bobber.x) < 130)
      s.x += Math.sign(w.bobber.x - s.x) * 9 * dt; // curious fish drift in
  }
  const fishing = ['idle', 'charging', 'flying', 'waiting', 'bite', 'reeling'].includes(w.mode);
  if (fishing) {
    w.clock += MIN_PER_SEC * dt * (w.mode === 'idle' ? 0.55 : 1);
    if (w.clock >= DAY_END && w.mode === 'idle') { endDay(w); return; }
    if (w.clock >= DAY_END + 25 && w.mode !== 'reeling') { endDay(w); return; }
  }
  if (w.mode === 'charging') {
    w.power += w.powerDir * dt * 0.85;
    if (w.power > 1) { w.power = 1; w.powerDir = -1; }
    if (w.power < 0) { w.power = 0; w.powerDir = 1; }
  } else if (w.mode === 'flying') {
    w.castAnim += dt / 0.75;
    const b = w.bobber, t = clamp(w.castAnim, 0, 1);
    b.x = lerp(ROD_TIP.x, b.tx, t);
    b.y = lerp(ROD_TIP.y, b.ty, t) - Math.sin(t * Math.PI) * 150;
    if (w.castAnim >= 1) landBobber(w);
  } else if (w.mode === 'waiting') {
    w.waitT += dt;
    for (const n of w.nibbles) {
      if (Math.abs(w.waitT - n) < dt) {
        w.ripples.push({ x: w.bobber.x, y: w.bobber.y, r: 4, life: 1.1, max: 1.1 });
        emit(w, 'nibble');
      }
    }
    if (w.waitT >= w.biteAt) {
      w.mode = 'bite'; w.waitT = 0;
      splash(w, w.bobber.x, w.bobber.y, 22); emit(w, 'bite');
      say(w, 'BITE! Strike now — SPACE or click!');
    }
  } else if (w.mode === 'bite') {
    w.waitT += dt;
    if (w.waitT > 0.85) loseFish(w, 'It spat the hook. Too slow on the strike.');
  } else if (w.mode === 'reeling') {
    updateFight(w, dt, input);
  }
}

function updateFight(w, dt, input) {
  const h = w.hooked;
  const rod = gearTier(w, 'rod'), line = gearTier(w, 'line');
  h.thrash += dt * (4 + h.sp.pull * 3);
  h.surgeT -= dt;
  if (h.surgeT <= 0) {
    h.surge = h.sp.pull * w.rng.range(0.8, 1.5);
    h.surgeT = w.rng.range(1.4, 2.8) / (0.6 + h.sp.pull * 0.4);
    h.pullDir = w.rng.chance(0.55) ? -h.pullDir : h.pullDir;
    h.leaping = 0.55;
    emit(w, 'surge');
  }
  h.surge = Math.max(0, h.surge - dt * 1.6);
  h.leaping = Math.max(0, h.leaping - dt);
  // Steering: the fish drags the line sideways; A/D (or mouse) counters.
  h.angle += h.pullDir * dt * (0.35 + h.surge * 0.5);
  h.angle += (input.steer || 0) * dt * 1.5;
  h.angle = clamp(h.angle, -1.25, 1.25);
  const centred = 1 - Math.abs(h.angle) / 1.25;
  const reeling = input.reel;
  if (reeling) {
    const gain = rod.reel * (0.055 + centred * 0.05) * (h.surge > 0.4 ? 0.35 : 1);
    h.dist -= gain * dt * (55 / Math.max(18, h.stamina));
    h.tension += dt * (20 + h.sp.pull * 18 + h.surge * 42) * w.weather.tension;
    h.stamina -= dt * (3.2 + centred * 3.4);
    if (Math.sin(h.thrash * 3.1) > 0.92) emit(w, 'reelClick');
  } else {
    h.tension -= dt * 30;
    h.dist += dt * 0.012 * h.sp.pull * (h.surge > 0.3 ? 2.2 : 1);
    h.stamina += dt * 0.7; // it rests while you rest
  }
  h.tension = clamp(h.tension, 0, line.tension + 30);
  // Style: living in the amber zone, centred, is what the ledger rewards.
  const frac = h.tension / line.tension;
  if (frac > 0.45 && frac < 0.85 && centred > 0.55) w.style = clamp(w.style + dt * 7, 0, 100);
  if (h.tension < 9) {
    h.slackT += dt;
    if (h.slackT > 1.5) return loseFish(w, 'Slack line — it shook the hook free.');
  } else h.slackT = 0;
  if (h.tension >= line.tension) {
    w.snaps++;
    return loseFish(w, `SNAP! The ${h.sp.name} took your ${line.name} with it.`);
  }
  if (h.stamina <= 0) h.dist -= dt * 0.16; // spent fish comes to hand
  h.dist = clamp(h.dist, 0, 1.15);
  if (h.dist > 1.12) return loseFish(w, 'It ran for the deep and never looked back.');
  if (h.dist <= 0.02) landFish(w);
}

// Where the hooked fish is drawn: from bobber toward the pier as dist falls.
export function fishPos(w) {
  const h = w.hooked;
  if (!h || !w.bobber) return null;
  const x = lerp(468, w.bobber.x, clamp(h.dist, 0, 1)) + h.angle * 46;
  const baseY = lerp(478, w.bobber.y, clamp(h.dist, 0, 1));
  const leap = h.leaping > 0 ? Math.sin((0.55 - h.leaping) / 0.55 * Math.PI) * 74 : 0;
  return { x, y: baseY - leap, leap };
}
