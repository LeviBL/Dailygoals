export type Phase = 'ready' | 'horizontal' | 'vertical' | 'power' | 'flight' | 'result';
export type Outcome = 'target' | 'goal' | 'miss';
export interface Conditions { distance: number; wind: number; x: number; y: number }
export interface ShotResult { kind: Outcome; points: number; x: number; y: number }

export const goal = { left: 226, right: 674, top: 91, bottom: 280 };
export const start = { x: 450, y: 426 };
export const utcDay = () => new Date().toISOString().slice(0, 10);
export const dayLabel = (day: string) => new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(day));
const profiles = [[12, 1], [16, 3], [14, 2], [22, 5], [18, 4], [25, 5], [28, 6]];

function conditionsAt(index: number, random: () => number): Conditions {
  const [distance, breeze] = profiles[index];
  const spread = 85 + index * 11;
  return {
    distance: distance + Math.floor(random() * 3),
    wind: (breeze + Math.floor(random() * 2)) * (random() < .5 ? -1 : 1),
    x: Math.round(450 + (random() * 2 - 1) * spread),
    y: Math.round(184 + (random() * 2 - 1) * (36 + index * 4)),
  };
}

export function dailyShots(day: string) {
  let seed = Number(day.replace(/-/g, ''));
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  return profiles.map((_, index) => conditionsAt(index, random));
}

export const practiceShot = () => conditionsAt(Math.floor(Math.random() * profiles.length), Math.random);
export const idealPower = (distance: number) => .46 + (distance - 12) * .021;
export const windDrift = ({ wind, distance }: Conditions, power: number) => wind * (2 + distance * .25) * (1.25 - power * .4);

export function resolveShot(conditions: Conditions, horizontal: number, vertical: number, power: number): ShotResult {
  const ideal = idealPower(conditions.distance);
  const drift = windDrift(conditions, power);
  const x = goal.left + horizontal * (goal.right - goal.left) + drift;
  const y = Math.min(384, goal.top + vertical * (goal.bottom - goal.top) + (ideal - power) * (160 + conditions.distance * 3));
  const error = Math.hypot(conditions.x - x, conditions.y - y);
  if (power < ideal * .55 || x < goal.left || x > goal.right || y < goal.top || y > goal.bottom) {
    return { kind: 'miss', points: 0, x, y: power < ideal * .55 ? Math.max(y, 304) : y };
  }
  if (error <= 25) return { kind: 'target', points: 100, x, y };
  return { kind: 'goal', points: Math.max(10, Math.round(85 - error / 2)), x, y };
}

const storageKey = (day: string) => `daily-goals:v1:${day}`;
export function readScore(day: string): ShotResult[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(storageKey(day)) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, 7).filter((item): item is ShotResult => item && ['target', 'goal', 'miss'].includes(item.kind) && [item.points, item.x, item.y].every(Number.isFinite));
  } catch { return []; }
}

export function saveAttempt(day: string, previous: ShotResult[], shot: ShotResult) {
  const stored = readScore(day);
  if (stored.length > previous.length || previous.length >= 7) return stored.length > previous.length ? stored : previous;
  const next = [...previous, shot];
  try { localStorage.setItem(storageKey(day), JSON.stringify(next)); } catch { /* In-memory play still works when storage is blocked. */ }
  return next;
}

export const outcomeLabel = { target: 'Target hit', goal: 'Goal', miss: 'Miss' };
export const outcomeGlyph = { target: '🎯', goal: '⚽', miss: '✕' };

let audio: AudioContext | undefined;
export function playCue(cue: 'lock' | 'kick' | Outcome) {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
    const notes = { lock: [480], kick: [105], target: [523, 659, 784], goal: [392, 523], miss: [190, 140] }[cue];
    notes.forEach((frequency, i) => {
      const time = audio.currentTime + i * .075;
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      oscillator.type = cue === 'kick' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, time);
      volume.gain.setValueAtTime(.085, time);
      volume.gain.exponentialRampToValueAtTime(.001, time + .15);
      oscillator.connect(volume).connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time + .16);
    });
  } catch { /* Sound is optional. */ }
}
