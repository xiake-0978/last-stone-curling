// Stone physics: sliding friction, handle curl that bites as the stone
// slows, sweeping that stretches the run, and granite collisions.
import { SHEET, STONE_R, FRICTION, SWEEP_FRICTION, CURL, RESTITUTION } from './config.js';

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: Math.random() * 6.28, live: true, thrown: false };
}
export const speed = (s) => Math.hypot(s.vx, s.vy);
export const moving = (stones) => stones.some((s) => s.live && speed(s) > 2);

export function stepStones(stones, dt, sweeping) {
  for (const s of stones) {
    if (!s.live) continue;
    const v = speed(s);
    if (v > 0) {
      const ux = s.vx / v, uy = s.vy / v;
      // Curl: lateral pull from the handle, stronger late in the run.
      const curlAccel = s.spin * CURL * Math.min(1.6, 90 / Math.max(v, 45));
      const straighten = sweeping ? 0.45 : 1; // sweeping also holds the line
      s.vx += -uy * curlAccel * straighten * dt;
      s.vy += ux * curlAccel * straighten * dt;
      const decel = (sweeping && s.thrown ? SWEEP_FRICTION : FRICTION) * dt;
      const nv = Math.max(0, speed(s) - decel);
      const k = speed(s) > 0 ? nv / speed(s) : 0;
      s.vx *= k; s.vy *= k;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.angle += s.spin * dt * 0.9;
      if (nv < 2.5) { s.vx = 0; s.vy = 0; }
    }
    // Out of play: past the back line, over the sidelines, or short of the hog line once stopped.
    if (s.x > SHEET.backX + STONE_R || s.y < SHEET.top - STONE_R || s.y > SHEET.bottom + STONE_R || s.x < SHEET.left - STONE_R) {
      if (speed(s) === 0 || s.x > SHEET.backX + STONE_R) s.live = false;
    }
  }
  collide(stones);
}

function collide(stones) {
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (!a.live || !b.live) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy), min = STONE_R * 2;
      if (d === 0 || d >= min) continue;
      const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
      const along = rvx * nx + rvy * ny;
      if (along >= 0) continue;
      const impulse = -(1 + RESTITUTION) * along / 2;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.spin *= 0.4; b.spin *= 0.4;
      a.hitFlash = b.hitFlash = 1;
      if (collide.onHit) collide.onHit(Math.min(1, Math.abs(along) / 260));
    }
  }
}
collide.onHit = null;

// Stones short of the hog line that never touched another stone are removed.
export function clearHogged(stones, thrownStone, touched) {
  if (thrownStone && thrownStone.live && !touched && thrownStone.x + STONE_R < SHEET.hogX) {
    thrownStone.live = false; return true;
  }
  for (const s of stones) if (s.live && speed(s) === 0 && s.x > SHEET.backX) s.live = false;
  return false;
}

export function scoreEnd(stones) {
  const inHouse = stones.filter((s) => s.live &&
    Math.hypot(s.x - SHEET.houseX, s.y - SHEET.centerY) <= SHEET.houseR + STONE_R)
    .map((s) => ({ team: s.team, d: Math.hypot(s.x - SHEET.houseX, s.y - SHEET.centerY) }))
    .sort((a, b) => a.d - b.d);
  if (!inHouse.length) return { team: -1, points: 0, shot: null };
  const winner = inHouse[0].team;
  let points = 0;
  for (const s of inHouse) { if (s.team !== winner) break; points++; }
  return { team: winner, points, shot: inHouse[0] };
}
export function shotStone(stones) {
  let best = null;
  for (const s of stones) {
    if (!s.live) continue;
    const d = Math.hypot(s.x - SHEET.houseX, s.y - SHEET.centerY);
    if (d <= SHEET.houseR + STONE_R && (!best || d < best.d)) best = { stone: s, d };
  }
  return best;
}
