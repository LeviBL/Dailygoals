import { useEffect, useRef, useState } from 'react';
import { idealPower, playCue, resolveShot, start, windDrift } from './daily-goals';
import type { Conditions, Phase, ShotResult } from './daily-goals';

const initial = { phase: 'ready' as Phase, since: 0, h: .5, v: .5, charge: null as number | null, shot: null as ShotResult | null, power: 0 };
const sweep = (ms: number, period: number) => .5 + .5 * Math.sin(ms / period * 2 * Math.PI);
const chargeValue = (ms: number) => Math.min(1, Math.max(.08, ms / 1050));

export function useGoalShot(conditions: Conditions, muted: boolean, onShot: (shot: ShotResult) => void) {
  const state = useRef(initial);
  const [view, setView] = useState(initial);
  const [frame, setFrame] = useState(0);
  const update = (change: Partial<typeof initial>) => {
    state.current = { ...state.current, ...change };
    setView(state.current);
  };
  const hAt = (ms: number) => sweep(ms, 2400 - (conditions.distance - 12) * 35);
  const vAt = (ms: number) => sweep(ms, 2050 - (conditions.distance - 12) * 27);
  const cue = (sound: Parameters<typeof playCue>[0]) => { if (!muted) playCue(sound); };

  const press = () => {
    const s = state.current;
    const now = performance.now();
    if (s.phase === 'ready') update({ phase: 'horizontal', since: now });
    if (s.phase === 'horizontal') { update({ phase: 'vertical', since: now, h: hAt(now - s.since) }); cue('lock'); }
    if (s.phase === 'vertical') { update({ phase: 'power', since: now, v: vAt(now - s.since) }); cue('lock'); }
    if (s.phase === 'power' && s.charge === null) update({ charge: now });
  };
  const release = () => {
    const s = state.current;
    if (s.phase !== 'power' || s.charge === null) return;
    const now = performance.now();
    const power = chargeValue(now - s.charge);
    const shot = resolveShot(conditions, s.h, s.v, power);
    onShot(shot);
    update({ phase: 'flight', since: now, power, shot, charge: null });
    cue('kick');
  };
  const cancel = () => { if (state.current.charge !== null) update({ charge: null }); };
  const reset = () => { setFrame(0); update(initial); };
  const duration = (power: number) => 650 + conditions.distance * 10 - power * 260;
  const runtime = useRef({ duration, cue });
  useEffect(() => { runtime.current = { duration, cue }; });

  useEffect(() => {
    if (!['horizontal', 'vertical', 'power', 'flight'].includes(view.phase)) return;
    let id: number;
    const tick = (now: number) => {
      const s = state.current;
      if (s.phase === 'flight' && now - s.since >= runtime.current.duration(s.power)) {
        const next = { ...s, phase: 'result' as const };
        state.current = next;
        setView(next);
        if (s.shot) runtime.current.cue(s.shot.kind);
        return;
      }
      setFrame(now);
      id = requestAnimationFrame(tick);
    };
    if (view.phase !== 'power' || view.charge !== null) id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [view.phase, view.charge]);

  const elapsed = Math.max(0, frame - view.since);
  const t = view.phase === 'result' ? 1 : view.phase === 'flight' ? Math.min(1, elapsed / duration(view.power)) : 0;
  const travel = 1 - (1 - t) ** 1.5;
  const drift = view.shot ? windDrift(conditions, view.power) : 0;
  const ball = view.shot ? {
    x: start.x + (view.shot.x - start.x - drift) * travel + drift * travel ** 2,
    y: start.y + (view.shot.y - start.y) * travel - Math.sin(Math.PI * travel) * (38 + 32 * view.power),
    scale: 1 - .73 * travel,
  } : { ...start, scale: 1 };

  return {
    phase: view.phase, result: view.shot, ball,
    horizontal: view.phase === 'horizontal' ? hAt(elapsed) : view.h,
    vertical: view.phase === 'vertical' ? vAt(elapsed) : view.v,
    power: view.charge !== null ? chargeValue(frame - view.charge) : view.power,
    ideal: idealPower(conditions.distance),
    press, release, cancel, reset,
  };
}
