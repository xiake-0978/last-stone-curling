// Last Stone: a complete curling match against a rival skip.
// Throw order honours the hammer; the team that scores gives it up.
import { STAGE, SHEET, STONES_PER_END, ENDS, WEIGHTS } from './config.js';
import { makeStone, stepStones, moving, clearHogged, scoreEnd, collide } from './physics.js';
import { planAiShot } from './ai.js';
import { draw } from './render.js';
import { unlockAudio, clack, release, sweepSound, cheer } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);

const s = {
  phase: 'title', stones: [], trails: [], score: [0, 0], end: 1, hammer: 0,
  turn: 0, thrownByTeam: [0, 0], aimAngle: 0, weight: 352, spin: 1,
  pending: null, activeStone: null, sweeping: false, touched: false,
  message: '', bannerTitle: '', bannerSub: '', time: 0, aiTimer: 0, sweepTick: 0,
  weightName() {
    let best = WEIGHTS[0];
    for (const w of WEIGHTS) if (Math.abs(w.speed - this.weight) < Math.abs(best.speed - this.weight)) best = w;
    return best.name.toUpperCase();
  },
};
collide.onHit = (strength) => { clack(strength); s.touched = true; };

function newMatch() {
  s.score = [0, 0]; s.end = 1; s.hammer = Math.random() < 0.5 ? 0 : 1;
  newEnd();
}
function newEnd() {
  s.stones = []; s.trails = []; s.thrownByTeam = [0, 0];
  s.turn = 1 - s.hammer; // hammer throws last
  s.message = s.hammer === 0 ? 'You have the hammer 🔨' : 'Rival has the hammer 🔨';
  startAim();
}
function startAim() {
  s.phase = 'aim'; s.activeStone = null; s.sweeping = false;
  s.pending = makeStone(s.turn, SHEET.hackX, SHEET.centerY);
  s.aimAngle = Math.atan2(SHEET.centerY - s.spin * 34 - SHEET.centerY, SHEET.houseX - SHEET.hackX);
  s.weight = 352;
  if (s.turn === 1) s.aiTimer = 1.1;
  announce(s.turn === 0 ? 'Your stone. Aim, set weight, throw.' : 'Rival to throw.');
}
function throwStone(angle, speed, spin) {
  const stone = s.pending;
  stone.vx = Math.cos(angle) * speed; stone.vy = Math.sin(angle) * speed;
  stone.spin = spin; stone.thrown = true;
  s.stones.push(stone); s.activeStone = stone; s.touched = false;
  s.thrownByTeam[s.turn]++;
  s.trails.push({ brush: false, points: [[stone.x, stone.y]] });
  s.phase = 'rolling'; release();
}
function finishShot() {
  const hogged = clearHogged(s.stones, s.activeStone, s.touched);
  if (hogged) s.message = 'Hogged! Removed.';
  s.activeStone = null; s.sweeping = false;
  const total = s.thrownByTeam[0] + s.thrownByTeam[1];
  if (total >= STONES_PER_END * 2) return finishEnd();
  s.turn = 1 - s.turn;
  startAim();
}
function finishEnd() {
  const result = scoreEnd(s.stones);
  if (result.team >= 0) {
    s.score[result.team] += result.points;
    s.hammer = 1 - result.team;
    s.bannerTitle = result.team === 0 ? `You score ${result.points}!` : `Rival scores ${result.points}`;
    cheer(result.team === 0 && result.points >= 2);
  } else {
    s.bannerTitle = 'Blank end';
  }
  s.bannerSub = `End ${s.end} of ${ENDS} · You ${s.score[0]} — ${s.score[1]} Rival`;
  s.phase = s.end >= ENDS ? 'matchEnd' : 'endScore';
  if (s.phase === 'matchEnd') {
    s.bannerTitle = s.score[0] > s.score[1] ? '🏆 YOU WIN!' : s.score[0] < s.score[1] ? 'Rival takes it' : 'Dead even!';
    s.bannerSub = `Final · You ${s.score[0]} — ${s.score[1]} Rival`;
    if (s.score[0] > s.score[1]) cheer(true);
  }
  announce(s.bannerTitle + ' ' + s.bannerSub);
}
function announce(text) { status.textContent = text; }

