export type Phase = 'ready' | 'horizontal' | 'vertical' | 'power' | 'flight' | 'result';
export type Outcome = 'target' | 'goal' | 'miss';
export interface Conditions { distance: number; wind: number; x: number; y: number; travel: number; targetScale?: number; timingScale?: number }
export interface ShotResult { kind: Outcome; points: number; x: number; y: number; ring?: (typeof targetRings)[number]['label'] }

export const goal = { left: 226, right: 674, top: 91, bottom: 280 };
export const start = { x: 450, y: 426 };
export const challengeDay = (now = new Date()) => now.toISOString().slice(0, 10);
export const dayLabel = (day: string) => new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(day));
const profiles = [[12, 14], [15, 23], [18, 32], [21, 41], [24, 50], [27, 60], [30, 74]];

export const effectiveDistance = (distance: number) => 12 + (distance - 12) * .85;
export const idealPower = (distance: number) => .4 + (effectiveDistance(distance) - 12) * .019;
export const powerWindow = .06;
export const windDrift = ({ wind, distance }: Pick<Conditions, 'distance' | 'wind'>, power: number) => (.4 / .621371) * wind * (1.8 + effectiveDistance(distance) * .212) * (1.16 - power * .36);

export const distanceDrop = (distance: number) => (effectiveDistance(distance) - 12) * 1.65;

export const targetXAt = ({ x, travel }: Conditions, elapsed: number) => x + travel * Math.sin(elapsed / 2600 * 2 * Math.PI);

function conditionsAt(index: number, random: () => number, direction: number, travel = 0): Conditions {
  const [baseDistance, breezeTenthsMph] = profiles[index];
  const distance = baseDistance + Math.floor(random() * 3);
  const wind = (breezeTenthsMph + Math.floor(random() * 7)) * direction / 10;
  const drift = windDrift({ distance, wind }, idealPower(distance));
  const spread = 88 + index * 11;
  // Leave room for the target's full sweep inside the reachable aim range.
  const left = Math.max(450 - spread, goal.left + Math.max(0, drift) + 26) + travel;
  const right = Math.min(450 + spread, goal.right + Math.min(0, drift) - 26) - travel;
  return { distance, wind, travel, x: Math.round(left + random() * (right - left)), y: Math.round(185 + (random() * 2 - 1) * (36 + index * 3.7)) };
}

export function dailyShots(day: string) {
  let seed = Number(day.replace(/-/g, ''));
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const direction = Math.floor(Date.parse(day) / 86400000) % 2 ? 1 : -1;
  return profiles.map((_, index) => conditionsAt(index, random, index % 2 ? -direction : direction, index === profiles.length - 1 ? 52 : 0));
}

export function practiceShot(previous?: Conditions) {
  const available = profiles.map((_, i) => i).filter(i => !previous || previous.distance < profiles[i][0] || previous.distance > profiles[i][0] + 2);
  const direction = previous ? -Math.sign(previous.wind) : Math.random() < .5 ? -1 : 1;
  return conditionsAt(available[Math.floor(Math.random() * available.length)], Math.random, direction);
}
export const targetRings = [
  { radius: 12, points: 100, label: 'Bullseye', color: '#ffe999' },
  { radius: 23, points: 65, label: 'Inner ring', color: '#dafa6b' },
  { radius: 34, points: 20, label: 'Outer rim', color: '#aaca73' },
] as const;

export function resolveShot(conditions: Conditions, horizontal: number, vertical: number, power: number): ShotResult {
  const ideal = idealPower(conditions.distance);
  const powerError = ideal - power;
  const lift = Math.sign(powerError) * Math.max(0, Math.abs(powerError) - powerWindow);
  const x = goal.left + horizontal * (goal.right - goal.left) + windDrift(conditions, power);
  const y = Math.min(384, goal.top + vertical * (goal.bottom - goal.top) + distanceDrop(conditions.distance) + lift * (175 + effectiveDistance(conditions.distance) * 3));
  const short = power < ideal * .38;
  if (short || x < goal.left || x > goal.right || y < goal.top || y > goal.bottom) {
    return { kind: 'miss', points: 0, x, y: short ? Math.max(y, 326) : y };
  }
  const ring = targetRings.find(({ radius }) => Math.hypot(conditions.x - x, conditions.y - y) <= radius * (conditions.targetScale ?? 1));
  return { kind: ring ? 'target' : 'goal', points: ring?.points ?? 5, x, y, ring: ring?.label };
}

const storageKey = (round: string) => `daily-goals:v1:${round}`;
const sessionRounds = new Map<string, ShotResult[]>();
export function readScore(day: string): ShotResult[] {
  try {
    const stored = localStorage.getItem(storageKey(day));
    if (stored === null) return sessionRounds.get(day) ?? [];
    const raw: unknown = JSON.parse(stored);
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, 7).filter((item): item is ShotResult => item && ['target', 'goal', 'miss'].includes(item.kind) && [item.points, item.x, item.y].every(Number.isFinite));
  } catch { return sessionRounds.get(day) ?? []; }
}

export function saveAttempt(day: string, previous: ShotResult[], shot: ShotResult) {
  const stored = readScore(day);
  if (stored.length > previous.length || previous.length >= 7) return stored.length > previous.length ? stored : previous;
  const next = [...previous, shot];
  sessionRounds.set(day, next);
  try { localStorage.setItem(storageKey(day), JSON.stringify(next)); } catch { /* In-memory play still works when storage is blocked. */ }
  return next;
}

export function clearRound(round: string) {
  sessionRounds.delete(round);
  try { localStorage.removeItem(storageKey(round)); } catch { /* Session-only round. */ }
}

export function shotLabel(shot: ShotResult) {
  if (shot.kind === 'target') return shot.ring ?? 'Target hit';
  return shot.kind === 'goal' ? 'Goal' : 'Miss';
}
export const outcomeGlyph = { target: '🎯', goal: '⚽', miss: '✕' };

let audio: AudioContext | undefined;
export function playCue(cue: 'lock' | 'kick' | 'sweet' | 'bullseye' | Outcome) {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
    const notes = { lock: [510, 690], sweet: [890], kick: [160, 85], bullseye: [523, 659, 784, 1047, 1319], target: [523, 659, 784], goal: [392, 523], miss: [190, 140] }[cue];
    notes.forEach((frequency, i) => {
      const time = audio.currentTime + i * (cue === 'kick' || cue === 'lock' ? .032 : .068);
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      const decay = cue === 'bullseye' ? .26 : .16;
      oscillator.type = cue === 'kick' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, time);
      if (cue === 'kick') oscillator.frequency.exponentialRampToValueAtTime(frequency * .42, time + .12);
      volume.gain.setValueAtTime(cue === 'kick' ? .16 : .074, time);
      volume.gain.exponentialRampToValueAtTime(.001, time + decay);
      oscillator.connect(volume).connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time + decay + .01);
    });
  } catch { /* Sound is optional. */ }
}
