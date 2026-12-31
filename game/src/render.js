// All drawing: pebbled ice, painted house, granite stones with team
// handles, brush trails, aim line, weight meter and the scoreboard.
import { STAGE, SHEET, STONE_R, TEAMS, STONES_PER_END, ENDS } from './config.js';

const pebbles = [];
for (let i = 0; i < 2600; i++) pebbles.push([Math.random(), Math.random(), Math.random()]);

export function draw(ctx, s) {
  drawRink(ctx);
  drawTrails(ctx, s.trails);
  if (s.phase === 'aim' && s.turn === 0) drawAim(ctx, s);
  for (const stone of s.stones) if (stone.live) drawStone(ctx, stone);
  if (s.phase === 'aim') drawStone(ctx, s.pending, true);
  if (s.sweeping && s.activeStone) drawBrush(ctx, s.activeStone, s.time);
  drawHud(ctx, s);
  if (s.phase === 'title') drawTitle(ctx);
  if (s.phase === 'endScore' || s.phase === 'matchEnd') drawBanner(ctx, s);
  if (s.message && s.phase !== 'title') drawMessage(ctx, s.message);
}

function drawRink(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE.h);
  g.addColorStop(0, '#13293f'); g.addColorStop(1, '#0b1622');
  ctx.fillStyle = g; ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  // boards and crowd hints
  ctx.fillStyle = '#1d3a55'; ctx.fillRect(0, 52, STAGE.w, 26); ctx.fillRect(0, 642, STAGE.w, 26);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = ['#2c587e', '#3d6d99', '#274b6b'][i % 3];
    ctx.beginPath(); ctx.arc(14 + i * 14.2, 34 + (i % 2) * 8, 5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(14 + i * 14.2, 688 - (i % 2) * 8, 5, 0, 7); ctx.fill();
  }
  // ice
  const ice = ctx.createLinearGradient(SHEET.left, SHEET.top, SHEET.right, SHEET.bottom);
  ice.addColorStop(0, '#dceef7'); ice.addColorStop(0.5, '#eef7fc'); ice.addColorStop(1, '#d4e9f4');
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 18); ctx.fill();
  ctx.save();
  roundRect(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 18); ctx.clip();
  ctx.fillStyle = 'rgba(120,170,205,0.20)';
  for (const [px, py, r] of pebbles) {
    ctx.fillRect(SHEET.left + px * (SHEET.right - SHEET.left), SHEET.top + py * (SHEET.bottom - SHEET.top), 1.6, 1.6 + r);
  }
  // house rings
  const ringColors = ['#2b6cb0', '#f7fafc', '#c53030', '#f7fafc'];
  SHEET.rings.forEach((r, i) => {
    ctx.fillStyle = ringColors[i];
    ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.centerY, r, 0, 7); ctx.fill();
  });
  ctx.strokeStyle = 'rgba(30,60,90,0.35)'; ctx.lineWidth = 1.5;
  for (const r of SHEET.rings) { ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.centerY, r, 0, 7); ctx.stroke(); }
  // lines: centre, tee, hog, back
  ctx.strokeStyle = 'rgba(43,108,176,0.55)'; ctx.lineWidth = 3;
  line(ctx, SHEET.left, SHEET.centerY, SHEET.right, SHEET.centerY);
  line(ctx, SHEET.teeX, SHEET.top, SHEET.teeX, SHEET.bottom);
  ctx.strokeStyle = 'rgba(197,48,48,0.8)'; ctx.lineWidth = 7;
  line(ctx, SHEET.hogX, SHEET.top, SHEET.hogX, SHEET.bottom);
  ctx.strokeStyle = 'rgba(30,60,90,0.6)'; ctx.lineWidth = 4;
  line(ctx, SHEET.backX, SHEET.top, SHEET.backX, SHEET.bottom);
  // hack
  ctx.fillStyle = '#33475e';
  roundRect(ctx, SHEET.hackX - 26, SHEET.centerY - 16, 16, 32, 4); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#7fb2d9'; ctx.lineWidth = 3;
  roundRect(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 18); ctx.stroke();
  ctx.fillStyle = 'rgba(30,60,90,0.65)'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', SHEET.hogX, SHEET.top + 22);
  ctx.fillText('THE HOUSE', SHEET.houseX, SHEET.top + 22);
}

