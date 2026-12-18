import { useEffect, useRef, useState } from 'react';
import { distanceDrop, effectiveDistance, idealPower, playCue, powerWindow, resolveShot, start, targetXAt, windDrift } from './daily-goals';
import type { Conditions, Phase, ShotResult } from './daily-goals';

const initial = { phase: 'ready' as Phase, since: 0, motionSince: 0, h: .5, v: .5, charge: null as number | null, shot: null as ShotResult | null, power: 0 };
const sweep = (ms: number, period: number) => .5 + .5 * Math.sin(ms / period * 2 * Math.PI);
const chargeValue = (ms: number) => 1 - Math.abs(1 - (Math.max(0, ms) / 1350) % 2);

export function useGoalShot(conditions: Conditions, muted: boolean, onShot: (shot: ShotResult) => void) {
  const state = useRef(initial);
  const [view, setView] = useState(initial);
  const [frame, setFrame] = useState(0);
  const ideal = idealPower(conditions.distance);
  const update = (change: Partial<typeof initial>) => {
    state.current = { ...state.current, ...change };
    setView(state.current);
  };
  const hAt = (ms: number) => sweep(ms, 3950 * (conditions.timingScale ?? 1));
  const vAt = (ms: number) => sweep(ms, 3400 * (conditions.timingScale ?? 1));
  const cue = (sound: Parameters<typeof playCue>[0]) => { if (!muted) playCue(sound); };
  const elapsed = Math.max(0, frame - view.since);
  const horizontal = view.phase === 'horizontal' ? hAt(elapsed) : view.h;
  const vertical = view.phase === 'vertical' ? vAt(elapsed) : view.v;

  const press = () => {
    const s = state.current;
    const now = performance.now();
    if (s.phase === 'ready') update({ phase: 'horizontal', since: now, motionSince: now });
    if (s.phase === 'horizontal') { update({ phase: 'vertical', since: now, h: horizontal }); cue('lock'); }
    if (s.phase === 'vertical') { update({ phase: 'power', since: now, v: vertical }); cue('lock'); }
    if (s.phase === 'power' && s.charge === null) update({ charge: now });
  };
  const release = () => {
    const s = state.current;
    if (s.phase !== 'power' || s.charge === null) return;
    const now = performance.now();
    const power = chargeValue(frame - s.charge);
    const impactX = targetXAt(conditions, now + duration(power) - s.motionSince);
    const shot = resolveShot({ ...conditions, x: impactX }, s.h, s.v, power);
    onShot(shot);
    update({ phase: 'flight', since: now, power, shot, charge: null });
    cue('kick');
  };
  const cancel = () => { if (state.current.charge !== null) update({ charge: null }); };
  const reset = (startAiming = false) => {
    const now = performance.now();
    setFrame(now);
    update(startAiming ? { ...initial, phase: 'horizontal', since: now, motionSince: now } : initial);
  };
  const duration = (power: number) => 705 + effectiveDistance(conditions.distance) * 9 - power * 300;
  const runtime = useRef({ duration, cue, ideal });
  useEffect(() => { runtime.current = { duration, cue, ideal }; });

  useEffect(() => {
    if (!['horizontal', 'vertical', 'power', 'flight'].includes(view.phase)) return;
    let id: number;
    let wasSweet = false;
    const tick = (now: number) => {
      const s = state.current;
      if (s.phase === 'power' && s.charge !== null) {
        const inSweetSpot = Math.abs(chargeValue(now - s.charge) - runtime.current.ideal) <= powerWindow;
        if (inSweetSpot && !wasSweet) runtime.current.cue('sweet');
        wasSweet = inSweetSpot;
      }
      if (s.phase === 'flight' && now - s.since >= runtime.current.duration(s.power)) {
        const next = { ...s, phase: 'result' as const };
        state.current = next;
        setView(next);
        if (s.shot) runtime.current.cue(s.shot.points === 100 ? 'bullseye' : s.shot.kind);
        return;
      }
      setFrame(now);
      id = requestAnimationFrame(tick);
    };
    if (view.phase !== 'power' || view.charge !== null || conditions.travel > 0) id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [view.phase, view.charge, conditions.travel]);

  const t = view.phase === 'result' ? 1 : view.phase === 'flight' ? Math.min(1, elapsed / duration(view.power)) : 0;
  const pointAt = (time: number) => {
    if (!view.shot) return { ...start, scale: 1 };
    const travel = 1 - (1 - Math.max(0, time)) ** 1.35;
    const drift = windDrift(conditions, view.power);
    const drop = distanceDrop(conditions.distance);
    return {
      x: start.x + (view.shot.x - start.x - drift) * travel + drift * travel ** 2,
      y: start.y + (view.shot.y - start.y - drop) * travel + drop * travel ** 2 - Math.sin(Math.PI * travel) * (42 + 31 * view.power),
      scale: 1 - .73 * travel,
    };
  };
  const power = view.charge !== null ? chargeValue(frame - view.charge) : view.power;

  const impactTime = view.since + duration(view.power);
  const targetTime = view.phase === 'result' ? impactTime : view.phase === 'flight' ? Math.min(frame, impactTime) : frame;
  const targetX = targetXAt(conditions, view.phase === 'ready' ? 0 : Math.max(0, targetTime - view.motionSince));

  return {
    phase: view.phase, result: view.shot, ball: pointAt(t), targetX,
    trail: view.phase === 'flight' ? [.048, .092, .135, .174].filter(offset => t > offset).map(offset => pointAt(t - offset)) : [],
    horizontal, vertical,
    power, ideal, charging: view.charge !== null, sweet: Math.abs(power - ideal) <= powerWindow,
    press, release, cancel, reset,
  };
}
