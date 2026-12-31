// Sheet geometry and tuning for Last Stone. All units are canvas pixels
// on a 1280x720 logical stage; the sheet runs left (hack) to right (house).
export const STAGE = { w: 1280, h: 720 };
export const SHEET = {
  left: 70, right: 1210, top: 96, bottom: 624,
  hackX: 150, centerY: 360,
  houseX: 1010, houseR: 132, // 12-foot ring
  rings: [132, 88, 44, 13],  // 12, 8, 4 foot and the button
  hogX: 330, backX: 1162, teeX: 1010,
};
export const STONE_R = 17;
export const FRICTION = 26;        // px/s^2 deceleration on pebbled ice
export const SWEEP_FRICTION = 22.2;  // sweeping warms the ice: stone runs farther (tuned 22.5 -> 22.2 so a well-timed sweep can just save a light draw)
export const CURL = 3.6;           // lateral px/s^2 at full handle, grows as stone slows
export const RESTITUTION = 0.92;   // granite on granite
export const STONES_PER_END = 4;   // per team, a brisk club end
export const ENDS = 4;
export const TEAMS = [
  { id: 'you', name: 'YOU', color: '#d92b2b', dark: '#8f1414', light: '#ff7a6b' },
  { id: 'ai', name: 'RIVAL', color: '#f2b705', dark: '#9a7203', light: '#ffd94d' },
];
export const WEIGHTS = [
  { name: 'Guard', speed: 300 }, { name: 'Draw', speed: 352 },
  { name: 'Hack', speed: 395 }, { name: 'Control', speed: 438 },
  { name: 'Peel', speed: 500 },
];
// Speed needed to stop exactly `dist` px away under plain friction.
export const speedForDistance = (dist) => Math.sqrt(2 * FRICTION * Math.max(dist, 1));