function drawTrails(ctx, trails) {
  for (const t of trails) {
    ctx.strokeStyle = t.brush ? 'rgba(255,255,255,0.85)' : 'rgba(110,160,200,0.35)';
    ctx.lineWidth = t.brush ? 13 : 5; ctx.lineCap = 'round';
    ctx.beginPath();
    t.points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }
}

function drawStone(ctx, s, ghost = false) {
  const team = TEAMS[s.team];
  ctx.save(); ctx.globalAlpha = ghost ? 0.92 : 1;
  ctx.fillStyle = 'rgba(20,40,60,0.28)';
  ctx.beginPath(); ctx.ellipse(s.x + 3, s.y + 5, STONE_R, STONE_R * 0.82, 0, 0, 7); ctx.fill();
  const body = ctx.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, STONE_R);
  body.addColorStop(0, '#aebac4'); body.addColorStop(0.65, '#6e7d89'); body.addColorStop(1, '#46545f');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.fill();
  ctx.strokeStyle = s.hitFlash > 0 ? '#ffffff' : '#33424e'; ctx.lineWidth = s.hitFlash > 0 ? 3 : 1.5;
  ctx.stroke();
  if (s.hitFlash > 0) s.hitFlash -= 0.06;
  // coloured handle, rotated by the stone's spin
  ctx.translate(s.x, s.y); ctx.rotate(s.angle);
  ctx.fillStyle = team.color;
  roundRect(ctx, -11, -5, 22, 10, 5); ctx.fill();
  ctx.fillStyle = team.light; roundRect(ctx, -11, -5, 22, 4, 2); ctx.fill();
  ctx.fillStyle = team.dark; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 7); ctx.fill();
  ctx.restore();
}

function drawBrush(ctx, stone, time) {
  const wiggle = Math.sin(time * 34) * 9;
  const x = stone.x + Math.min(46, Math.abs(stone.vx) * 0.12 + 30);
  ctx.save(); ctx.translate(x, stone.y + wiggle); ctx.rotate(0.5);
  ctx.fillStyle = '#8a5a2b'; roundRect(ctx, -3, -58, 6, 52, 3); ctx.fill();
  ctx.fillStyle = TEAMS[stone.team].color; roundRect(ctx, -17, -8, 34, 13, 4); ctx.fill();
  ctx.fillStyle = '#f3e2b3';
  for (let i = -14; i <= 14; i += 4) ctx.fillRect(i, 5, 2.4, 7);
  ctx.restore();
}

