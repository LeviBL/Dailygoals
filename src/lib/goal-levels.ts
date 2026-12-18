import { distanceDrop, goal, idealPower, windDrift, type Conditions, type ShotResult } from './daily-goals';

export const levelCount = 30;
export function levelGoal(level: number) {
  const progress = (level - 1) / (levelCount - 1);
  const increase = 630 * progress * (.55 + .45 * progress);
  return 70 + Math.round(increase / 5) * 5;
}

export function levelShots(level: number): Conditions[] {
  let seed = Math.imul(level, 0x9e3779b1) >>> 0;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const difficulty = (level - 1) / (levelCount - 1);
  const normalSizeLevel = 15;
  const layoutScale = level <= normalSizeLevel
    ? 1 + .5 * (normalSizeLevel - level) / (normalSizeLevel - 1)
    : 1 - .25 * (level - normalSizeLevel) / (levelCount - normalSizeLevel);
  const targetScale = layoutScale * .75;
  const timingScale = 1.3 - .3 * difficulty;

  return Array.from({ length: 7 }, (_, index) => {
    const distance = 12 + Math.round(difficulty * 11 + index * (.55 + difficulty * .28) + random() * 3);
    const wind = Math.round((.5 + difficulty * (3.3 + index * .38) + random() * (.9 + difficulty * .6)) * 10) / 10 * ((level + index) % 2 ? -1 : 1);
    const travel = (level >= 10 && index === 6) || (level >= 23 && index === 3) ? 21 + Math.round(23 * difficulty) : 0;
    const spread = 40 + difficulty * 99 + index * 2;
    const drift = windDrift({ distance, wind }, idealPower(distance));
    // Keep target positions unchanged when shrinking the rings.
    const rim = 34 * layoutScale + 5;
    const left = Math.max(450 - spread, goal.left + Math.max(rim, drift + 15) + travel);
    const right = Math.min(450 + spread, goal.right - Math.max(rim, 15 - drift) - travel);
    const height = 15 + 36 * difficulty;
    const top = Math.max(185 - height, goal.top + Math.max(rim, distanceDrop(distance) + 12));
    const bottom = Math.min(185 + height, goal.bottom - rim);
    return { distance, wind, travel, targetScale, timingScale, x: Math.round(left + random() * (right - left)), y: Math.round(top + random() * (bottom - top)) };
  });
}

export const levelRoundId = (level: number) => `campaign:v3:${level}`;
const bestKey = 'daily-goals:campaign-best:v1';
let sessionBest: Record<number, number> = {};

export function levelBests(): Record<number, number> {
  try { return { ...sessionBest, ...JSON.parse(localStorage.getItem(bestKey) ?? '{}') }; }
  catch { return sessionBest; }
}

export function unlockedLevel(bests = levelBests()) {
  let level = 1;
  while (level < levelCount && bests[level] >= levelGoal(level)) level++;
  return level;
}

export function saveLevelBest(level: number, shots: ShotResult[]) {
  const score = shots.reduce((sum, shot) => sum + shot.points, 0);
  if (shots.length < 7 && score < levelGoal(level)) return;
  const bests = levelBests();
  if (score <= (bests[level] ?? -1)) return;
  sessionBest = { ...bests, [level]: score };
  try { localStorage.setItem(bestKey, JSON.stringify(sessionBest)); } catch { /* Still unlocks for this session. */ }
}
