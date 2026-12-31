// The rival skip: reads the house, calls a draw, guard or take-out,
// then throws it with human-sized error that tightens late in the game.
import { SHEET, speedForDistance } from './config.js';
import { shotStone } from './physics.js';

export function planAiShot(state) {
  const { stones, end, thrownByTeam } = state;
  const shot = shotStone(stones);
  const lastStone = thrownByTeam[1] === 3;
  const skill = 0.55 + end * 0.09; // sharper as the match goes on
  const err = (spread) => (Math.random() * 2 - 1) * spread * (1.25 - skill);
  let target, extra = 0, call;
  if (shot && shot.stone.team === 0 && (shot.d < 70 || lastStone)) {
    target = { x: shot.stone.x, y: shot.stone.y }; extra = 120; call = 'Take-out!';
  } else if (shot && shot.stone.team === 1 && thrownByTeam[1] < 2) {
    target = { x: SHEET.houseX - 215, y: SHEET.centerY + (Math.random() < 0.5 ? -46 : 46) };
    call = 'Guard up';
  } else {
    target = { x: SHEET.houseX + err(26), y: SHEET.centerY + err(30) }; call = 'Draw to the button';
  }
  const dx = target.x - SHEET.hackX, dy = target.y - SHEET.centerY;
  const dist = Math.hypot(dx, dy);
  const spin = Math.random() < 0.5 ? -1 : 1;
  // Aim off for the curl the handle will add on the way down.
  const aimY = target.y - spin * 34;
  const angle = Math.atan2(aimY - SHEET.centerY, dx) + err(0.006);
  const speed = speedForDistance(dist + extra) * (1 + err(0.022));
  return { angle, speed, spin, call };
}