// ---- input: mouse aim, wheel weight, Q/E handle, click/space throw+sweep
function toStage(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * STAGE.w, y: (e.clientY - r.top) / r.height * STAGE.h };
}
canvas.addEventListener('pointermove', (e) => {
  if (s.phase !== 'aim' || s.turn !== 0) return;
  const p = toStage(e);
  s.aimAngle = Math.atan2(p.y - SHEET.centerY, Math.max(p.x, SHEET.hackX + 40) - SHEET.hackX);
});
canvas.addEventListener('wheel', (e) => {
  if (s.phase === 'aim') s.weight = clamp(s.weight - Math.sign(e.deltaY) * 9, 260, 540);
}, { passive: true });
canvas.addEventListener('pointerdown', () => { unlockAudio(); press(); });
window.addEventListener('pointerup', () => { if (s.phase === 'rolling') s.sweeping = false; });
window.addEventListener('keydown', (e) => {
  unlockAudio();
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); }
  if (e.code === 'KeyQ') s.spin = -1;
  if (e.code === 'KeyE') s.spin = 1;
  if (e.code === 'ArrowUp') s.weight = clamp(s.weight + 9, 260, 540);
  if (e.code === 'ArrowDown') s.weight = clamp(s.weight - 9, 260, 540);
  if (e.code === 'ArrowLeft') s.aimAngle -= 0.004;
  if (e.code === 'ArrowRight') s.aimAngle += 0.004;
  if (e.code === 'KeyR' && s.phase === 'matchEnd') newMatch();
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space' && s.phase === 'rolling') s.sweeping = false; });
function press() {
  if (s.phase === 'title') return newMatch();
  if (s.phase === 'endScore') { s.end++; return newEnd(); }
  if (s.phase === 'matchEnd') return newMatch();
  if (s.phase === 'aim' && s.turn === 0) throwStone(s.aimAngle, s.weight, s.spin);
  else if (s.phase === 'rolling' && s.activeStone && s.activeStone.team === 0) s.sweeping = true;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---- screenshot staging: ?shot=start|play|end renders a rich still
function stageShot(kind) {
  newMatch(); s.phase = 'aim'; s.end = 3; s.score = [3, 2]; s.hammer = 0;
  const placed = [
    [0, SHEET.houseX - 18, SHEET.centerY + 22], [1, SHEET.houseX + 52, SHEET.centerY - 38],
    [0, SHEET.houseX - 205, SHEET.centerY - 44], [1, SHEET.houseX - 96, SHEET.centerY + 64],
    [0, SHEET.houseX + 88, SHEET.centerY + 58], [1, SHEET.houseX - 300, SHEET.centerY + 18],
  ];
  s.stones = placed.map(([t, x, y]) => makeStone(t, x, y));
  s.thrownByTeam = [3, 3]; s.turn = 0;
  s.trails = [
    { brush: true, points: [[420, 392], [560, 386], [700, 378], [830, 368], [940, 362]] },
    { brush: false, points: [[300, 330], [500, 336], [720, 344], [900, 352]] },
  ];
  s.message = 'Shot stone is yours — draw for two!';
  if (kind === 'start') s.phase = 'title';
  if (kind === 'end') { s.phase = 'matchEnd'; s.bannerTitle = '🏆 YOU WIN!'; s.bannerSub = 'Final · You 5 — 3 Rival'; }
  s.pending = makeStone(0, SHEET.hackX, SHEET.centerY);
}
if (params.get('shot')) stageShot(params.get('shot'));

// ---- main loop with fixed-step physics
let last = performance.now(), acc = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; s.time += dt;
  resize();
  if (s.phase === 'aim' && s.turn === 1 && !params.get('shot')) {
    s.aiTimer -= dt;
    if (s.aiTimer <= 0) {
      const plan = planAiShot(s);
      s.message = `Rival calls: ${plan.call}`;
      s.spin = plan.spin;
      throwStone(plan.angle, plan.speed, plan.spin);
      s.sweeping = Math.random() < 0.4;
    }
  }
  if (s.phase === 'rolling') {
    acc += dt;
    while (acc > 1 / 240) { stepStones(s.stones, 1 / 240, s.sweeping); acc -= 1 / 240; }
    const stone = s.activeStone;
    if (stone && stone.live) {
      const trail = s.trails[s.trails.length - 1];
      trail.brush = s.sweeping;
      trail.points.push([stone.x, stone.y]);
      if (trail.points.length > 500) trail.points.shift();
      if (s.sweeping && (s.sweepTick += dt) > 0.18) { s.sweepTick = 0; sweepSound(); }
    }
    if (!moving(s.stones)) finishShot();
  }
  draw(ctx, s);
  requestAnimationFrame(frame);
}
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const scale = Math.min(canvas.width / STAGE.w, canvas.height / STAGE.h);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - STAGE.w * scale) / 2, (canvas.height - STAGE.h * scale) / 2);
}
requestAnimationFrame(frame);