function drawAim(ctx, s) {
  const p = s.pending;
  const tx = p.x + Math.cos(s.aimAngle) * 760, ty = p.y + Math.sin(s.aimAngle) * 760;
  ctx.save();
  ctx.strokeStyle = 'rgba(217,43,43,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
  line(ctx, p.x, p.y, tx, ty); ctx.setLineDash([]);
  // predicted curl ghost path
  ctx.strokeStyle = 'rgba(43,108,176,0.65)'; ctx.lineWidth = 3; ctx.beginPath();
  let x = p.x, y = p.y, vx = Math.cos(s.aimAngle) * s.weight, vy = Math.sin(s.aimAngle) * s.weight;
  ctx.moveTo(x, y);
  for (let i = 0; i < 240 && Math.hypot(vx, vy) > 4; i++) {
    const v = Math.hypot(vx, vy), dt = 0.05;
    const curl = s.spin * 3.6 * Math.min(1.6, 90 / Math.max(v, 45));
    vx += -vy / v * curl * dt; vy += vx / v * curl * dt;
    const nv = Math.max(0, Math.hypot(vx, vy) - 26 * dt), k = nv / Math.hypot(vx, vy);
    vx *= k; vy *= k; x += vx * dt; y += vy * dt; ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = '#2b6cb0'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, STONE_R, 0, 7); ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, s) {
  // scoreboard
  ctx.fillStyle = 'rgba(9,25,40,0.92)';
  roundRect(ctx, 70, 8, 760, 42, 10); ctx.fill();
  ctx.strokeStyle = '#3d6d99'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'left'; ctx.font = 'bold 21px system-ui';
  ctx.fillStyle = TEAMS[0].light; ctx.fillText(`YOU ${s.score[0]}`, 92, 37);
  ctx.fillStyle = TEAMS[1].light; ctx.fillText(`RIVAL ${s.score[1]}`, 215, 37);
  ctx.fillStyle = '#e8f2fa';
  ctx.fillText(`END ${Math.min(s.end, ENDS)}/${ENDS}`, 380, 37);
  ctx.fillText(`HAMMER: ${s.hammer === 0 ? 'YOU 🔨' : 'RIVAL 🔨'}`, 520, 37);
  // stones remaining pips
  for (let t = 0; t < 2; t++) for (let i = 0; i < STONES_PER_END; i++) {
    ctx.fillStyle = i < STONES_PER_END - s.thrownByTeam[t] ? TEAMS[t].color : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(1010 + i * 26, 20 + t * 22, 8, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#cfe4f2'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'right';
  ctx.fillText('stones left', 1000, 37);
  // weight meter + handle
  if (s.phase === 'aim') {
    const pct = (s.weight - 260) / (540 - 260);
    ctx.fillStyle = 'rgba(9,25,40,0.9)'; roundRect(ctx, 70, 632, 430, 66, 10); ctx.fill();
    ctx.fillStyle = '#e8f2fa'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(`WEIGHT ${s.weightName()}  ·  HANDLE ${s.spin > 0 ? '↻ in-turn (Q/E)' : '↺ out-turn (Q/E)'}`, 88, 656);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRect(ctx, 88, 666, 390, 16, 8); ctx.fill();
    const grad = ctx.createLinearGradient(88, 0, 478, 0);
    grad.addColorStop(0, '#48bb78'); grad.addColorStop(0.62, '#ecc94b'); grad.addColorStop(1, '#e53e3e');
    ctx.fillStyle = grad; roundRect(ctx, 88, 666, 390 * pct, 16, 8); ctx.fill();
    ctx.fillStyle = '#dceef7'; ctx.font = '15px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(s.turn === 0 ? 'Mouse aim · wheel / ↑↓ weight · CLICK or SPACE throw' : 'Rival is thinking…', 1210, 656);
  }
  if (s.phase === 'rolling') {
    ctx.fillStyle = 'rgba(9,25,40,0.85)'; roundRect(ctx, 430, 632, 420, 40, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(s.sweeping ? 'SWEEP! SWEEP! 🧹' : 'Hold CLICK / SPACE to sweep!', 640, 659);
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(6,18,30,0.62)'; ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff'; ctx.font = '900 96px system-ui';
  ctx.fillText('LAST STONE', 640, 250);
  ctx.font = '600 27px system-ui'; ctx.fillStyle = '#bfe0f5';
  ctx.fillText('Four ends. Four stones each. Hammer wins games.', 640, 302);
  ctx.font = '21px system-ui'; ctx.fillStyle = '#e8f2fa';
  ctx.fillText('Aim with the mouse · wheel or ↑↓ sets weight · Q/E picks the handle', 640, 356);
  ctx.fillText('Click or SPACE to throw — then hold to sweep it home', 640, 390);
  ctx.fillStyle = '#d92b2b'; roundRect(ctx, 490, 440, 300, 64, 14); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px system-ui';
  ctx.fillText('▶  PLAY', 640, 482);
}

function drawBanner(ctx, s) {
  ctx.fillStyle = 'rgba(6,18,30,0.66)'; ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 64px system-ui';
  ctx.fillText(s.bannerTitle, 640, 300);
  ctx.font = '600 28px system-ui'; ctx.fillStyle = '#bfe0f5';
  ctx.fillText(s.bannerSub, 640, 352);
  ctx.font = 'bold 24px system-ui'; ctx.fillStyle = '#fff';
  ctx.fillText(s.phase === 'matchEnd' ? 'Click or press R to play again' : 'Click or SPACE for the next end', 640, 430);
}
function drawMessage(ctx, text) {
  ctx.fillStyle = 'rgba(9,25,40,0.88)'; roundRect(ctx, 440, 104, 400, 42, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 21px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(text, 640, 132);
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
